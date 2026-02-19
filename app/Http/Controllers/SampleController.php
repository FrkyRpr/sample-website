<?php

namespace App\Http\Controllers;

use App\Models\Sample;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class SampleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->has('only_trashed') && $request->only_trashed) {
            $samples = Sample::onlyTrashed()->get();
        } else {
            $samples = Sample::all();
        }

        return response()->json(['samples' => $samples]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'  => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'color' => 'required|string|max:50',
        ]);

        $sample = Sample::create($validated);

        return response()->json($sample, 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $sample = Sample::findOrFail($id);

        $request->validate([
            'name'  => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'color' => 'required|string|max:50',
        ]);

        $sample->update([
            'name'  => $request->input('name'),
            'email' => $request->input('email'),
            'color' => $request->input('color'),
        ]);

        return response()->json([
            'message' => 'Data updated successfully!',
            'samples' => $sample,
        ], 200);
    }

    /**
     * Remove the specified resource from storage (soft delete).
     */
    public function destroy(string $id)
    {
        $sample = Sample::findOrFail($id);
        $sample->delete();

        return response()->json(['message' => 'Sample archived (soft deleted) successfully.']);
    }

    /**
     * Restore a soft-deleted resource.
     */
    public function restore(string $id)
    {
        $sample = Sample::onlyTrashed()->findOrFail($id);
        $sample->restore();

        return response()->json(['message' => 'Sample restored successfully.']);
    }

    /**
     * Permanently delete a soft-deleted resource.
     */
    public function forceDelete(string $id)
    {
        $sample = Sample::onlyTrashed()->findOrFail($id);
        $sample->forceDelete();

        return response()->json(['message' => 'Sample permanently deleted successfully.']);
    }
}