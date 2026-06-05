<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Admin;
use App\Models\Organisation;
use App\Models\Supplier;
use App\Models\SupplierBusinessConnection;
use App\Models\SupplierContract;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class SupplierConnectionController extends Controller
{
    /**
     * Display a listing of connections.
     */
    public function index(): Response
    {
        $query = SupplierBusinessConnection::with(['supplier', 'organisation', 'contracts']);

        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            $query->where('organisation_id', $user->organisation_id);
        }

        $connections = $query->get();

        return Inertia::render('admin/connections/index', [
            'connections' => $connections->map(fn ($c) => [
                'id' => $c->id,
                'supplier_name' => $c->supplier->name,
                'organisation_name' => $c->organisation->name,
                'status' => $c->status,
                'transmission_method' => $c->transmission_method,
                'contract_count' => $c->contracts->count(),
            ]),
        ]);
    }

    /**
     * Show the form for creating a new connection.
     */
    public function create(): Response
    {
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();

        if ($user->isOrgAdmin()) {
            $organisations = Organisation::where('id', $user->organisation_id)->get(['id', 'name']);
        } else {
            $organisations = Organisation::where('is_archived', false)
                ->whereNull('parent_id')
                ->get(['id', 'name']);
        }

        return Inertia::render('admin/connections/create', [
            'suppliers' => Supplier::where('status', true)->get(['id', 'name']),
            'organisations' => $organisations,
            'transmission_methods' => ['EMAIL', 'SFTP_XML', 'PORTAL'],
        ]);
    }

    /**
     * Store a newly created connection.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'organisation_id' => 'required|exists:organisations,id',
            'transmission_method' => 'required|string|in:EMAIL,SFTP_XML,PORTAL',
            'status' => 'boolean',
        ]);

        SupplierBusinessConnection::create($validated);

        return redirect()->route('admin.connections.index')->with('success', 'Connection created successfully.');
    }

    /**
     * Show the form for editing a connection.
     */
    public function edit(SupplierBusinessConnection $connection): Response
    {
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();

        if ($user->isOrgAdmin()) {
            abort_unless((int) $connection->organisation_id === (int) $user->organisation_id, 403);
            $organisations = Organisation::where('id', $user->organisation_id)->get(['id', 'name']);
        } else {
            $organisations = Organisation::where('is_archived', false)
                ->whereNull('parent_id')
                ->get(['id', 'name']);
        }

        return Inertia::render('admin/connections/edit', [
            'connection' => $connection->load('contracts'),
            'suppliers' => Supplier::where('status', true)->get(['id', 'name']),
            'organisations' => $organisations,
            'transmission_methods' => ['EMAIL', 'SFTP_XML', 'PORTAL'],
        ]);
    }

    /**
     * Update a connection.
     */
    public function update(Request $request, SupplierBusinessConnection $connection): RedirectResponse
    {
        $this->authorizeConnection($connection);

        $validated = $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'organisation_id' => 'required|exists:organisations,id',
            'transmission_method' => 'required|string|in:EMAIL,SFTP_XML,PORTAL',
            'status' => 'boolean',
        ]);

        $connection->update($validated);

        return redirect()->route('admin.connections.index')->with('success', 'Connection updated successfully.');
    }

    /**
     * Remove a connection.
     */
    public function destroy(SupplierBusinessConnection $connection): RedirectResponse
    {
        $this->authorizeConnection($connection);

        $connection->delete();

        return redirect()->route('admin.connections.index')->with('success', 'Connection deleted.');
    }

    /**
     * Display the connection details (Manage page).
     */
    public function show(SupplierBusinessConnection $connection): Response
    {
        $this->authorizeConnection($connection);

        return Inertia::render('admin/connections/show', [
            'connection' => [
                'id' => $connection->id,
                'supplier_name' => $connection->supplier->name,
                'organisation_name' => $connection->organisation->name,
                'transmission_method' => $connection->transmission_method,
                'status' => $connection->status,
            ],
            'contracts' => $connection->contracts->map(fn($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'start_date' => $c->start_date?->format('Y-m-d'),
                'end_date' => $c->end_date?->format('Y-m-d'),
                'status' => $c->status,
                'product_count' => $c->contractProducts()->count(),
            ]),
        ]);
    }

    /**
     * Add a contract to a connection.
     */
    public function storeContract(Request $request, int $connectionId): RedirectResponse
    {
        $connection = SupplierBusinessConnection::findOrFail($connectionId);
        $this->authorizeConnection($connection);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
        ]);

        SupplierContract::create([
            'connection_id' => $connectionId,
            ...$validated,
            'status' => true,
        ]);

        return redirect()->back()->with('success', 'Contract added successfully.');
    }

    private function authorizeConnection(SupplierBusinessConnection $connection): void
    {
        /** @var Admin $user */
        $user = Auth::guard('admins')->user();
        if ($user->isOrgAdmin()) {
            abort_unless((int) $connection->organisation_id === (int) $user->organisation_id, 403);
        }
    }
}
