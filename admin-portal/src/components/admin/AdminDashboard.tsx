import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Layers, DoorOpen, Bluetooth, Wifi, Route, Footprints, BookOpen, ArrowRight, DoorClosed } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Stats {
  buildings: number;
  floors: number;
  rooms: number;
  beacons: number;
  wifi: number;
  paths: number;
  staircases: number;
  entrances: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    buildings: 0,
    floors: 0,
    rooms: 0,
    beacons: 0,
    wifi: 0,
    paths: 0,
    staircases: 0,
    entrances: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setError(null);
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
      
      // Fetch all stats, but handle staircases and entrances separately since they might not exist
      const results = await Promise.allSettled([
        fetch(`${apiUrl}/admin/buildings/count`).then(r => {
          if (!r.ok) throw new Error(`Buildings count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/floors/count`).then(r => {
          if (!r.ok) throw new Error(`Floors count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/rooms/count`).then(r => {
          if (!r.ok) throw new Error(`Rooms count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/beacons/count`).then(r => {
          if (!r.ok) throw new Error(`Beacons count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/wifi/count`).then(r => {
          if (!r.ok) throw new Error(`WiFi count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/paths/count`).then(r => {
          if (!r.ok) throw new Error(`Paths count failed: ${r.status}`);
          return r.json();
        }),
        fetch(`${apiUrl}/admin/staircases/count`).then(r => {
          if (!r.ok) return { count: 0 }; // Staircases table might not exist yet
          return r.json();
        }),
        fetch(`${apiUrl}/admin/entrances/count`).then(r => {
          if (!r.ok) return { count: 0 }; // Entrances table might not exist yet
          return r.json();
        }),
      ]);

      // Check if critical endpoints failed
      const criticalFailed = results.slice(0, 6).some(r => r.status === 'rejected');
      if (criticalFailed) {
        throw new Error("Failed to connect to server. Make sure the backend is running on http://localhost:3000");
      }

      setStats({
        buildings: results[0].status === 'fulfilled' ? results[0].value.count || 0 : 0,
        floors: results[1].status === 'fulfilled' ? results[1].value.count || 0 : 0,
        rooms: results[2].status === 'fulfilled' ? results[2].value.count || 0 : 0,
        beacons: results[3].status === 'fulfilled' ? results[3].value.count || 0 : 0,
        wifi: results[4].status === 'fulfilled' ? results[4].value.count || 0 : 0,
        paths: results[5].status === 'fulfilled' ? results[5].value.count || 0 : 0,
        staircases: results[6].status === 'fulfilled' ? results[6].value.count || 0 : 0,
        entrances: results[7].status === 'fulfilled' ? results[7].value.count || 0 : 0,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      setError(error instanceof Error ? error.message : "Failed to connect to server. Make sure the backend is running on http://localhost:3000");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: "Buildings", value: stats.buildings, icon: Building2, color: "text-blue-500" },
    { title: "Floors", value: stats.floors, icon: Layers, color: "text-green-500" },
    { title: "Rooms", value: stats.rooms, icon: DoorOpen, color: "text-purple-500" },
    { title: "Entrances", value: stats.entrances, icon: DoorClosed, color: "text-indigo-500" },
    { title: "Staircases", value: stats.staircases, icon: Footprints, color: "text-yellow-500" },
    { title: "Nav Paths", value: stats.paths, icon: Route, color: "text-pink-500" },
  ];

  if (loading) {
    return <div className="text-center py-12">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="text-muted-foreground">Overview of your indoor navigation system</p>
        </div>
        <Alert variant="destructive">
          <AlertTitle>Connection Error</AlertTitle>
          <AlertDescription>
            <p className="mb-2">{error}</p>
            <p className="text-sm">Please ensure:</p>
            <ul className="list-disc list-inside text-sm mt-2 space-y-1">
              <li>The backend server is running (npm start in root directory)</li>
              <li>PostgreSQL database is running</li>
              <li>Database tables are created (check SETUP_DATABASE.md)</li>
            </ul>
            <button 
              onClick={fetchStats}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              Retry Connection
            </button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-muted-foreground">Overview of your indoor navigation system</p>
      </div>

      {/* Quick Start Workflow Guide */}
      <Alert className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
        <BookOpen className="h-5 w-5" />
        <AlertTitle className="text-lg font-semibold">Quick Start Guide</AlertTitle>
        <AlertDescription>
          <div className="mt-3 space-y-2">
            <p className="font-medium mb-3">Follow these steps in order:</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs font-bold">1</span>
                <div>
                  <strong>Create Building</strong>
                  <p className="text-muted-foreground">Click "Buildings" tab → Fill name and code → Add Building</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 ml-2 text-muted-foreground" />
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold">2</span>
                <div>
                  <strong>Add Floors</strong>
                  <p className="text-muted-foreground">Click "Floors" tab → Select building → Add each floor (0, 1, 2...)</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 ml-2 text-muted-foreground" />
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center text-xs font-bold">3</span>
                <div>
                  <strong>Add Rooms, Stairs, and Entrances</strong>
                  <p className="text-muted-foreground">Click "Rooms" tab → Set coordinates (0-100) → Choose type (room/staircase/entrance)</p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">💡 Coordinates: X = Left(0) ↔ Right(100), Y = Top(0) ↕ Bottom(100)</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 ml-2 text-muted-foreground" />
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center text-xs font-bold">4</span>
                <div>
                  <strong>Add Beacons (Optional)</strong>
                  <p className="text-muted-foreground">Click "Beacons" tab → Set UUID, Major, Minor → Set coordinates</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 ml-2 text-muted-foreground" />
              <div className="flex items-start gap-2">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-500 text-white flex items-center justify-center text-xs font-bold">5</span>
                <div>
                  <strong>Create Navigation Paths</strong>
                  <p className="text-muted-foreground">Click "Paths" tab → Select From Room → Select To Room → Add Path</p>
                </div>
              </div>
            </div>

          </div>
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
