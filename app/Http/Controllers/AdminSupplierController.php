<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Supplier;
use App\Mail\SupplierInvitationEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Mail;
use Log;

class AdminSupplierController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->get('search', '');
        $sort = $request->get('sort', 'name');
        $direction = $request->get('direction', 'asc');
        $perPage = (int) $request->get('per_page', 15);
        $perPage = min(max($perPage, 5), 100);

        $query = Supplier::query()
            ->when($search !== '' && $search !== null, function ($q) use ($search) {
                $like = '%'.addcslashes((string) $search, '%_\\').'%';
                $q->where(function ($q) use ($like) {
                    $q->where('name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('company_name', 'like', $like)
                        ->orWhere('phone', 'like', $like);
                });
            });

        $validSort = in_array($sort, ['name', 'email', 'company_name', 'phone', 'status'], true) ? $sort : 'name';
        $validDirection = in_array($direction, ['asc', 'desc'], true) ? $direction : 'asc';

        $query->orderBy($validSort, $validDirection);

        $suppliers = $query->paginate($perPage)->withQueryString();

        $suppliers->getCollection()->transform(fn (Supplier $s) => [
            'id' => $s->id,
            'name' => $s->name,
            'email' => $s->email,
            'company_name' => $s->company_name ?? '',
            'phone' => $s->phone ?? '',
            'status' => (bool) $s->status,
        ]);

        return Inertia::render('admin/suppliers/index', [
            'suppliers' => $suppliers,
            'filters' => [
                'search' => $search,
                'sort' => $validSort,
                'direction' => $validDirection,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/suppliers/create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('suppliers', 'email')],
            'password' => ['nullable'],
            'phone' => ['nullable', 'string', 'max:100'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
            'status' => ['required', 'in:0,1'],
        ]);

        Supplier::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => 'random',
            'phone' => $validated['phone'] ?? null,
            'company_name' => $validated['company_name'] ?? null,
            'address' => $validated['address'] ?? null,
            'status' => (bool) (int) $validated['status'],
        ]);

         try {
            $registrationUrl = env('SUPPLIER_APP_URL').'/invite?e='.base64_encode($validated['email']);
            Mail::to($validated['email'])->send(
                new SupplierInvitationEmail(
                    $validated['name'],
                    $registrationUrl
                ),
            );
        } catch (\Throwable $e) {
            Log::error('Failed to send organisation invitation email', [
                'exception' => $e,
                'user_id' => $user->id,
                'organisation_id' => $organisation->id,
            ]);
        }

        return redirect()->route('admin.suppliers.index')->with('success', 'Supplier created.');
    }

    public function edit(Supplier $supplier): Response
    {
        return Inertia::render('admin/suppliers/edit', [
            'supplier' => $this->supplierFormPayload($supplier),
        ]);
    }

    public function update(Request $request, Supplier $supplier): RedirectResponse
    {
        $passwordRules = $request->filled('password')
            ? ['required', 'string', Password::defaults(), 'confirmed']
            : ['nullable'];

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('suppliers', 'email')->ignore($supplier->id),
            ],
            'password' => $passwordRules,
            'phone' => ['nullable', 'string', 'max:100'],
            'company_name' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
            'status' => ['required', 'in:0,1'],
        ]);

        $supplier->fill([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'company_name' => $validated['company_name'] ?? null,
            'address' => $validated['address'] ?? null,
            'status' => (bool) (int) $validated['status'],
        ]);

        if (! empty($validated['password'])) {
            $supplier->password = $validated['password'];
        }

        $supplier->save();

        return redirect()->route('admin.suppliers.index')->with('success', 'Supplier updated.');
    }

    public function destroy(Supplier $supplier): RedirectResponse
    {
        $supplier->delete();

        return redirect()->route('admin.suppliers.index')->with('success', 'Supplier deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function supplierFormPayload(Supplier $supplier): array
    {
        return [
            'id' => $supplier->id,
            'name' => $supplier->name,
            'email' => $supplier->email,
            'phone' => $supplier->phone ?? '',
            'company_name' => $supplier->company_name ?? '',
            'address' => $supplier->address ?? '',
            'status' => (bool) $supplier->status,
        ];
    }
}
