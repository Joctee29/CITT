# CITT Indoor Navigator — Project Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Database Schema](#3-database-schema)
4. [API Reference](#4-api-reference)
5. [Frontend Applications](#5-frontend-applications)
6. [Navigation Engine](#6-navigation-engine)
7. [Installation & Setup](#7-installation--setup)
8. [Configuration](#8-configuration)
9. [Folder Structure](#9-folder-structure)

---

## 1. Project Overview

**CITT Indoor Navigator** is a full-stack web application that provides turn-by-turn indoor navigation for the Centre for Innovation and Technology Transfer (CITT) building at Mbeya University of Science and Technology (MUST).

The system enables users to:
- Select a destination room and their current location
- Receive step-by-step walking directions including multi-floor staircase routing
- Track their progress in real time

The system is managed by:
- An Admin Portal for configuring rooms, floors, staircases, beacons, and WiFi access points

### Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite |
| UI Components | shadcn/ui (Radix primitives) |
| Styling | Tailwind CSS v3 |
| Animations | Framer Motion |
| Backend | Express.js (Node.js) |
| Database | PostgreSQL |
| Data Fetching | TanStack React Query |
| Routing | React Router v6 |
| Icons | Lucide React |
| Forms | React Hook Form + Zod |

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Client Layer                      │
│  ┌──────────────────┐    ┌───────────────────────┐  │
│  │   Main Portal     │    │    Admin Portal        │  │
│  │   (React + Vite)  │    │    (React + Vite)      │  │
│  │   Port: 5173      │    │    Port: 5174          │  │
│  └────────┬─────────┘    └──────────┬────────────┘  │
│           │                         │                │
└───────────┼─────────────────────────┼────────────────┘
            │         REST API        │
            ▼                         ▼
┌─────────────────────────────────────────────────────┐
│                  Server Layer                        │
│  ┌───────────────────────────────────────────────┐  │
│  │         Express.js API Server                  │  │
│  │         Port: 3000                             │  │
│  │         /api/buildings, /api/floors, etc.      │  │
│  └──────────────────────┬────────────────────────┘  │
└─────────────────────────┼────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│                  Data Layer                          │
│  ┌───────────────────────────────────────────────┐  │
│  │         PostgreSQL Database                    │  │
│  │         Database: must_citt_nav                │  │
│  │         Tables: buildings, floors, rooms,      │  │
│  │         staircases, beacons, wifi_access_points│  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## 3. Database Schema

### Tables

#### `buildings`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| name | VARCHAR(255) | Building name |
| code | VARCHAR(50) UNIQUE | Short code (e.g., CITT) |
| description | TEXT | Building description |
| address | TEXT | Physical address |
| latitude | DECIMAL(10,8) | GPS latitude |
| longitude | DECIMAL(11,8) | GPS longitude |

#### `floors`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| building_id | INTEGER FK | Reference to buildings |
| floor_number | INTEGER | Floor number (-1=Basement, 0=Ground, 1=First, etc.) |
| name | VARCHAR(255) | Display name |
| map_image_url | TEXT | Optional floor plan image |

#### `rooms`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| floor_id | INTEGER FK | Reference to floors |
| room_number | VARCHAR(50) | Room number/code |
| name | VARCHAR(255) | Room display name |
| type | VARCHAR(50) | Room type (office, lab, classroom, etc.) |
| x_coordinate | DECIMAL(10,2) | X position on floor map |
| y_coordinate | DECIMAL(10,2) | Y position on floor map |
| is_accessible | BOOLEAN | Whether room is accessible |

#### `staircases`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| floor_id | INTEGER FK | Floor where staircase is located |
| name | VARCHAR(255) | Staircase name (UP STAIRS, MIDDLE STAIRS, etc.) |
| connects_to_floor_id | INTEGER FK | Destination floor |
| x_coordinate | DECIMAL(10,2) | X position on floor map |
| y_coordinate | DECIMAL(10,2) | Y position on floor map |
| is_accessible | BOOLEAN | Whether staircase is accessible |

#### `beacons`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| uuid | VARCHAR(255) | Beacon UUID |
| major | INTEGER | Major value |
| minor | INTEGER | Minor value |
| floor_id | INTEGER FK | Reference to floors |
| x_coordinate | DECIMAL(10,2) | X position |
| y_coordinate | DECIMAL(10,2) | Y position |
| is_active | BOOLEAN | Whether beacon is active |

#### `wifi_access_points`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| mac_address | VARCHAR(17) UNIQUE | MAC address |
| ssid | VARCHAR(255) | Network name |
| floor_id | INTEGER FK | Reference to floors |
| signal_strength | INTEGER | Signal strength |
| is_active | BOOLEAN | Whether AP is active |

#### `entrances`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| name | VARCHAR(255) | Entrance name |
| type | VARCHAR(50) | Entrance type |
| floor_id | INTEGER FK | Reference to floors |
| near_room_id | INTEGER FK | Nearest room |
| is_main_entrance | BOOLEAN | Whether it's the main entrance |
| is_accessible | BOOLEAN | Whether entrance is accessible |

#### `navigation_paths`
| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PK | Unique identifier |
| from_room_id | INTEGER FK | Starting room |
| to_room_id | INTEGER FK | Destination room |
| distance | DECIMAL(10,2) | Distance in meters |
| estimated_time | INTEGER | Time in seconds |
| path_data | JSONB | Waypoints as JSON |

---

## 4. API Reference

### Base URL: `http://localhost:3000/api`

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check with DB status |
| GET | `/buildings` | List all buildings |
| GET | `/buildings/:id/floors` | Get floors for a building |
| GET | `/floors/:id/rooms` | Get rooms for a floor |
| GET | `/floors/:id/entrances` | Get entrances for a floor |
| GET | `/floors/:id/staircases` | Get staircases for a floor |
| GET | `/floors/:id/beacons` | Get beacons for a floor |
| GET | `/floors/:id/wifi` | Get WiFi APs for a floor |
| GET | `/navigation/:fromId/:toId` | Get navigation path |
| POST | `/rooms` | Create a new room |

### Admin Endpoints (prefix: `/api/admin`)

Full CRUD operations available for:
- `/admin/buildings` — Buildings management
- `/admin/floors` — Floors management
- `/admin/rooms` — Rooms management
- `/admin/staircases` — Staircases management
- `/admin/entrances` — Entrances management
- `/admin/beacons` — Beacons management
- `/admin/wifi` — WiFi access points management
- `/admin/paths` — Navigation paths management

Count endpoints: `/admin/{resource}/count` for dashboard statistics.

---

## 5. Frontend Applications

### Main Portal (`main-portal/`)

The user-facing navigation application.

**Key Components:**
- `DestinationPicker` — Room selection grid categorized by type
- `StartingPositionPicker` — Current location selector grouped by floor
- `StepList` — Step-by-step navigation instructions with progress tracking
- `StepDetailsDialog` — Detailed view for individual navigation steps
- `NavigationDrawer` — Slide-up panel containing navigation steps

**Navigation Flow:**
1. User selects destination → `DestinationPicker`
2. User selects starting point → `StartingPositionPicker`
3. Navigation engine computes route → `NavigationService`
4. Steps displayed → `StepList` inside `NavigationDrawer`

### Admin Portal (`admin-portal/`)

The facility management dashboard.

**Key Components:**
- `AdminDashboard` — Overview with entity counts
- `BuildingsManager` — CRUD for buildings
- `FloorsManager` — CRUD for floors
- `RoomsManager` — CRUD for rooms
- `StaircasesManager` — CRUD for staircases with duplicate detection
- `EntrancesManager` — CRUD for building entrances
- `BeaconsManager` — CRUD for Bluetooth beacons
- `WiFiManager` — CRUD for WiFi access points
- `PathsManager` — CRUD for navigation paths
- `FloorMapEditor` — Visual floor map configuration
- `CoordinateHelper` — Tool for setting room coordinates

---

## 6. Navigation Engine

### Graph Construction

The navigation engine models the building as an undirected graph:

- **Nodes:** Rooms, entrances, and staircases (each identified by a unique ID)
- **Edges:** Walkable connections between nodes on the same floor, plus vertical connections via staircases

### Virtual Node System

When a staircase is defined (e.g., *"UP STAIRS on Floor 2 connects to Floor 1"*), the system automatically creates a **virtual node** for the staircase on Floor 1. This enables bidirectional traversal from a single database entry.

### Pathfinding Algorithm

**Breadth-First Search (BFS)** is used to find the shortest path (minimum number of transitions). The raw BFS result includes virtual arrival nodes, which are collapsed during post-processing.

### Path Collapsing

The post-processor removes redundant arrival nodes:
- If two consecutive nodes share the same staircase label but are on different floors, they are merged into a single "Take stairs" instruction.
- This produces clean, non-redundant step sequences.

### Floor Display Names

| Floor Number | Display Name |
|-------------|-------------|
| -1 | Basement |
| 0 | Ground Floor |
| 1 | First Floor |
| 2 | Second Floor |
| 3 | Third Floor |

---

## 7. Installation & Setup

### Prerequisites
- Node.js v18+
- PostgreSQL 14+
- npm

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Joctee29/CITT.git
cd CITT

# 2. Install dependencies
npm install

# 3. Configure environment
# Create a .env file in the root directory:
#   DB_HOST=localhost
#   DB_PORT=5432
#   DB_USER=postgres
#   DB_PASSWORD=your_password
#   DB_NAME=must_citt_nav

# 4. Setup database
npm run db:create
npm run db:setup
npm run db:sample

# 5. Start all services
npm start
```

### Development Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start all services (both portals + server) |
| `npm run dev:main` | Start main portal only |
| `npm run dev:admin` | Start admin portal only |
| `npm run server` | Start API server only |
| `npm run dev:main-server` | Main portal + API server |
| `npm run dev:admin-server` | Admin portal + API server |
| `npm run build` | Build both portals for production |
| `npm test` | Run tests |

---

## 8. Configuration

### Environment Variables (`.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_HOST` | localhost | PostgreSQL host |
| `DB_PORT` | 5432 | PostgreSQL port |
| `DB_USER` | postgres | Database user |
| `DB_PASSWORD` | — | Database password |
| `DB_NAME` | must_citt_nav | Database name |
| `PORT` | 3000 | API server port |

---

## 9. Folder Structure

```
CITT/
├── main-portal/          # User-facing navigation app
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── services/     # Navigation engine, API client
│   │   ├── types/        # TypeScript type definitions
│   │   └── pages/        # Route pages
│   └── ...
├── admin-portal/         # Admin management dashboard
│   ├── src/
│   │   ├── components/
│   │   │   └── admin/    # Admin CRUD components
│   │   ├── pages/
│   │   └── lib/
│   └── ...
├── server/               # Express.js API server
│   ├── index.js          # API routes
│   └── db.js             # PostgreSQL connection pool
├── database/             # SQL setup scripts
│   ├── setup.sql         # Schema creation
│   ├── create-database.sql
│   └── insert-sample-rooms.sql
├── scripts/              # Utility scripts
├── package.json          # Root package configuration
└── PROJECT_DESCRIPTION.md
```

---

*CITT Indoor Navigator — Mbeya University of Science and Technology (MUST)*
*Developed by JEDA NETWORKS*
