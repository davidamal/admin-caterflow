<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Organisation;
use App\Models\Supplier;
use App\Models\SupplierBusinessConnection;
use App\Models\SupplierContract;
use App\Models\SupplierContractUpload;
use App\Models\SupplierContractProduct;
use App\Models\Product;
use App\Models\ApprovedBuyingList;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminOperationsTest extends TestCase
{
    use RefreshDatabase;

    public function test_org_admin_isolation_and_approval_workflow()
    {
        // 1. Setup Data
        $org = Organisation::create(['name' => 'My Org']);
        $otherOrg = Organisation::create(['name' => 'Other Org']);

        $admin = Admin::create([
            'name' => 'My Org Admin',
            'email' => 'admin@myorg.com',
            'password' => bcrypt('password'),
            'role' => 'org_admin',
            'organisation_id' => $org->id
        ]);

        $supplier = Supplier::create([
            'name' => 'Test Supplier',
            'email' => 'supplier@test.com',
            'password' => bcrypt('password'),
        ]);

        $connection = SupplierBusinessConnection::create([
            'supplier_id' => $supplier->id,
            'organisation_id' => $org->id,
            'status' => true
        ]);

        $contract = SupplierContract::create([
            'connection_id' => $connection->id,
            'name' => 'Main Contract',
            'status' => true
        ]);

        $upload = SupplierContractUpload::create([
            'contract_id' => $contract->id,
            'supplier_id' => $supplier->id,
            'filename' => 'prices.csv',
            'status' => 'pending'
        ]);

        $product = Product::create([
            'supplier_id' => $supplier->id,
            'product_code' => 'P1',
            'global_product_name' => 'Product 1',
            'price' => 10.0
        ]);

        $cp = SupplierContractProduct::create([
            'contract_id' => $contract->id,
            'product_id' => $product->id,
            'upload_id' => $upload->id,
            'contract_price' => 9.5,
            'is_approved' => false
        ]);

        $this->actingAs($admin, 'admins');

        // 2. Test Pricing Approval
        $response = $this->post("/admin/approvals/{$upload->id}/approve", [
            'item_ids' => [$cp->id]
        ]);

        $response->assertRedirect();
        $this->assertTrue($cp->fresh()->is_approved);

        // 3. Test ABL Creation
        $response = $this->post('/admin/buying-lists', [
            'connection_id' => $connection->id,
            'name' => 'Weekly ABL',
            'is_active' => true
        ]);

        $response->assertRedirect();
        $abl = ApprovedBuyingList::where('name', 'Weekly ABL')->first();
        $this->assertNotNull($abl);
        $this->assertEquals($org->id, $abl->connection->organisation_id);

        // 4. Test ABL Assignment to self/child
        $response = $this->put("/admin/buying-lists/{$abl->id}/assignments", [
            'assigned_organisation_ids' => [$org->id]
        ]);
        
        $response->assertRedirect();
        $this->assertDatabaseHas('abl_assignments', [
            'approved_buying_list_id' => $abl->id,
            'organisation_id' => $org->id
        ]);

        // 5. Test Isolation: Cannot see other org's uploads
        $otherConn = SupplierBusinessConnection::create([
            'supplier_id' => $supplier->id,
            'organisation_id' => $otherOrg->id,
            'status' => true
        ]);
        $otherContract = SupplierContract::create([
            'connection_id' => $otherConn->id,
            'name' => 'Other Contract',
            'status' => true
        ]);
        $otherUpload = SupplierContractUpload::create([
            'contract_id' => $otherContract->id,
            'supplier_id' => $supplier->id,
            'filename' => 'other.csv',
            'status' => 'pending'
        ]);

        $response = $this->get("/admin/approvals/{$otherUpload->id}");
        $response->assertStatus(403);
    }
}
