<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Organisation extends Model
{
    use HasFactory;

    public function branding(): HasOne
    {
        return $this->hasOne(Branding::class);
    }

    protected $fillable = [
        'parent_id',
        'name',
        'type',
        'org_id_number',
        'global_prefix',
        'local_prefix',
        'login_suffix',
        'vat_registered',
        'vat_number',
        'registration_number',
        'till_unit_id',
        'email',
        'web_address',
        'office_number',
        'fax_number',
        'address_line_1',
        'address_line_2',
        'town_city',
        'county',
        'postcode',
        'country',
        'global_location_number',
        'delivery_address_same',
        'billing_address_same',
        'delivery_address_line_1',
        'delivery_address_line_2',
        'delivery_town_city',
        'delivery_county',
        'delivery_postcode',
        'delivery_country',
        'billing_address_line_1',
        'billing_address_line_2',
        'billing_town_city',
        'billing_county',
        'billing_postcode',
        'billing_country',
        'is_archived',
    ];

    protected function casts(): array
    {
        return [
            'vat_registered' => 'boolean',
            'delivery_address_same' => 'boolean',
            'billing_address_same' => 'boolean',
            'is_archived' => 'boolean',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Organisation::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Organisation::class, 'parent_id');
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'organisation_id');
    }

    /**
     * Get the tree of organisations (root level only).
     */
    public static function getTree(bool $includeArchived = false): \Illuminate\Database\Eloquent\Collection
    {
        $filterArchived = fn ($q) => $includeArchived ? $q : $q->where('is_archived', false);

        $query = self::whereNull('parent_id')
            ->when(! $includeArchived, fn ($q) => $q->where('is_archived', false))
            ->with([
                'children' => fn ($q) => $filterArchived($q)
                    ->with(['children' => fn ($q2) => $filterArchived($q2)->with('children')->orderBy('name')])
                    ->orderBy('name'),
            ])
            ->orderBy('name');

        return $query->get();
    }

    /**
     * Get flattened tree for display with depth.
     *
     * @return \Illuminate\Support\Collection<int, array{organisation: Organisation, depth: int}>
     */
    public static function getFlattenedTree(bool $includeArchived = false): \Illuminate\Support\Collection
    {
        $tree = self::getTree($includeArchived);
        $result = collect();

        $flatten = function ($items, int $depth = 0) use (&$flatten, &$result) {
            foreach ($items as $org) {
                $result->push(['organisation' => $org, 'depth' => $depth]);
                $children = $org->children;
                if ($children->isNotEmpty()) {
                    $flatten($children, $depth + 1);
                }
            }
        };

        $flatten($tree);

        return $result;
    }

    public function supplierConnections(): HasMany
    {
        return $this->hasMany(SupplierBusinessConnection::class, 'organisation_id');
    }

    public function assignedAbls()
    {
        return $this->belongsToMany(ApprovedBuyingList::class, 'abl_assignments', 'organisation_id', 'abl_id');
    }
}
