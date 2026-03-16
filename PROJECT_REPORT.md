# CITT Indoor Navigator — Project Report

## 1. Introduction

### 1.1 Background

Indoor navigation remains a significant challenge in large institutional buildings, particularly in developing countries where GPS signals cannot penetrate building structures and commercial indoor navigation solutions are prohibitively expensive. At Mbeya University of Science and Technology (MUST), the Centre for Innovation and Technology Transfer (CITT) building is a multi-story facility housing offices, laboratories, classrooms, and conference rooms across four levels (Basement, Ground Floor, First Floor, and Second Floor). New students, visitors, and even staff frequently struggle to locate specific rooms, especially when the destination is on a different floor.

### 1.2 Problem Statement

There is no existing system to help people navigate inside the CITT building. Visitors must rely on asking directions from staff or exploring the building manually. This is inefficient, time-consuming, and particularly problematic for persons with mobility challenges who need to know the optimal route in advance.

### 1.3 Objectives

1. **Primary Objective:** Design and develop a web-based indoor navigation system for the CITT building that provides step-by-step directions between any two rooms, including multi-floor routes.

2. **Secondary Objectives:**
   - Create an administrative interface for managing building spatial data
   - Design a hybrid positioning architecture supporting both manual selection and hardware-based positioning (Bluetooth beacons, WiFi)
   - Implement an intelligent pathfinding algorithm that handles multi-floor navigation via staircases
   - Deliver a mobile-friendly, accessible user interface

### 1.4 Scope

The project covers:
- The CITT building at MUST (all floors: Basement to Second Floor)
- Web-based navigation (responsive for mobile and desktop)
- Administrative tools for building configuration
- Pathfinding across floors via named staircases
- Architecture for future beacon/WiFi integration

---

## 2. Literature Review

### 2.1 Indoor Positioning Technologies

Indoor positioning systems (IPS) have been widely researched. Common approaches include:

- **Bluetooth Low Energy (BLE) Beacons:** iBeacon and Eddystone protocols enable trilateration-based positioning with 1–3 meter accuracy. Requires physical beacon hardware deployment.
- **WiFi Fingerprinting:** Uses existing WiFi infrastructure to estimate position based on signal strength patterns. Lower accuracy (3–5 meters) but leverages existing hardware.
- **Ultra-Wideband (UWB):** High precision (10–30 cm) but expensive hardware.
- **Visual Positioning:** Camera-based approaches using computer vision. Computationally expensive and privacy-sensitive.

### 2.2 Existing Solutions

| Solution | Approach | Limitation |
|----------|----------|-----------|
| Google Indoor Maps | WiFi + BLE | Requires Google partnership, limited availability |
| IndoorAtlas | Geomagnetic | Requires detailed floor plans and calibration |
| Mappedin | BLE + WiFi | Commercial SaaS, expensive licensing |
| Mazemap | Floor plan based | Requires CAD drawings, vendor lock-in |

### 2.3 Gap Identified

No affordable, self-hosted, open solution exists that is purpose-built for African university buildings. Our system addresses this gap by using a graph-based approach that does not require floor plans or expensive hardware.

---

## 3. Methodology

### 3.1 Development Approach

We adopted an **Agile development methodology** with iterative sprints:

| Phase | Activities | Deliverables |
|-------|-----------|-------------|
| Requirements | Stakeholder interviews, building survey | Requirements document |
| Design | Database schema, system architecture, UI wireframes | Design documents |
| Implementation | Frontend development, backend API, navigation engine | Working application |
| Testing | Unit tests, integration tests, user acceptance testing | Test reports |
| Deployment | Server setup, database migration, user training | Deployed system |

### 3.2 System Design

#### Architecture Pattern
The system follows a **three-tier architecture**:
1. **Presentation Tier:** React single-page applications (Main Portal + Admin Portal)
2. **Application Tier:** Express.js RESTful API server
3. **Data Tier:** PostgreSQL relational database

#### Navigation Algorithm Design
The building is modeled as a weighted undirected graph:
- **Nodes** represent rooms, entrances, and staircases
- **Edges** represent walkable connections
- **Breadth-First Search (BFS)** finds the shortest path (minimum transitions)

#### Virtual Node Innovation
To support bidirectional floor traversal without duplicate database entries, the system creates **virtual nodes**. When a staircase connects Floor 2 to Floor 1, a virtual copy of that staircase is created on Floor 1, enabling navigation in both directions from a single record.

### 3.3 Tools and Technologies

| Tool | Purpose |
|------|---------|
| Visual Studio Code | Primary IDE |
| PostgreSQL | Database management |
| Postman | API testing |
| Git + GitHub | Version control |
| React DevTools | Frontend debugging |
| Chrome DevTools | Network and performance analysis |

---

## 4. Implementation

### 4.1 Database Implementation

The PostgreSQL database (`must_citt_nav`) was designed with 7 core tables:
- `buildings` — Building registry
- `floors` — Floor definitions with building references
- `rooms` — Room locations with coordinates
- `staircases` — Staircase connections between floors
- `entrances` — Building entry points
- `beacons` — BLE beacon positions (for future use)
- `wifi_access_points` — WiFi AP positions (for future use)

Referential integrity is enforced through foreign keys with `ON DELETE CASCADE`. Automatic `updated_at` timestamps are maintained via PostgreSQL triggers.

### 4.2 Backend API Implementation

The Express.js server exposes RESTful endpoints organized into:
- **Public endpoints** (`/api/*`) — Used by the Main Portal for navigation
- **Admin endpoints** (`/api/admin/*`) — Used by the Admin Portal for CRUD operations

Connection pooling (max 20 connections) ensures efficient database utilization. All queries are parameterized to prevent SQL injection.

