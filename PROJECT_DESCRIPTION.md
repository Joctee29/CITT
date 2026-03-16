# Section 2: Project Description & Solution

## 1. Describe Your Solution and What It Does

**CITT Indoor Navigator** is a web-based indoor navigation system designed for the Centre for Innovation and Technology Transfer (CITT) building at Mbeya University of Science and Technology (MUST). The system helps students, staff, and visitors find their way inside the multi-story CITT building by providing clear, step-by-step walking directions from any room to any other room — including navigation across different floors via staircases.

The solution consists of three main components:

- **Main Portal (User-Facing Application):** A mobile-first web application where users select their current location and desired destination. The system instantly generates an optimized route with human-readable instructions such as *"Go to UP STAIRS"*, *"Take UP STAIRS downstairs to FIRST FLOOR"*, and *"Go to COMPUTER LAB"*. Users can follow along step-by-step, with visual progress tracking and floor-change indicators.

- **Admin Portal (Management Dashboard):** A comprehensive administration interface that allows facility managers to configure the building's spatial data — including buildings, floors, rooms, staircases, entrances, beacons, and WiFi access points. All changes made in the Admin Portal are immediately reflected in the navigation system without requiring code changes.

- **Backend API Server:** A RESTful API built with Express.js and PostgreSQL that serves as the central data layer. It stores and manages all building infrastructure data (rooms, floors, staircases, entrances) and serves it to both the main portal and admin portal in real time.

### How It Works

1. The user opens the Main Portal on their phone or computer.
2. They select their **destination** (e.g., *COMPUTER LAB*) from a categorized room list.
3. They select their **current location** (e.g., *AI ROOM*) from the list of accessible rooms.
4. The system's **graph-based pathfinding engine** (using Breadth-First Search) computes the shortest path through the building, automatically traversing staircases when floor changes are required.
5. The user receives clean, numbered step-by-step directions:

   | Step | Instruction |
   |------|-------------|
   | 1 | You are at AI ROOM |
   | 2 | Go to UP STAIRS |
   | 3 | Take UP STAIRS downstairs to FIRST FLOOR |
   | 4 | Go to MIDDLE STAIRS |
   | 5 | Take MIDDLE STAIRS downstairs to GROUND FLOOR |
   | 6 | Go to DOWN STAIRS |
   | 7 | Take DOWN STAIRS downstairs to BASEMENT |
   | 8 | Go to COMPUTER LAB |

6. The user taps **"Next Step"** to advance through the directions, with real-time progress percentage and visual indicators for floor changes.

---

## 2. Key Features

### Navigation Features
- **Multi-Floor Pathfinding:** Automatically finds routes across multiple floors (Basement to Second Floor and beyond), using the correct sequence of staircases.
- **Step-by-Step Directions:** Generates clear, human-readable instructions with proper directional language (*"upstairs"* / *"downstairs"*) and floor names (*BASEMENT*, *GROUND FLOOR*, *FIRST FLOOR*, etc.).
- **Floor Change Indicators:** Visual badges clearly mark when the user needs to change floors during navigation.
- **Progress Tracking:** Real-time progress bar showing how far along the user is in their journey.
- **Wrong Turn Detection & Rerouting:** If the user deviates from the planned route, the system automatically recalculates a new path from their current position.
- **Auto-Walk Simulation:** A simulation mode that automatically advances through the steps, useful for demonstrations and testing.
- **Starting Position Selection:** Users can select any accessible room as their starting point, not just building entrances.

### Positioning Features
- **Hybrid Positioning Architecture:** The system is designed with a hybrid positioning framework that supports Bluetooth beacons (iBeacon/Eddystone) and WiFi-based trilateration for real-time indoor positioning.
- **Beacon Trilateration:** When Bluetooth beacons are deployed in the building, the system uses weighted signal-strength averaging to calculate the user's precise position.
- **Graceful Fallback:** When hardware positioning is unavailable, the system seamlessly falls back to manual/simulated mode where users select their current room.

