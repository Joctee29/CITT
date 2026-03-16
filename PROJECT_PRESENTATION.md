# CITT Indoor Navigator — Presentation Guide

---

## Slide 1: Title

**CITT INDOOR NAVIGATOR**
*A Web-Based Indoor Navigation System for MUST CITT Building*

- Mbeya University of Science and Technology
- Centre for Innovation and Technology Transfer (CITT)
- Developed by: JEDA NETWORKS

---

## Slide 2: Problem Statement

### The Challenge

- **No indoor navigation system** exists for the CITT building
- Visitors, new students, and staff **struggle to find rooms** across 4 floors
- GPS **does not work indoors**
- Commercial solutions are **too expensive** for African universities
- Existing systems require **expensive floor plans and hardware**

> *"How do you navigate a 4-floor building with no signage system?"*

---

## Slide 3: Our Solution

### CITT Indoor Navigator

A **free, self-hosted, web-based** indoor navigation system that:

✅ Provides **step-by-step walking directions** between any two rooms
✅ Handles **multi-floor navigation** via named staircases
✅ Works on **any device** with a web browser (phone, tablet, laptop)
✅ Managed by **non-technical staff** through an Admin Portal
✅ Requires **no expensive hardware** to start

---

## Slide 4: System Architecture

```
┌─────────────┐     ┌─────────────┐
│ Main Portal │     │Admin Portal │
│ (Students/  │     │(Facility    │
│  Visitors)  │     │ Managers)   │
└──────┬──────┘     └──────┬──────┘
       │     REST API      │
       └────────┬──────────┘
                ▼
       ┌────────────────┐
       │  Express.js    │
       │  API Server    │
       └───────┬────────┘
               ▼
       ┌────────────────┐
       │  PostgreSQL    │
       │  Database      │
       └────────────────┘
```

- **Main Portal:** React app for end-user navigation
- **Admin Portal:** React app for building management
- **API Server:** Express.js serving data from PostgreSQL

---

## Slide 5: How It Works

### Step-by-Step Navigation Flow

| Step | User Action | System Response |
|------|------------|-----------------|
| 1 | Opens the app | Shows room categories |
| 2 | Selects destination (e.g., COMPUTER LAB) | Shows starting location options |
| 3 | Selects current location (e.g., AI ROOM) | Computes shortest path |
| 4 | Follows directions | Shows step-by-step instructions |

---

## Slide 6: Live Demo — AI ROOM to COMPUTER LAB

### Route: Second Floor → Basement (3 floor changes)

| Step | Instruction | Floor |
|------|------------|-------|
| 1 | You are at **AI ROOM** | Second Floor |
| 2 | Go to **UP STAIRS** | Second Floor |
| 3 | Take UP STAIRS downstairs to **First Floor** | First Floor |
| 4 | Go to **MIDDLE STAIRS** | First Floor |
| 5 | Take MIDDLE STAIRS downstairs to **Ground Floor** | Ground Floor |
| 6 | Go to **DOWN STAIRS** | Ground Floor |
| 7 | Take DOWN STAIRS downstairs to **Basement** | Basement |
| 8 | Go to **COMPUTER LAB** | Basement |

✅ **8 clear steps** — no redundant instructions

---

## Slide 7: Key Innovation — Virtual Node Graph

### The Problem with Traditional Approaches

Traditional systems require **two database entries** for every staircase:
- "UP STAIRS goes from Floor 2 → Floor 1"
- "UP STAIRS goes from Floor 1 → Floor 2" ← duplicate!

### Our Solution: Virtual Nodes

```
Database:  UP STAIRS (Floor 2 → Floor 1)  ← ONE entry

System automatically creates:
  ┌─────────────────────┐
  │ UP STAIRS (Floor 2) │  ← Real node
  │        ↕             │  ← Auto-generated edge
  │ UP STAIRS (Floor 1) │  ← Virtual node
  └─────────────────────┘
```

**Benefits:**
- No duplicate data entry
- No inconsistency errors
- Bidirectional navigation from a single record

---

## Slide 8: Key Innovation — Path Collapsing

