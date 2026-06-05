<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Mail\WelcomeOrgAdminMail;
use App\Models\Admin;
use App\Models\Organisation;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class AdminBusinessController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('admin/business/create');
    }

    public function store(Request $request): RedirectResponse
    {
        $userPayload = $request->input('user', []);
        if (
            array_key_exists('username', $userPayload)
            && is_string($userPayload['username'])
            && trim($userPayload['username']) === ''
        ) {
            $userPayload['username'] = null;
            $request->merge(['user' => $userPayload]);
        }

        $validated = $request->validate([
            'organisation.name' => ['required', 'string', 'max:255'],
            'organisation.email' => ['required', 'string', 'email', 'max:255'],
            'organisation.office_number' => ['nullable', 'string', 'max:255'],
            'organisation.address_line_1' => ['required', 'string', 'max:255'],
            'organisation.address_line_2' => ['nullable', 'string', 'max:255'],
            'organisation.town_city' => ['nullable', 'string', 'max:255'],
            'organisation.postcode' => ['nullable', 'string', 'max:255'],
            'organisation.country' => ['nullable', 'string', 'max:255'],
            'organisation.registration_number' => ['nullable', 'string', 'max:255'],
            'organisation.vat_registered' => ['required', 'in:0,1'],
            'organisation.vat_number' => [
                'nullable',
                'string',
                'max:255',
                Rule::requiredIf((string) $request->input('organisation.vat_registered') === '1'),
            ],
            'user.first_name' => ['required', 'string', 'max:255'],
            'user.last_name' => ['required', 'string', 'max:255'],
            'user.email' => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'user.username' => ['nullable', 'string', 'max:255', Rule::unique('users', 'username')],
            'user.password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        $orgInput = $validated['organisation'];
        $userInput = $validated['user'];
        $username = isset($userInput['username']) && $userInput['username'] !== ''
            ? $userInput['username']
            : null;

        $organisation = null;
        $user = null;

        DB::transaction(function () use ($orgInput, $userInput, $username, &$organisation, &$user): void {
            $organisation = Organisation::query()->create([
                'parent_id' => null,
                'name' => $orgInput['name'],
                'type' => 'organisation',
                'email' => $orgInput['email'],
                'office_number' => $orgInput['office_number'] ?? null,
                'address_line_1' => $orgInput['address_line_1'],
                'address_line_2' => $orgInput['address_line_2'] ?? null,
                'town_city' => $orgInput['town_city'] ?? null,
                'postcode' => $orgInput['postcode'] ?? null,
                'country' => $orgInput['country'] ?? null,
                'registration_number' => $orgInput['registration_number'] ?? null,
                'vat_registered' => (bool) (int) $orgInput['vat_registered'],
                'vat_number' => ($orgInput['vat_number'] ?? null) ?: null,
                'delivery_address_same' => true,
                'billing_address_same' => true,
                'is_archived' => false,
            ]);

            $user = User::query()->create([
                'organisation_id' => $organisation->id,
                'first_name' => $userInput['first_name'],
                'last_name' => $userInput['last_name'],
                'email' => $userInput['email'],
                'username' => $username,
                'password' => $userInput['password'],
                'mobile_user' => false,
                'locked' => false,
                'pa_authoriser_id' => null,
                'email_verified_at' => now(),
            ]);

            // Assign Admin Role in caternet portal
            $role = Role::firstOrCreate([
                'name' => 'Admin',
                'organisation_id' => $organisation->id,
                'guard_name' => 'web'
            ]);

            // Grant ALL permissions to the lead admin
            $allPermissions = Permission::where('guard_name', 'web')->get();
            $role->syncPermissions($allPermissions);

            setPermissionsTeamId($organisation->id);
            $user->assignRole($role);

            Admin::query()->create([
                'organisation_id' => $organisation->id,
                'name' => $userInput['first_name'] . ' ' . $userInput['last_name'],
                'email' => $userInput['email'],
                'password' => $userInput['password'],
                'role' => Admin::ROLE_ADMIN,
                'email_verified_at' => now(),
            ]);
        });

        $buyerUrl = config('caterflow.buyer_app_url') . '/login';
        $adminUrl = url('/login');

        $emailSent = true;
        try {
            Mail::to($user->email)->send(
                new WelcomeOrgAdminMail(
                    $user,
                    $organisation,
                    $buyerUrl,
                    $adminUrl,
                    $userInput['password']
                ),
            );
        } catch (\Throwable $e) {
            Log::error('Failed to send organisation invitation email', [
                'exception' => $e,
                'user_id' => $user->id,
                'organisation_id' => $organisation->id,
            ]);
            $emailSent = false;
        }

        $message = $emailSent
            ? 'Business and user were created. An invitation email was sent.'
            : 'Business and user were created, but the invitation email could not be sent. Check the log or mail configuration.';

        return redirect()->route('admin.business.index')->with('success', $message);
    }

    public function index(Request $request): Response
    {
        $search = $request->get('search', '');
        $sort = $request->get('sort', 'name');
        $direction = $request->get('direction', 'asc');
        $perPage = (int) $request->get('per_page', 15);
        $perPage = min(max($perPage, 5), 100);

        $query = Organisation::query()
            ->whereNull('parent_id')
            ->when($search !== '' && $search !== null, function ($q) use ($search) {
                $like = '%'.addcslashes((string) $search, '%_\\').'%';
                $q->where(function ($q) use ($like) {
                    $q->where('name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('type', 'like', $like)
                        ->orWhere('town_city', 'like', $like)
                        ->orWhere('postcode', 'like', $like)
                        ->orWhere('country', 'like', $like)
                        ->orWhere('registration_number', 'like', $like)
                        ->orWhere('vat_number', 'like', $like)
                        ->orWhere('org_id_number', 'like', $like);
                });
            });

        $validSort = in_array($sort, ['name', 'type', 'join_date'], true) ? $sort : 'name';
        $validDirection = in_array($direction, ['asc', 'desc'], true) ? $direction : 'asc';

        $orderColumn = $validSort === 'join_date' ? 'created_at' : $validSort;
        $query->orderBy($orderColumn, $validDirection);

        $organisations = $query->paginate($perPage)->withQueryString();

        $organisations->getCollection()->transform(fn (Organisation $o) => [
            'id' => $o->id,
            'name' => $o->name,
            'type' => $o->type,
            'join_date' => $o->created_at?->toIso8601String(),
        ]);

        return Inertia::render('admin/business/index', [
            'organisations' => $organisations,
            'filters' => [
                'search' => $search,
                'sort' => $validSort,
                'direction' => $validDirection,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function show(Organisation $organisation): Response
    {
        abort_unless($organisation->parent_id === null, 404);

        $organisation->load(['users' => fn ($q) => $q->orderBy('last_name')->orderBy('first_name')->orderBy('id')]);
        $scopeIds = $this->descendantOrganisationIds($organisation);

        return Inertia::render('admin/business/show', [
            'organisation' => $this->serializeOrganisationForShow($organisation),
            'users' => $organisation->users->map(fn (User $user) => $this->serializeUserForShow($user))->values()->all(),
            'childUnits' => $this->childUnitsForShow($organisation),
            'recipes' => $this->recipesForShow($scopeIds),
            'activeTab' => request()->query('tab', 'organisation'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeOrganisationForShow(Organisation $organisation): array
    {
        $keys = array_unique(array_merge(
            ['id', 'created_at', 'updated_at'],
            $organisation->getFillable(),
        ));

        $data = $organisation->only($keys);
        $data['created_at'] = $organisation->created_at?->toIso8601String();
        $data['updated_at'] = $organisation->updated_at?->toIso8601String();

        return $data;
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeUserForShow(User $user): array
    {
        return [
            'id' => $user->id,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'name' => $user->name,
            'email' => $user->email,
            'username' => $user->username,
            'mobile_user' => (bool) $user->mobile_user,
            'locked' => (bool) $user->locked,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'created_at' => $user->created_at?->toIso8601String(),
            'updated_at' => $user->updated_at?->toIso8601String(),
            'organisation_id' => $user->organisation_id,
            'pa_authoriser_id' => $user->pa_authoriser_id,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function childUnitsForShow(Organisation $organisation): array
    {
        $flattened = Organisation::getFlattenedTree(true);
        $descendantIds = array_flip(array_slice($this->descendantOrganisationIds($organisation), 1));

        return $flattened
            ->filter(function (array $item) use ($descendantIds): bool {
                /** @var Organisation $org */
                $org = $item['organisation'];
                return isset($descendantIds[(int) $org->id]);
            })
            ->map(function (array $item): array {
                /** @var Organisation $org */
                $org = $item['organisation'];
                return [
                    'id' => $org->id,
                    'name' => $org->name,
                    'type' => $org->type,
                    'parent_id' => $org->parent_id,
                    'is_archived' => (bool) $org->is_archived,
                    'depth' => (int) $item['depth'],
                    'join_date' => $org->created_at?->toIso8601String(),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @param  array<int, int>  $organisationIds
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator<int, array<string, mixed>>
     */
    private function recipesForShow(array $organisationIds): \Illuminate\Contracts\Pagination\LengthAwarePaginator
    {
        $recipes = Recipe::query()
            ->select(['id', 'organisation_id', 'name', 'menu_name', 'is_published', 'created_at'])
            ->with(['organisation:id,name'])
            ->whereIn('organisation_id', $organisationIds)
            ->orderByDesc('id')
            ->paginate(10, ['*'], 'recipes_page')
            ->withQueryString();

        $recipes->getCollection()->transform(function (Recipe $recipe): array {
            return [
                'id' => $recipe->id,
                'name' => $recipe->name,
                'menu_name' => $recipe->menu_name,
                'organisation_name' => $recipe->organisation?->name,
                'is_published' => (bool) $recipe->is_published,
                'created_at' => $recipe->created_at?->toIso8601String(),
            ];
        });

        return $recipes;
    }

    /**
     * @return array<int, int>
     */
    private function descendantOrganisationIds(Organisation $organisation): array
    {
        $flattened = Organisation::getFlattenedTree(true);

        $childrenByParent = [];
        foreach ($flattened as $item) {
            /** @var Organisation $org */
            $org = $item['organisation'];
            $parentId = $org->parent_id;
            if ($parentId === null) {
                continue;
            }
            $childrenByParent[(int) $parentId][] = (int) $org->id;
        }

        $descendantIds = [(int) $organisation->id];
        $seen = [(int) $organisation->id => true];
        $queue = $childrenByParent[$organisation->id] ?? [];

        while ($queue !== []) {
            $currentId = array_shift($queue);
            if ($currentId === null || isset($seen[$currentId])) {
                continue;
            }

            $seen[$currentId] = true;
            $descendantIds[] = $currentId;

            foreach ($childrenByParent[$currentId] ?? [] as $childId) {
                if (! isset($seen[$childId])) {
                    $queue[] = $childId;
                }
            }
        }

        return $descendantIds;
    }
}