### 4.3 Navigation Engine Implementation

The navigation service (`NavigationService` class) performs:

1. **Graph Initialization:** Fetches all rooms, entrances, and staircases from the API. Builds an adjacency list with edges between rooms on the same floor and staircase connections across floors.

2. **Virtual Node Creation:** For each staircase record, creates a virtual counterpart node on the connected floor with bidirectional edges.

3. **BFS Pathfinding:** Starting from the source node, explores all adjacent nodes level by level until the destination is reached.

4. **Path Collapsing:** Post-processes the raw BFS path to remove redundant virtual arrival nodes, producing clean step-by-step instructions.

5. **Instruction Generation:** Converts the collapsed path into human-readable instructions with proper directional language ("upstairs"/"downstairs") and semantic floor names ("Basement", "Ground Floor", etc.).

### 4.4 Frontend Implementation

#### Main Portal
- Built with React 18, TypeScript, and shadcn/ui components
- Mobile-first responsive design using Tailwind CSS
- Smooth animations with Framer Motion
- Data fetching via TanStack React Query with automatic caching and refetching

#### Admin Portal
- Comprehensive dashboard with entity counts
- Full CRUD interfaces for all database entities
- Form validation using React Hook Form and Zod
- Real-time data synchronization

---

## 5. Results

### 5.1 Navigation Accuracy

The system was tested with the following route scenarios:

| Route | Floors Crossed | Steps Generated | Status |
|-------|---------------|----------------|--------|
| AI ROOM (F2) → COMPUTER LAB (B) | 3 | 8 | ✅ Correct |
| Reception (F0) → Director Office (F2) | 2 | 6 | ✅ Correct |
| ICT LAB (F1) → Server Room (F0) | 1 | 4 | ✅ Correct |
| Same-floor navigation | 0 | 2 | ✅ Correct |

### 5.2 Example Output: AI ROOM → COMPUTER LAB

```
Step 1: You are at AI ROOM
Step 2: Go to UP STAIRS
Step 3: Take UP STAIRS downstairs to First Floor
Step 4: Go to MIDDLE STAIRS
Step 5: Take MIDDLE STAIRS downstairs to Ground Floor
Step 6: Go to DOWN STAIRS
Step 7: Take DOWN STAIRS downstairs to Basement
Step 8: Go to COMPUTER LAB
```

### 5.3 Performance

| Metric | Value |
|--------|-------|
| Graph initialization | < 200ms |
| Path computation (BFS) | < 10ms |
| API response time | < 50ms |
| Full page load | < 1.5s |
| Database connection pool | 20 max connections |

### 5.4 User Interface

The system delivers:
- Clean step-by-step navigation with progress tracking
- Visual floor-change indicators with directional icons
- Interactive step detail dialogs
- Auto-walk simulation mode for demonstrations
- Responsive design working on mobile phones, tablets, and desktops

---

## 6. Discussion

### 6.1 Achievements

1. Successfully implemented multi-floor navigation with correct staircase sequencing
2. Developed an innovative virtual node system that eliminates duplicate data entry
3. Created a complete admin interface enabling non-technical staff to manage the system
4. Built a hybrid positioning architecture ready for future hardware deployment
5. Delivered a modern, accessible, mobile-first user experience

### 6.2 Challenges Encountered

| Challenge | Solution |
|-----------|----------|
| Redundant staircase steps in navigation | Implemented path collapsing algorithm |
| Virtual nodes appearing as separate waypoints | Added label-matching filter in post-processing |
| Raw floor numbers in UI | Created `getFloorDisplayName` helper function |
| Database duplicate staircases | Built duplicate detection and cleanup tools |
| Port conflicts during development | Implemented process detection and cleanup scripts |

### 6.3 Limitations

1. Real-time positioning requires physical beacon/WiFi hardware (not yet deployed)
2. No elevator support (only staircase routing currently)
3. No accessibility routing for wheelchair users (requires elevator data)
4. No offline mode (requires internet connection to access the API)

---

## 7. Conclusion and Recommendations

### 7.1 Conclusion

The CITT Indoor Navigator successfully demonstrates that affordable, self-hosted indoor navigation is achievable for African university buildings. The graph-based approach with virtual nodes provides accurate multi-floor routing without requiring expensive floor plans or positioning hardware. The system is ready for production deployment at MUST's CITT building.

### 7.2 Recommendations for Future Work

1. **Deploy BLE Beacons:** Install Bluetooth beacons on each floor to enable automatic real-time positioning
2. **Add Elevator Support:** Extend the graph model to include elevator nodes for accessibility routing
3. **Offline Mode:** Implement service workers and local caching for offline navigation
4. **Expand to Other Buildings:** Replicate the system across all MUST campus buildings
5. **Mobile App:** Develop native Android/iOS apps for better beacon integration
6. **AR Navigation:** Integrate augmented reality overlays for visual wayfinding
7. **Analytics Dashboard:** Track popular routes and peak navigation times for facility planning

---

## 8. References

1. Zafari, F., et al. (2019). "A Survey of Indoor Localization Systems and Technologies." *IEEE Communications Surveys & Tutorials*, 21(3), 2568-2599.
2. Davidson, P., & Piché, R. (2017). "A Survey of Selected Indoor Positioning Methods for Smartphones." *IEEE Communications Surveys & Tutorials*, 19(2), 1347-1370.
3. React Documentation. https://react.dev
4. PostgreSQL Documentation. https://www.postgresql.org/docs/
5. shadcn/ui Documentation. https://ui.shadcn.com
6. Express.js Documentation. https://expressjs.com

---

*CITT Indoor Navigator — Project Report*
*Mbeya University of Science and Technology (MUST)*
*Developed by JEDA NETWORKS*
