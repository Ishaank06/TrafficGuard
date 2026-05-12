<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Incident extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'tenant_id', 'reported_by', 'assigned_officer_id', 'traffic_zone_id',
        'title', 'description', 'severity', 'status', 'type',
        'latitude', 'longitude', 'address',
        'vehicles_involved', 'casualties', 'witness_info', 'resolved_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'resolved_at' => 'datetime',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function reporter()
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    public function assignedOfficer()
    {
        return $this->belongsTo(User::class, 'assigned_officer_id');
    }

    public function trafficZone()
    {
        return $this->belongsTo(TrafficZone::class);
    }

    public function photos()
    {
        return $this->hasMany(IncidentPhoto::class);
    }

    public function vehicles()
    {
        return $this->hasMany(Vehicle::class);
    }

    public function alerts()
    {
        return $this->hasMany(Alert::class);
    }

    public function dispatchOrders()
    {
        return $this->hasMany(DispatchOrder::class);
    }

    public function scopeForTenant($query, $tenantId)
    {
        return $query->where('tenant_id', $tenantId);
    }

    public function scopeBySeverity($query, $severity)
    {
        return $query->where('severity', $severity);
    }

    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }
}
