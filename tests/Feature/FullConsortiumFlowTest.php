<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Supplier;
use App\Models\Organisation;
use App\Models\SupplierBusinessConnection;
use App\Models\SupplierContract;
use App\Models\SupplierContractUpload;
use App\Models\SupplierContractProduct;
use App\Models\Product;
use App\Models\ApprovedBuyingList;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FullConsortiumFlowTest extends TestCase
{
    use RefreshDatabase;

    private Admin $admin;
    private Supplier $supplier;
    private Organisation $parentOrg;
    private Organisation $childOrg;
    private SupplierBusinessConnection $connection;

    protected function setUp(): void
    {
        parent::setUp();

        $this->parentOrg = Organisation::factory()->create(['name' => 'Consortium Parent']);
        $this->childOrg = Organisation::factory()->create([
            'name' => 'Member Site',
            'parent_id' => $this->parentOrg->id
        ]);

        $this->admin = Admin::factory()->create([
            'role' => Admin::ROLE_ADMIN,
            'organisation_id' => $this->parentOrg->id
        ]);
        
        $this->supplier = Supplier::factory()->create();
        
        $this->connection = SupplierBusinessConnection::create([
            'supplier_id' => $this->supplier->id,
            'organisation_id' => $this->parentOrg->id,
            'status' => true,
        ]);
    }

    /**
     * This test simulates the entire lifecycle of a price update and ABL distribution.
     */
    public function test_full_supplier_to_buyer_abl_flow()
    {
        // 1. Setup Product
        $product = Product::factory()->create([
            'supplier_id' => $this->supplier->id,
            'global_product_name' => 'Premium Flour',
            'product_code' => 'FL-001'
        ]);

        // 2. Simulate Supplier Uploading Contract Prices
        $contract = SupplierContract::create([
            'connection_id' => $this->connection->id,
            'name' => 'Q2 Master Pricing',
            'status' => true,
        ]);

        $upload = SupplierContractUpload::create([
            'contract_id' => $contract->id,
            'supplier_id' => $this->supplier->id,
            'filename' => 'pricing_q2.csv',
            'status' => 'pending',
        ]);

        $contractProduct = SupplierContractProduct::create([
            'contract_id' => $contract->id,
            'product_id' => $product->id,
            'upload_id' => $upload->id,
            'contract_price' => 15.50, // Supplier's price
            'is_approved' => false,
        ]);

        // 3. Sarah (Admin) Approves the master contract
        $this->actingAs($this->admin, 'admins')
            ->post("/admin/approvals/{$upload->id}/approve")
            ->assertRedirect();

        $this->assertTrue($contractProduct->fresh()->is_approved);

        // 4. Sarah creates a new Buying List (ABL) for this connection
        $this->actingAs($this->admin, 'admins')
            ->post("/admin/buying-lists", [
                'name' => 'Special Baking List',
                'connection_id' => $this->connection->id
            ])
            ->assertRedirect();

        $abl = ApprovedBuyingList::where('name', 'Special Baking List')->first();
        $this->assertNotNull($abl);

        // 5. Sarah adds the product and sets a custom price (Snapshotting)
        // She wants to give the sites a discount (14.00) vs the master contract (15.50)
        $this->actingAs($this->admin, 'admins')
            ->put("/admin/buying-lists/{$abl->id}", [
                'name' => 'Special Baking List',
                'is_active' => true,
                'product_ids' => [$product->id],
                'prices' => [
                    $product->id => 14.00 
                ]
            ]);

        $this->assertDatabaseHas('abl_products', [
            'abl_id' => $abl->id,
            'product_id' => $product->id,
            'price' => 14.00 // Verify the custom snapshot price
        ]);

        // 6. Sarah adds ANOTHER product but leaves the price blank (Automatic Snapshotting)
        $product2 = Product::factory()->create(['supplier_id' => $this->supplier->id]);
        SupplierContractProduct::create([
            'contract_id' => $contract->id,
            'product_id' => $product2->id,
            'upload_id' => $upload->id,
            'contract_price' => 50.00,
            'is_approved' => true,
        ]);

        $this->actingAs($this->admin, 'admins')
            ->put("/admin/buying-lists/{$abl->id}", [
                'name' => 'Special Baking List',
                'is_active' => true,
                'product_ids' => [$product->id, $product2->id],
                'prices' => [
                    $product->id => 14.00,
                    $product2->id => '' // Blank - should auto-copy 50.00 from contract
                ]
            ]);

        $this->assertDatabaseHas('abl_products', [
            'abl_id' => $abl->id,
            'product_id' => $product2->id,
            'price' => 50.00 // Verify automatic snapshotting from master contract
        ]);

        // 7. Sarah assigns the Member Site to this list
        $this->actingAs($this->admin, 'admins')
            ->put("/admin/buying-lists/{$abl->id}/assignments", [
                'assigned_organisation_ids' => [$this->childOrg->id]
            ]);

        $this->assertDatabaseHas('abl_assignments', [
            'approved_buying_list_id' => $abl->id,
            'organisation_id' => $this->childOrg->id
        ]);
    }
}
