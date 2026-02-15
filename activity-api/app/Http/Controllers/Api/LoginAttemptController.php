<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LoginAttempt;
use Illuminate\Http\Request;

class LoginAttemptController extends Controller
{
    /**
     * Get login attempts for an email
     */
    public function getAttempts(Request $request)
    {
        try {
            $validated = $request->validate([
                'email' => 'required|email',
            ]);

            $attempts = LoginAttempt::where('email', $validated['email'])
                ->orderBy('attempt_time', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'attempts' => $attempts,
                'count' => count($attempts),
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get recent failed login attempts
     */
    public function getRecentFailures(Request $request)
    {
        try {
            $validated = $request->validate([
                'email' => 'required|email',
                'minutes' => 'integer|min:1',
            ]);

            $minutes = $validated['minutes'] ?? 30;

            $failedAttempts = LoginAttempt::where('email', $validated['email'])
                ->where('success', false)
                ->where('attempt_time', '>', now()->subMinutes($minutes))
                ->count();

            return response()->json([
                'success' => true,
                'email' => $validated['email'],
                'failedAttempts' => $failedAttempts,
                'timeWindow' => $minutes . ' minutes',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Clear login attempts for an email
     */
    public function clearAttempts(Request $request)
    {
        try {
            $validated = $request->validate([
                'email' => 'required|email',
            ]);

            LoginAttempt::where('email', $validated['email'])->delete();

            return response()->json([
                'success' => true,
                'message' => 'Login attempts cleared',
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