### Admin Features
- **Full CRUD Management:** Complete create, read, update, and delete operations for buildings, floors, rooms, staircases, entrances, navigation paths, beacons, and WiFi access points.
- **Staircase Connection Management:** Admins define staircases with their floor connections; the system automatically creates bidirectional navigation links.
- **Duplicate Detection:** The system warns administrators about duplicate staircase entries and provides tools to clean them up.
- **Real-Time Database Sync:** All admin changes are persisted to PostgreSQL and immediately available to the navigation engine.

### Technical Features
- **Graph-Based Navigation Engine:** The building is modeled as a graph where rooms, entrances, and staircases are nodes, and walkable connections are edges. BFS pathfinding ensures the shortest path.
- **Virtual Node System:** The system automatically creates virtual staircase nodes on connected floors, enabling seamless bidirectional floor traversal from a single staircase database entry.
- **Responsive Mobile-First UI:** Built with React, Tailwind CSS, and shadcn/ui components for a modern, accessible, touch-friendly interface.
- **RESTful API Architecture:** Clean separation between frontend and backend, making it easy to add new clients (mobile apps, kiosks, etc.).

---

## 3. Innovation / Uniqueness

### What Makes This Solution Different from Existing Approaches

1. **Purpose-Built for African University Buildings:**
   Most commercial indoor navigation solutions (Google Indoor Maps, Mappedin, IndoorAtlas) target large shopping malls, airports, and hospitals in developed countries. They require expensive sensor hardware, complex floor plan digitization, and ongoing licensing fees. Our solution is specifically designed for the infrastructure and budget realities of African university buildings — it works without expensive hardware and can be set up using only a web browser and a PostgreSQL database.

2. **No Floor Plans Required:**
   Unlike traditional indoor navigation systems that require detailed CAD floor plans or 2D/3D maps, our system operates on a **semantic graph model**. Administrators simply register rooms, floors, and staircase connections through the Admin Portal. The navigation engine builds a traversable graph from this structured data, eliminating the need for expensive mapping tools or architectural drawings.

3. **Intelligent Multi-Floor Staircase Routing:**
   Most indoor navigation systems treat floor changes as simple transitions. Our system models individual named staircases (UP STAIRS, MIDDLE STAIRS, DOWN STAIRS) with their specific floor connections, producing contextually accurate instructions. A user navigating from the Second Floor to the Basement receives directions through the correct sequence of staircases — not a generic *"go downstairs"* instruction.

4. **Self-Healing Bidirectional Navigation:**
   Administrators only need to define a staircase once (e.g., *"UP STAIRS on Floor 2 connects to Floor 1"*). The system automatically generates virtual counterpart nodes and bidirectional edges, meaning navigation works in both directions without duplicate data entry. This dramatically reduces configuration errors.

5. **Hybrid Positioning Ready:**
   The architecture supports seamless switching between manual room selection and hardware-based positioning (Bluetooth beacons, WiFi fingerprinting). As the university gradually deploys positioning hardware, the system automatically upgrades the user experience — no code changes required.

6. **Fully Open and Self-Hosted:**
   Unlike SaaS indoor navigation platforms that lock institutions into vendor subscriptions, this solution is entirely self-hosted. The university owns all its data, can customize the system freely, and pays no recurring fees. The entire stack (React, Express, PostgreSQL) runs on commodity hardware.

7. **Admin-Driven, Developer-Free Updates:**
   When new rooms are built, floors are added, or staircases are renovated, facility managers update the system through the Admin Portal — no developer intervention required. This is critical for sustainability in environments where dedicated IT staff may be limited.

---

## 4. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 with TypeScript |
| UI Components | shadcn/ui (Radix primitives) |
| Styling | Tailwind CSS v3 |
| Animations | Framer Motion |
| Build Tool | Vite |
| Backend | Express.js (Node.js) |
| Database | PostgreSQL |
| State Management | TanStack React Query |
| Routing | React Router v6 |
| Icons | Lucide React |
| Form Handling | React Hook Form + Zod validation |

---

*Developed by JEDA NETWORKS for Mbeya University of Science and Technology (MUST)*
