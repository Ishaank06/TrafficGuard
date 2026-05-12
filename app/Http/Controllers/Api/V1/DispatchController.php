<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\DispatchOrderResource;
use App\Http\Resources\DispatchUnitResource;
use App\Models\DispatchOrder;
use App\Models\DispatchUnit;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class DispatchController extends Controller
{
    use ApiResponse;

    public function units(Request $request)
    {
        $units = DispatchUnit::withCount('orders')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('unit_name')->get();
        return $this->success(DispatchUnitResource::collection($units), 'Dispatch units retrieved');
    }

    public function storeUnit(Request $request)
    {
        $v = $request->validate([
            'unit_name' => 'required|string|max:255',
            'unit_code' => 'required|string|unique:dispatch_units,unit_code',
            'type' => 'required|in:police,ambulance,fire,tow_truck,traffic_control',
        ]);
        $v['tenant_id'] = $request->user()->tenant_id;
        $unit = DispatchUnit::create($v);
        return $this->success(new DispatchUnitResource($unit), 'Unit created', 201);
    }

    public function updateUnit(Request $request, DispatchUnit $dispatchUnit)
    {
        $v = $request->validate([
            'unit_name' => 'sometimes|string|max:255',
            'status' => 'sometimes|in:available,dispatched,on_scene,returning,off_duty',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);
        $dispatchUnit->update($v);
        return $this->success(new DispatchUnitResource($dispatchUnit), 'Unit updated');
    }

    public function orders(Request $request)
    {
        $q = DispatchOrder::with(['incident', 'dispatchUnit', 'dispatcher'])
            ->where('tenant_id', $request->user()->tenant_id);
        if ($request->has('status')) $q->where('status', $request->status);
        $orders = $q->orderBy('created_at', 'desc')->paginate($request->get('per_page', 15));
        return $this->paginated($orders, 'Dispatch orders retrieved');
    }

    public function createOrder(Request $request)
    {
        $v = $request->validate([
            'incident_id' => 'required|exists:incidents,id',
            'dispatch_unit_id' => 'required|exists:dispatch_units,id',
            'priority' => 'required|in:low,medium,high,critical',
            'notes' => 'nullable|string',
        ]);
        $v['tenant_id'] = $request->user()->tenant_id;
        $v['dispatched_by'] = $request->user()->id;
        $v['status'] = 'dispatched';
        $v['dispatched_at'] = now();
        $order = DispatchOrder::create($v);
        DispatchUnit::find($v['dispatch_unit_id'])->update(['status' => 'dispatched']);
        $order->load(['incident', 'dispatchUnit', 'dispatcher']);
        return $this->success(new DispatchOrderResource($order), 'Order created', 201);
    }

    public function updateOrder(Request $request, DispatchOrder $dispatchOrder)
    {
        $v = $request->validate([
            'status' => 'required|in:pending,dispatched,en_route,on_scene,completed,cancelled',
            'notes' => 'nullable|string',
        ]);
        if ($v['status'] === 'on_scene') {
            $v['arrived_at'] = now();
            $dispatchOrder->dispatchUnit->update(['status' => 'on_scene']);
        }
        if ($v['status'] === 'completed') {
            $v['completed_at'] = now();
            $dispatchOrder->dispatchUnit->update(['status' => 'available']);
        }
        if ($v['status'] === 'cancelled') {
            $dispatchOrder->dispatchUnit->update(['status' => 'available']);
        }
        $dispatchOrder->update($v);
        return $this->success(new DispatchOrderResource($dispatchOrder->load(['incident', 'dispatchUnit'])), 'Order updated');
    }
}
