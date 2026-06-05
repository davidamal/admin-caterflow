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

class AdminApprovalWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private Admin $admin;
    private Supplier $supplier;
    private SupplierContractUpload $upload;

    protected function setUp(): void
    {
        parent::setUp();

        $organisation = Organisation::factory()->create();
        $this->admin = Admin::factory()->create([
            'role' => Admin::ROLE_ADMIN,
            'organisation_id' => $organisation->id
        ]);

        $this->supplier = Supplier::factory()->create();
        
        $connection = SupplierBusinessConnection::create([
            'supplier_id' => $this->supplier->id,
            'organisation_id' => $organisation->id,
            'status' => true,
        ]);

        $contract = SupplierContract::create([
            'connection_id' => $connection->id,
            'name' => 'Test Contract',
            'status' => true,
        ]);

        $this->upload = SupplierContractUpload::create([
            'contract_id' => $contract->id,
            'supplier_id' => $this->supplier->id,
            'filename' => 'test.csv',
            'status' => 'pending',
        ]);
    }

    public function test_admin_can_approve_pricing_batch()
    {
        $product = Product::factory()->create(['supplier_id' => $this->supplier->id]);
        
        SupplierContractProduct::create([
            'contract_id' => $this->upload->contract_id,
            'product_id' => $product->id,
            'upload_id' => $this->upload->id,
            'contract_price' => 10.00,
            'is_approved' => false,
        ]);

        $response = $this->actingAs($this->admin, 'admins')
            ->post("/admin/approvals/{$this->upload->id}/approve");

        $response->assertRedirect();
        
        $this->assertDatabaseHas('supplier_contract_uploads', [
            'id' => $this->upload->id,
            'status' => 'approved',
        ]);

        $this->assertDatabaseHas('supplier_contract_products', [
            'upload_id' => $this->upload->id,
            'is_approved' => true,
        ]);
    }

    public function test_admin_can_reject_pricing_batch()
    {
        $response = $this->actingAs($this->admin, 'admins')
            ->post("/admin/approvals/{$this->upload->id}/reject");

        $response->assertRedirect();
        
        $this->assertDatabaseHas('supplier_contract_uploads', [
            'id' => $this->upload->id,
            'status' => 'rejected',
        ]);
    }

    public function test_admin_can_create_and_manage_abl()
    {
        $connection = SupplierBusinessConnection::first();
        $product = Product::factory()->create(['supplier_id' => $this->supplier->id]);

        // 1. Create ABL
        $response = $this->actingAs($this->admin, 'admins')
            ->post("/admin/buying-lists", [
                'name' => 'Core List',
                'connection_id' => $connection->id
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('approved_buying_lists', ['name' => 'Core List']);
        
        $abl = ApprovedBuyingList::first();

        // 2. Add product to ABL
        $response = $this->actingAs($this->admin, 'admins')
            ->put("/admin/buying-lists/{$abl->id}", [
                'name' => 'Updated Core List',
                'is_active' => true,
                'product_ids' => [$product->id]
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('abl_products', [
            'abl_id' => $abl->id,
            'product_id' => $product->id
        ]);
    }
}
