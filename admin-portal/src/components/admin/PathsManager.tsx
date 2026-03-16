import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Route, ArrowRight } from "lucide-react";
import { toast } from "sonner";

interface Path {
  id: number;
  from_room_id: number;
  to_room_id: number;
  distance: number;
  estimated_time: number;
  path_data: any;
  from_room_name: string;
  from_room_number: string;
  to_room_name: string;
  to_room_number: string;
}

interface Room {
  id: number;
  name: string;
  room_number: string;
  floor_id: number;
}

export default function PathsManager() {
  const [paths, setPaths] = useState<Path[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Path | null>(null);
  const [formData, setFormData] = useState({
    from_room_id: "",
    to_room_id: "",
    distance: "",
    estimated_time: "",
    path_data: "",
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pathsRes, roomsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/paths`),
        fetch(`${apiUrl}/admin/rooms`),
      ]);
      const pathsData = await pathsRes.json();
      const roomsData = await roomsRes.json();
      setPaths(pathsData);
      setRooms(roomsData);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editing 
        ? `${apiUrl}/admin/paths/${editing.id}`
        : `${apiUrl}/admin/paths`;
      
      const method = editing ? "PUT" : "POST";
      
      const payload = {
        ...formData,
        path_data: formData.path_data ? JSON.parse(formData.path_data) : null,
      };
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success(editing ? "Path updated" : "Path created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save path");
      }
    } catch (error) {
      toast.error("Error saving path");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this navigation path?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/paths/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Path deleted");
        fetchData();
      } else {
        toast.error("Failed to delete path");
      }
    } catch (error) {
      toast.error("Error deleting path");
    }
  };

  const handleEdit = (path: Path) => {
    setEditing(path);
    setFormData({
      from_room_id: path.from_room_id.toString(),
      to_room_id: path.to_room_id.toString(),
      distance: path.distance?.toString() || "",
      estimated_time: path.estimated_time?.toString() || "",
      path_data: path.path_data ? JSON.stringify(path.path_data, null, 2) : "",
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      from_room_id: "",
      to_room_id: "",
      distance: "",
      estimated_time: "",
      path_data: "",
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading navigation paths...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Navigation Paths Management</h2>
        <p className="text-muted-foreground">Manage navigation routes between rooms</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Path" : "Add New Path"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="from_room">From Room *</Label>
                <Select
                  value={formData.from_room_id}
                  onValueChange={(value) => setFormData({ ...formData, from_room_id: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select starting room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id.toString()}>
                        {room.room_number} - {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="to_room">To Room *</Label>
                <Select
                  value={formData.to_room_id}
                  onValueChange={(value) => setFormData({ ...formData, to_room_id: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id.toString()}>
                        {room.room_number} - {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="distance">Distance (meters)</Label>
                <Input
                  id="distance"
                  type="number"
                  step="0.01"
                  value={formData.distance}
                  onChange={(e) => setFormData({ ...formData, distance: e.target.value })}
                  placeholder="e.g., 25.5"
                />
              </div>
              <div>
                <Label htmlFor="estimated_time">Estimated Time (seconds)</Label>
                <Input
                  id="estimated_time"
                  type="number"
                  value={formData.estimated_time}
                  onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                  placeholder="e.g., 30"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="path_data">Path Data (JSON)</Label>
              <Textarea
                id="path_data"
                value={formData.path_data}
                onChange={(e) => setFormData({ ...formData, path_data: e.target.value })}
                placeholder='Optional: {"waypoints": [{"x": 50, "y": 50}]}'
                rows={4}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Optional JSON data for waypoints and path details
              </p>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Path
              </Button>
              {editing && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {paths.map((path) => (
          <Card key={path.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route className="w-5 h-5 text-pink-500" />
                <span className="text-sm">Navigation Path</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{path.from_room_number}</span>
                  <span className="text-muted-foreground">{path.from_room_name}</span>
                </div>
                <div className="flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">{path.to_room_number}</span>
                  <span className="text-muted-foreground">{path.to_room_name}</span>
                </div>
                {(path.distance || path.estimated_time) && (
                  <div className="flex gap-4 text-xs text-muted-foreground pt-2 border-t">
                    {path.distance && <span>Distance: {path.distance}m</span>}
                    {path.estimated_time && <span>Time: {path.estimated_time}s</span>}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(path)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(path.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
