<?php

use App\Http\Controllers\Api\V1\AlertController;
use App\Http\Controllers\Api\V1\AnalyticsController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DispatchController;
use App\Http\Controllers\Api\V1\IncidentController;
use App\Http\Controllers\Api\V1\TrafficZoneController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::prefix('v1')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
});

// Protected routes
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/profile', [AuthController::class, 'updateProfile']);

    // Dashboard & Analytics
    Route::get('/dashboard', [AnalyticsController::class, 'dashboard']);
    Route::get('/analytics/incidents-by-date', [AnalyticsController::class, 'incidentsByDate']);
    Route::get('/analytics/incidents-by-zone', [AnalyticsController::class, 'incidentsByZone']);
    Route::get('/analytics/incidents-by-severity', [AnalyticsController::class, 'incidentsBySeverity']);
    Route::get('/analytics/incidents-by-type', [AnalyticsController::class, 'incidentsByType']);
    Route::get('/analytics/congestion-trend', [AnalyticsController::class, 'congestionTrend']);

    // Incidents
    Route::apiResource('incidents', IncidentController::class);

    // Traffic Zones
    Route::apiResource('traffic-zones', TrafficZoneController::class);
    Route::get('/traffic-zones/{trafficZone}/readings', [TrafficZoneController::class, 'readings']);

    // Alerts
    Route::apiResource('alerts', AlertController::class)->except(['show', 'update']);
    Route::post('/alerts/{alert}/dismiss', [AlertController::class, 'dismiss']);

    // Dispatch
    Route::get('/dispatch/units', [DispatchController::class, 'units']);
    Route::post('/dispatch/units', [DispatchController::class, 'storeUnit']);
    Route::put('/dispatch/units/{dispatchUnit}', [DispatchController::class, 'updateUnit']);
    Route::get('/dispatch/orders', [DispatchController::class, 'orders']);
    Route::post('/dispatch/orders', [DispatchController::class, 'createOrder']);
    Route::put('/dispatch/orders/{dispatchOrder}', [DispatchController::class, 'updateOrder']);

    // Users (admin)
    Route::apiResource('users', UserController::class)->except(['show']);
});
