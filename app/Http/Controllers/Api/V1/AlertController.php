<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\AlertResource;
use App\Models\Alert;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    use ApiResponse;

    public function index(Request $request)
    {
        $query = Alert::with(['incident', 'creator'])
            ->where('tenant_id', $request->user()->tenant_id);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $alerts = $query->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return $this->paginated($alerts, 'Alerts retrieved');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'message' => 'required|string',
            'type' => 'required|in:info,warning,danger,critical',
            'channel' => 'required|in:app,email,sms,all',
            'incident_id' => 'nullable|exists:incidents,id',
            'expires_at' => 'nullable|date|after:now',
        ]);

        $validated['tenant_id'] = $request->user()->tenant_id;
        $validated['created_by'] = $request->user()->id;

        $alert = Alert::create($validated);

        return $this->success(
            new AlertResource($alert->load(['incident', 'creator'])),
            'Alert created',
            201
        );
    }

    public function dismiss(Request $request, Alert $alert)
    {
        if ($alert->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $alert->update(['status' => 'dismissed']);

        return $this->success(null, 'Alert dismissed');
    }

    public function destroy(Request $request, Alert $alert)
    {
        if ($alert->tenant_id !== $request->user()->tenant_id) {
            return $this->error('Unauthorized', 403);
        }

        $alert->delete();

        return $this->success(null, 'Alert deleted');
    }
}
