<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class TrafficZone extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'tenant_id', 'name', 'code', 'polygon_coordinates',
        'congestion_level', 'vehicle_count', 'speed_limit',
        'status', 'description',
    ];

    protected $casts = [
        'polygon_coordinates' => 'array',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function incidents()
    {
        return $this->hasMany(Incident::class);
    }

    public function readings()
    {
        return $this->hasMany(ZoneReading::class);
    }

    public function latestReading()
    {
        return $this->hasOne(ZoneReading::class)->latestOfMany();
    }

    public function scopeForTenant($query, $tenantId)
    {
        return $query->where('tenant_id', $tenantId);
    }
}
