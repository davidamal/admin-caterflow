<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Organisation;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminCaternetController extends Controller
{
    public function index(Request $request): Response
    {
        $locationId = $request->get('location');
        $search = $request->get('search', '');
        $sort = $request->get('sort', 'name');
        $direction = $request->get('direction', 'asc');
        $perPage = (int) $request->get('per_page', 15);
        $perPage = min(max($perPage, 5), 100);

        $organisations = Organisation::getFlattenedTree(true)
            ->map(fn ($item) => [
                'id' => $item['organisation']->id,
                'name' => $item['organisation']->name,
                'depth' => $item['depth'],
                'parent_id' => $item['organisation']->parent_id,
            ])
            ->values()
            ->all();

        $query = User::query()
            ->with('organisation')
            ->when($locationId, fn ($q) => $q->where('organisation_id', $locationId))
            ->when($search, fn ($q) => $q->where(function ($q) use ($search) {
                $q->where('email', 'like', "%{$search}%")
                    ->orWhere('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%");
            }));

        $validSort = in_array($sort, ['name', 'email', 'username', 'organisation_id']) ? $sort : 'name';
        $validDirection = in_array($direction, ['asc', 'desc']) ? $direction : 'asc';

        if ($validSort === 'organisation_id') {
            $query->leftJoin('organisations', 'users.organisation_id', '=', 'organisations.id')
                ->orderBy('organisations.name', $validDirection)
                ->select('users.*');
        } elseif ($validSort === 'name') {
            $query->orderBy('first_name', $validDirection)
                ->orderBy('last_name', $validDirection);
        } else {
            $query->orderBy($validSort, $validDirection);
        }

        $users = $query->paginate($perPage)->withQueryString();

        $users->getCollection()->transform(fn ($user) => [
            'id' => $user->id,
            'name' => $user->name,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'email' => $user->email,
            'username' => $user->username ?? $user->email,
            'organisation_id' => $user->organisation_id,
            'organisation_name' => $user->organisation?->name,
        ]);

        return Inertia::render('admin/caternet/index', [
            'users' => $users,
            'organisations' => $organisations,
            'filters' => [
                'location' => $locationId ?? '',
                'search' => $search,
                'sort' => $validSort,
                'direction' => $validDirection,
                'per_page' => $perPage,
            ],
        ]);
    }
}
