<?php

namespace Database\Seeders;

use App\Models\Alert;
use App\Models\DispatchOrder;
use App\Models\DispatchUnit;
use App\Models\Incident;
use App\Models\Subscription;
use App\Models\Tenant;
use App\Models\TrafficZone;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\ZoneReading;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create permissions
        $permissions = [
            'view_incidents', 'create_incidents', 'edit_incidents', 'delete_incidents',
            'view_zones', 'create_zones', 'edit_zones', 'delete_zones',
            'view_alerts', 'create_alerts', 'manage_alerts',
            'view_dispatch', 'create_dispatch', 'manage_dispatch',
            'view_analytics', 'generate_reports',
            'manage_users', 'manage_settings', 'manage_billing',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        // Create roles
        $superAdmin = Role::firstOrCreate(['name' => 'super_admin', 'guard_name' => 'web']);
        $superAdmin->syncPermissions($permissions);

        $cityAdmin = Role::firstOrCreate(['name' => 'city_admin', 'guard_name' => 'web']);
        $cityAdmin->syncPermissions(array_diff($permissions, ['manage_billing']));

        $officer = Role::firstOrCreate(['name' => 'traffic_officer', 'guard_name' => 'web']);
        $officer->syncPermissions([
            'view_incidents', 'create_incidents', 'edit_incidents',
            'view_zones', 'view_alerts', 'view_dispatch', 'create_dispatch',
            'view_analytics',
        ]);

        $publicUser = Role::firstOrCreate(['name' => 'public_user', 'guard_name' => 'web']);
        $publicUser->syncPermissions(['view_incidents', 'create_incidents', 'view_zones', 'view_alerts']);

        // Create 3 tenants (cities)
        $tenants = [
            Tenant::create([
                'name' => 'New York City Traffic Authority',
                'slug' => 'nyc',
                'city' => 'New York',
                'state' => 'NY',
                'country' => 'US',
                'timezone' => 'America/New_York',
            ]),
            Tenant::create([
                'name' => 'Los Angeles DOT',
                'slug' => 'la',
                'city' => 'Los Angeles',
                'state' => 'CA',
                'country' => 'US',
                'timezone' => 'America/Los_Angeles',
            ]),
            Tenant::create([
                'name' => 'Chicago Traffic Management',
                'slug' => 'chicago',
                'city' => 'Chicago',
                'state' => 'IL',
                'country' => 'US',
                'timezone' => 'America/Chicago',
            ]),
        ];

        // Create subscriptions
        foreach ($tenants as $i => $tenant) {
            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan' => ['basic', 'pro', 'enterprise'][$i],
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addYear(),
            ]);
        }

        // Create users
        $admin = User::create([
            'name' => 'John Admin',
            'email' => 'admin@trafficguard.com',
            'password' => Hash::make('password'),
            'tenant_id' => $tenants[0]->id,
            'phone' => '+1-555-0100',
        ]);
        $admin->assignRole('super_admin');

        $cityAdminUser = User::create([
            'name' => 'Sarah Manager',
            'email' => 'sarah@trafficguard.com',
            'password' => Hash::make('password'),
            'tenant_id' => $tenants[0]->id,
            'phone' => '+1-555-0101',
        ]);
        $cityAdminUser->assignRole('city_admin');

        $officers = [];
        $officerNames = [
            ['Mike Johnson', 'mike@trafficguard.com', 0],
            ['Emily Davis', 'emily@trafficguard.com', 0],
            ['Robert Wilson', 'robert@trafficguard.com', 0],
            ['Lisa Anderson', 'lisa@trafficguard.com', 1],
            ['James Taylor', 'james@trafficguard.com', 1],
            ['Maria Garcia', 'maria@trafficguard.com', 2],
        ];

        foreach ($officerNames as $o) {
            $user = User::create([
                'name' => $o[0],
                'email' => $o[1],
                'password' => Hash::make('password'),
                'tenant_id' => $tenants[$o[2]]->id,
                'phone' => '+1-555-' . rand(1000, 9999),
            ]);
            $user->assignRole('traffic_officer');
            $officers[] = $user;
        }

        // Public users
        $pub1 = User::create([
            'name' => 'David Brown',
            'email' => 'david@example.com',
            'password' => Hash::make('password'),
            'tenant_id' => $tenants[0]->id,
        ]);
        $pub1->assignRole('public_user');

        $pub2 = User::create([
            'name' => 'Jennifer Lee',
            'email' => 'jennifer@example.com',
            'password' => Hash::make('password'),
            'tenant_id' => $tenants[1]->id,
        ]);
        $pub2->assignRole('public_user');

        // Traffic Zones for NYC
        $nycZones = [
            TrafficZone::create([
                'tenant_id' => $tenants[0]->id, 'name' => 'Manhattan Midtown', 'code' => 'NYC-MID',
                'polygon_coordinates' => [
                    ['lat' => 40.7549, 'lng' => -73.9840],
                    ['lat' => 40.7614, 'lng' => -73.9776],
                    ['lat' => 40.7580, 'lng' => -73.9710],
                    ['lat' => 40.7510, 'lng' => -73.9780],
                ],
                'congestion_level' => 75, 'vehicle_count' => 1200, 'speed_limit' => 25,
            ]),
            TrafficZone::create([
                'tenant_id' => $tenants[0]->id, 'name' => 'Brooklyn Downtown', 'code' => 'NYC-BDT',
                'polygon_coordinates' => [
                    ['lat' => 40.6892, 'lng' => -73.9857],
                    ['lat' => 40.6945, 'lng' => -73.9800],
                    ['lat' => 40.6910, 'lng' => -73.9750],
                    ['lat' => 40.6860, 'lng' => -73.9810],
                ],
                'congestion_level' => 45, 'vehicle_count' => 600, 'speed_limit' => 30,
            ]),
            TrafficZone::create([
                'tenant_id' => $tenants[0]->id, 'name' => 'Queens Boulevard', 'code' => 'NYC-QBV',
                'polygon_coordinates' => [
                    ['lat' => 40.7282, 'lng' => -73.7949],
                    ['lat' => 40.7340, 'lng' => -73.7890],
                    ['lat' => 40.7310, 'lng' => -73.7830],
                    ['lat' => 40.7250, 'lng' => -73.7900],
                ],
                'congestion_level' => 30, 'vehicle_count' => 350, 'speed_limit' => 35,
            ]),
        ];

        // LA and Chicago zones
        $laZone = TrafficZone::create([
            'tenant_id' => $tenants[1]->id, 'name' => 'Hollywood Blvd', 'code' => 'LA-HWD',
            'polygon_coordinates' => [
                ['lat' => 34.1016, 'lng' => -118.3267],
                ['lat' => 34.1050, 'lng' => -118.3200],
                ['lat' => 34.1020, 'lng' => -118.3150],
                ['lat' => 34.0990, 'lng' => -118.3220],
            ],
            'congestion_level' => 60, 'vehicle_count' => 800, 'speed_limit' => 35,
        ]);

        $chiZone = TrafficZone::create([
            'tenant_id' => $tenants[2]->id, 'name' => 'Loop District', 'code' => 'CHI-LOOP',
            'polygon_coordinates' => [
                ['lat' => 41.8819, 'lng' => -87.6278],
                ['lat' => 41.8860, 'lng' => -87.6220],
                ['lat' => 41.8830, 'lng' => -87.6170],
                ['lat' => 41.8790, 'lng' => -87.6230],
            ],
            'congestion_level' => 55, 'vehicle_count' => 500, 'speed_limit' => 30,
        ]);

        // Zone readings (time-series)
        foreach ([$nycZones[0], $nycZones[1], $nycZones[2], $laZone, $chiZone] as $zone) {
            for ($h = 23; $h >= 0; $h--) {
                ZoneReading::create([
                    'traffic_zone_id' => $zone->id,
                    'congestion_level' => rand(10, 95),
                    'vehicle_count' => rand(100, 2000),
                    'average_speed' => rand(5, 45),
                    'recorded_at' => now()->subHours($h),
                ]);
            }
        }

        // Create 50 incidents for NYC
        $types = ['accident', 'breakdown', 'road_block', 'signal_failure', 'construction', 'flooding', 'other'];
        $severities = ['low', 'medium', 'high', 'critical'];
        $statuses = ['open', 'in_progress', 'resolved', 'closed'];

        for ($i = 0; $i < 35; $i++) {
            $zone = $nycZones[array_rand($nycZones)];
            $coords = $zone->polygon_coordinates[0];
            $incident = Incident::create([
                'tenant_id' => $tenants[0]->id,
                'reported_by' => [$admin->id, $cityAdminUser->id, $officers[0]->id, $pub1->id][rand(0, 3)],
                'assigned_officer_id' => $officers[rand(0, 2)]->id,
                'traffic_zone_id' => $zone->id,
                'title' => 'Incident #' . ($i + 1) . ' - ' . ucfirst($types[array_rand($types)]),
                'description' => 'Auto-generated incident report for testing. Location near ' . $zone->name,
                'severity' => $severities[array_rand($severities)],
                'status' => $statuses[array_rand($statuses)],
                'type' => $types[array_rand($types)],
                'latitude' => $coords['lat'] + (rand(-50, 50) / 10000),
                'longitude' => $coords['lng'] + (rand(-50, 50) / 10000),
                'address' => rand(100, 999) . ' ' . ['Broadway', 'Park Ave', '5th Ave', 'Lexington Ave', 'Madison Ave'][rand(0, 4)] . ', NYC',
                'vehicles_involved' => rand(1, 4),
                'casualties' => rand(0, 2),
                'created_at' => now()->subDays(rand(0, 29))->subHours(rand(0, 23)),
            ]);

            // Add vehicles
            for ($v = 0; $v < rand(1, 3); $v++) {
                Vehicle::create([
                    'incident_id' => $incident->id,
                    'plate_number' => strtoupper(substr(md5(rand()), 0, 3)) . '-' . rand(1000, 9999),
                    'make' => ['Toyota', 'Honda', 'Ford', 'BMW', 'Tesla'][rand(0, 4)],
                    'model' => ['Camry', 'Civic', 'F150', 'X5', 'Model 3'][rand(0, 4)],
                    'color' => ['White', 'Black', 'Silver', 'Red', 'Blue'][rand(0, 4)],
                    'type' => ['car', 'truck', 'motorcycle', 'bus'][rand(0, 3)],
                    'towed' => rand(0, 1),
                ]);
            }
        }

        // LA incidents
        for ($i = 0; $i < 10; $i++) {
            Incident::create([
                'tenant_id' => $tenants[1]->id,
                'reported_by' => $officers[3]->id,
                'assigned_officer_id' => $officers[rand(3, 4)]->id,
                'traffic_zone_id' => $laZone->id,
                'title' => 'LA Incident #' . ($i + 1),
                'description' => 'Traffic incident on Hollywood Blvd area',
                'severity' => $severities[array_rand($severities)],
                'status' => $statuses[array_rand($statuses)],
                'type' => $types[array_rand($types)],
                'latitude' => 34.1016 + (rand(-30, 30) / 10000),
                'longitude' => -118.3267 + (rand(-30, 30) / 10000),
                'address' => rand(1000, 9999) . ' Hollywood Blvd, LA',
                'vehicles_involved' => rand(1, 3),
                'created_at' => now()->subDays(rand(0, 14)),
            ]);
        }

        // Chicago incidents
        for ($i = 0; $i < 5; $i++) {
            Incident::create([
                'tenant_id' => $tenants[2]->id,
                'reported_by' => $officers[5]->id,
                'assigned_officer_id' => $officers[5]->id,
                'traffic_zone_id' => $chiZone->id,
                'title' => 'Chicago Incident #' . ($i + 1),
                'description' => 'Traffic incident in Loop District',
                'severity' => $severities[array_rand($severities)],
                'status' => $statuses[array_rand($statuses)],
                'type' => $types[array_rand($types)],
                'latitude' => 41.8819 + (rand(-20, 20) / 10000),
                'longitude' => -87.6278 + (rand(-20, 20) / 10000),
                'address' => rand(100, 999) . ' Michigan Ave, Chicago',
                'vehicles_involved' => rand(1, 2),
                'created_at' => now()->subDays(rand(0, 7)),
            ]);
        }

        // Dispatch Units
        $unitTypes = ['police', 'ambulance', 'fire', 'tow_truck', 'traffic_control'];
        $unitStatuses = ['available', 'dispatched', 'on_scene', 'available', 'available'];
        for ($i = 0; $i < 8; $i++) {
            DispatchUnit::create([
                'tenant_id' => $tenants[0]->id,
                'unit_name' => ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel'][$i] . ' Unit',
                'unit_code' => 'NYC-' . str_pad($i + 1, 3, '0', STR_PAD_LEFT),
                'type' => $unitTypes[$i % 5],
                'status' => $unitStatuses[$i % 5],
                'latitude' => 40.7549 + (rand(-100, 100) / 10000),
                'longitude' => -73.9840 + (rand(-100, 100) / 10000),
            ]);
        }

        // Alerts
        $alertTypes = ['info', 'warning', 'danger', 'critical'];
        $alertMessages = [
            'Heavy traffic congestion reported in Midtown area',
            'Multiple vehicle accident on Broadway - avoid area',
            'Road closure due to construction on 5th Avenue',
            'Flash flood warning - low-lying areas at risk',
            'Signal failure at intersection of Park Ave & 42nd St',
        ];
        for ($i = 0; $i < 5; $i++) {
            Alert::create([
                'tenant_id' => $tenants[0]->id,
                'created_by' => $admin->id,
                'title' => 'Alert: ' . substr($alertMessages[$i], 0, 50),
                'message' => $alertMessages[$i],
                'type' => $alertTypes[$i % 4],
                'channel' => 'app',
                'status' => $i < 3 ? 'active' : 'dismissed',
                'created_at' => now()->subHours($i * 2),
            ]);
        }

        echo "Seeded: 3 tenants, 10 users, 50 incidents, 5 zones, 120 readings, 8 units, 5 alerts\n";
    }
}
