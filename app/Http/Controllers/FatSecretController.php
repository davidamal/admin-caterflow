<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\FatSecretFoodService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FatSecretController extends Controller
{
    public function search(Request $request, FatSecretFoodService $fatSecret): JsonResponse
    {
        $validated = $request->validate([
            'search_expression' => ['required', 'string', 'min:3', 'max:200'],
            'page_number' => ['sometimes', 'integer', 'min:0'],
            'max_results' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        try {
            $items = $fatSecret->searchFoods(
                $validated['search_expression'],
                (int) ($validated['page_number'] ?? 0),
                (int) ($validated['max_results'] ?? 20),
            );
        } catch (\RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'data' => [],
            ], 503);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to search foods. Please try again later.',
                'data' => [],
            ], 502);
        }

        return response()->json(['data' => $items]);
    }

    public function food(Request $request, FatSecretFoodService $fatSecret): JsonResponse
    {
        $validated = $request->validate([
            'food_id' => ['required', 'string', 'max:32'],
        ]);

        try {
            $details = $fatSecret->getFoodSearchHit($validated['food_id']);
        } catch (\InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        } catch (\RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 503);
        } catch (\Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Unable to load food details.',
            ], 502);
        }

        return response()->json(['data' => $details]);
    }
}
