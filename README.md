# TrafficGuard — Traffic & Accident Management System

A production-ready SaaS platform for city traffic authorities to monitor real-time traffic, manage accident reports, dispatch emergency units, and analyze congestion patterns.

![Tech Stack](https://img.shields.io/badge/Laravel-11-red) ![React](https://img.shields.io/badge/React-18-blue) ![TailwindCSS](https://img.shields.io/badge/Tailwind-4-cyan) ![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Quick Start

### Prerequisites
- PHP 8.3+
- Composer
- Node.js 18+
- npm or yarn
- SQLite (default) or MySQL

### Backend Setup (Laravel)

```bash
# 1. Install PHP dependencies
composer install

# 2. Copy environment file
cp .env.example .env

# 3. Generate app key
php artisan key:generate

# 4. Run migrations and seed database
php artisan migrate:fresh --seed

# 5. Create storage link
php artisan storage:link

# 6. Start Laravel server
php artisan serve
```

### Frontend Setup (React)

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install npm dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Start dev server
npm run dev
```

### Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api/v1
- **Demo Login**: `admin@trafficguard.com` / `password`

## 📋 Features

### Backend (Laravel 11)
- ✅ **Auth**: Laravel Sanctum token-based auth (login, register, logout)
- ✅ **Roles**: Spatie Permission (super_admin, city_admin, traffic_officer, public_user)
- ✅ **Multi-tenancy**: Data scoped by tenant_id (city level)
- ✅ **Incidents**: Full CRUD with geolocation, severity, status, photo uploads
- ✅ **Traffic Zones**: Polygon zones with congestion tracking
- ✅ **Zone Readings**: Time-series congestion data
- ✅ **Alerts**: Broadcast alerts with type/channel/status
- ✅ **Dispatch**: Emergency units and dispatch orders
- ✅ **Analytics API**: Aggregate endpoints for charts
- ✅ **Subscriptions**: Basic/Pro/Enterprise plan structure
- ✅ **Audit Logs**: Action tracking table
- ✅ **Consistent API**: JSON envelope `{ success, data, message, meta }`

### Frontend (React 18 + Vite)
- ✅ **Dashboard**: KPI cards, line/pie/bar charts, recent incidents
- ✅ **Live Map**: Leaflet with zone polygons and incident markers
- ✅ **Incidents**: List with filters, search, pagination, detail view
- ✅ **New Incident**: Multi-step form (location → details → review)
- ✅ **Alerts**: Notification center with dismiss actions
- ✅ **Dispatch**: Unit grid and order management
- ✅ **Analytics**: Area, pie, bar charts with 30-day trends
- ✅ **Zones**: Zone cards with congestion bars
- ✅ **Users**: Admin user management with role assignment
- ✅ **Settings**: Profile and tenant configuration
- ✅ **Billing**: Plan comparison with pricing cards
- ✅ **Reports**: Report generation and history UI
- ✅ **Dark Mode**: Premium SaaS dark sidebar design
- ✅ **Role-based UI**: Nav items filtered by role
- ✅ **Skeleton Loaders**: Loading states for all async data

## 🏗️ Architecture

### Database Schema (ERD)

```
┌─────────────┐     ┌──────────────┐     ┌───────────────┐
│   tenants    │────<│    users      │────<│   incidents    │
│ id, name,    │     │ id, tenant_id │     │ id, tenant_id  │
│ slug, city   │     │ name, email   │     │ title, severity│
│ country      │     │ roles (spatie)│     │ status, lat/lng│
└──────┬───────┘     └──────────────┘     └───────┬────────┘
       │                                          │
       │     ┌──────────────┐        ┌────────────┴─────┐
       │────<│ traffic_zones│────<   │ incident_photos   │
       │     │ polygon_coords│       │ path, filename    │
       │     │ congestion   │        └──────────────────┘
       │     └──────┬───────┘
       │            │              ┌─────────────────┐
       │     ┌──────┴──────┐      │  dispatch_units  │
       │     │zone_readings│      │  unit_name, type │
       │     │ time-series │      │  status, lat/lng │
       │     └─────────────┘      └────────┬────────┘
       │                                   │
       │     ┌─────────────┐      ┌────────┴────────┐
       │────<│   alerts     │      │ dispatch_orders │
       │     │ title, type  │      │ incident_id     │
       │     │ channel      │      │ priority, status│
       │     └─────────────┘      └─────────────────┘
       │
       │     ┌─────────────┐      ┌─────────────────┐
       │────<│subscriptions│      │   audit_logs     │
       │     │ plan, status │      │ action, model   │
       └─────└─────────────┘      └─────────────────┘
```

### API Endpoints (v1)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/logout` | Logout |
| GET | `/api/v1/auth/me` | Current user profile |
| GET | `/api/v1/dashboard` | Dashboard KPI stats |
| GET | `/api/v1/incidents` | List incidents (filtered) |
| POST | `/api/v1/incidents` | Create incident |
| GET | `/api/v1/incidents/{id}` | Incident details |
| PUT | `/api/v1/incidents/{id}` | Update incident |
| DELETE | `/api/v1/incidents/{id}` | Delete incident |
| GET | `/api/v1/traffic-zones` | List zones |
| POST | `/api/v1/traffic-zones` | Create zone |
| GET | `/api/v1/traffic-zones/{id}/readings` | Zone readings |
| GET | `/api/v1/alerts` | List alerts |
| POST | `/api/v1/alerts` | Create alert |
| POST | `/api/v1/alerts/{id}/dismiss` | Dismiss alert |
| GET | `/api/v1/dispatch/units` | List dispatch units |
| POST | `/api/v1/dispatch/orders` | Create dispatch order |
| PUT | `/api/v1/dispatch/orders/{id}` | Update order status |
| GET | `/api/v1/analytics/incidents-by-date` | Chart data |
| GET | `/api/v1/analytics/incidents-by-zone` | Chart data |
| GET | `/api/v1/analytics/incidents-by-severity` | Chart data |
| GET | `/api/v1/analytics/incidents-by-type` | Chart data |
| GET | `/api/v1/analytics/congestion-trend` | Chart data |
| GET | `/api/v1/users` | List users (admin) |
| POST | `/api/v1/users` | Create user (admin) |

### Sample Data (Seeded)
- **3 Cities**: NYC, Los Angeles, Chicago
- **10 Users**: 1 super_admin, 1 city_admin, 6 officers, 2 public
- **50 Incidents**: Across all zones with vehicles
- **5 Traffic Zones**: NYC (3), LA (1), Chicago (1)
- **120 Zone Readings**: 24h time-series per zone
- **8 Dispatch Units**: Various types
- **5 Alerts**: Active and dismissed

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Laravel 11, PHP 8.3 |
| Auth | Laravel Sanctum |
| Roles | Spatie Laravel-Permission |
| PDF | barryvdh/laravel-dompdf |
| Frontend | React 18, Vite |
| Styling | Tailwind CSS 4 |
| State | Zustand |
| Server State | TanStack Query |
| HTTP | Axios |
| Charts | Recharts |
| Maps | Leaflet + react-leaflet |
| Icons | Lucide React |
| Routing | React Router v6 |

## 📁 Project Structure

```
├── app/
│   ├── Http/Controllers/Api/V1/   # API controllers
│   ├── Http/Resources/            # API resources
│   ├── Models/                    # Eloquent models
│   └── Traits/                    # Shared traits
├── database/
│   ├── migrations/                # 14 migration files
│   └── seeders/                   # DatabaseSeeder
├── routes/
│   └── api.php                    # API routes
├── frontend/
│   └── src/
│       ├── components/layout/     # Sidebar, Topbar, Layout
│       ├── lib/                   # API client, utils
│       ├── pages/                 # 14 page components
│       └── stores/                # Zustand stores
├── .env.example
└── README.md
```

## 📄 License

MIT
