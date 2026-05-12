<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DispatchOrder extends Model
{
    protected $fillable = [
        'tenant_id', 'incident_id', 'dispatch_unit_id', 'dispatched_by',
        'priority', 'status', 'notes',
        'dispatched_at', 'arrived_at', 'completed_at',
    ];

    protected $casts = [
        'dispatched_at' => 'datetime',
        'arrived_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function incident()
    {
        return $this->belongsTo(Incident::class);
    }

    public function dispatchUnit()
    {
        return $this->belongsTo(DispatchUnit::class);
    }

    public function dispatcher()
    {
        return $this->belongsTo(User::class, 'dispatched_by');
    }
}
