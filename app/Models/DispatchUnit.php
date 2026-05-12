<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DispatchUnit extends Model
{
    protected $fillable = [
        'tenant_id', 'unit_name', 'unit_code', 'type',
        'status', 'latitude', 'longitude',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function orders()
    {
        return $this->hasMany(DispatchOrder::class);
    }

    public function scopeAvailable($query)
    {
        return $query->where('status', 'available');
    }
}
