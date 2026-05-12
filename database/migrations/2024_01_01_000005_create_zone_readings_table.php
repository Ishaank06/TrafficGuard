<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zone_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('traffic_zone_id')->constrained()->onDelete('cascade');
            $table->integer('congestion_level');
            $table->integer('vehicle_count');
            $table->float('average_speed')->nullable();
            $table->timestamp('recorded_at');
            $table->timestamps();

            $table->index(['traffic_zone_id', 'recorded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zone_readings');
    }
};