### Before (Redundant Steps)
```
❌ Step 3: Go to UP STAIRS (Floor 2)
❌ Step 4: Go to UP STAIRS (Floor 1)  ← Confusing!
❌ Step 5: Take stairs to Floor 1      ← Redundant!
```

### After (Clean Steps)
```
✅ Step 2: Go to UP STAIRS
✅ Step 3: Take UP STAIRS downstairs to First Floor
```

The system **collapses** redundant arrival nodes by detecting when consecutive nodes share the same staircase label across different floors.

---

## Slide 9: Key Features

### Navigation
- 🗺️ Multi-floor pathfinding (Basement to Second Floor)
- 📍 Step-by-step directions with progress bar
- 🔄 Auto-rerouting on wrong turns
- 🚶 Auto-walk simulation mode

### Administration
- 🏢 Full CRUD for buildings, floors, rooms, staircases
- 🔧 No developer needed for updates
- ⚠️ Duplicate staircase detection

### Technical
- 📱 Mobile-first responsive design
- ⚡ Fast BFS pathfinding (< 10ms)
- 🔌 Hybrid positioning ready (beacons + WiFi)

---

## Slide 10: Technology Stack

| Component | Technology |
|-----------|-----------|
| Frontend | React 18 + TypeScript |
| UI Library | shadcn/ui |
| Styling | Tailwind CSS |
| Animations | Framer Motion |
| Build Tool | Vite |
| Backend | Express.js |
| Database | PostgreSQL |
| Data Fetching | TanStack React Query |
| Icons | Lucide React |
| Version Control | Git + GitHub |

---

## Slide 11: Admin Portal

### What Can Admins Do?

| Entity | Operations |
|--------|-----------|
| Buildings | Create, Read, Update, Delete |
| Floors | Create, Read, Update, Delete |
| Rooms | Create, Read, Update, Delete |
| Staircases | Create, Read, Update, Delete + Duplicate Detection |
| Entrances | Create, Read, Update, Delete |
| Beacons | Create, Read, Update, Delete |
| WiFi APs | Create, Read, Update, Delete |
| Nav Paths | Create, Read, Update, Delete |

> When a new room is built, the facility manager adds it through the admin portal — **no code changes needed**.

---

## Slide 12: Future Roadmap

| Phase | Feature | Impact |
|-------|---------|--------|
| Phase 1 | BLE Beacon Deployment | Real-time automatic positioning |
| Phase 2 | Elevator Support | Wheelchair-accessible routing |
| Phase 3 | Offline Mode | Works without internet |
| Phase 4 | Campus-Wide Expansion | All MUST buildings |
| Phase 5 | Native Mobile App | Better beacon integration |
| Phase 6 | AR Navigation | Visual augmented reality wayfinding |

---

## Slide 13: What Makes Us Different

| Feature | Google Maps | Commercial IPS | **CITT Navigator** |
|---------|------------|----------------|---------------------|
| Cost | Free but limited | $$$$ | **Free** |
| Floor Plans Required | Yes | Yes | **No** |
| Hardware Required | No | Yes | **Optional** |
| Self-Hosted | No | No | **Yes** |
| African University Focus | No | No | **Yes** |
| Admin Portal | No | Limited | **Full CRUD** |
| Open Source | No | No | **Yes** |

---

## Slide 14: Conclusion

### What We Built
A **complete indoor navigation system** for the CITT building that:

1. ✅ Provides accurate multi-floor navigation
2. ✅ Requires no expensive hardware or floor plans
3. ✅ Is managed by non-technical staff
4. ✅ Is ready for future beacon integration
5. ✅ Is free and self-hosted

### Impact
- Saves time for **students and visitors**
- Reduces interruptions for **staff giving directions**
- Improves **building accessibility awareness**
- Serves as a **model for other African universities**

---

## Slide 15: Thank You & Demo

**CITT Indoor Navigator**

🔗 GitHub: https://github.com/Joctee29/CITT.git

📱 Main Portal: http://localhost:5173
🔧 Admin Portal: http://localhost:5174
🔌 API Server: http://localhost:3000

> *Questions? Let's see a live demo!*

---

*CITT Indoor Navigator — Mbeya University of Science and Technology (MUST)*
*Developed by JEDA NETWORKS*
