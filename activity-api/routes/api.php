<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\LoginAttemptController;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('confirm-email', [AuthController::class, 'confirmEmail']);
    Route::post('user', [AuthController::class, 'getUser']);
});

Route::prefix('login-attempts')->group(function () {
    Route::post('get', [LoginAttemptController::class, 'getAttempts']);
    Route::post('recent-failures', [LoginAttemptController::class, 'getRecentFailures']);
    Route::post('clear', [LoginAttemptController::class, 'clearAttempts']);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
