import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, DoorOpen, Star } from "lucide-react";
import { toast } from "sonner";

interface Entrance {
  id: number;
  name: string;
  type: string;
  floor_id: number;
  near_room_id: number | null;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
  is_main_entrance: boolean;
  is_accessible: boolean;
  floor_name: string;
  near_room_name: string | null;
  near_room_number: string | null;
  building_name: string;
}

interface Floor {
  id: number;
  name: string;
  building_id: number;
  floor_number: number;
}

interface Room {
  id: number;
  name: string;
  room_number: string;
  floor_id: number;
}

export default function EntrancesManager() {
  const [entrances, setEntrances] = useState<Entrance[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Entrance | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "main",
    floor_id: "",
    near_room_id: "none",
    description: "",
    is_main_entrance: false,
    is_accessible: true,
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.floor_id) {
      fetchRoomsForFloor(formData.floor_id);
    }
  }, [formData.floor_id]);

  const fetchData = async () => {
    try {
      const [entrancesRes, floorsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/entrances`),
        fetch(`${apiUrl}/admin/floors`),
      ]);
      const entrancesData = await entrancesRes.json();
      const floorsData = await floorsRes.json();
      
      if (Array.isArray(entrancesData)) {
        setEntrances(entrancesData);
      } else {
        console.error("Entrances data is not an array:", entrancesData);
        setEntrances([]);
      }
      
      if (Array.isArray(floorsData)) {
        setFloors(floorsData);
      } else {
        console.error("Floors data is not an array:", floorsData);
        setFloors([]);
      }
    } catch (error) {
      toast.error("Failed to fetch data");
      setEntrances([]);
      setFloors([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomsForFloor = async (floorId: string) => {
    try {
      const response = await fetch(`${apiUrl}/floors/${floorId}/rooms`);
      const data = await response.json();
      if (Array.isArray(data)) {
        setRooms(data);
      } else {
        setRooms([]);
      }
    } catch (error) {
      console.error("Failed to fetch rooms:", error);
      setRooms([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editing 
        ? `${apiUrl}/admin/entrances/${editing.id}`
        : `${apiUrl}/admin/entrances`;
      
      const method = editing ? "PUT" : "POST";
      
      // Convert "none" to empty string for near_room_id
      const submitData = {
        ...formData,
        near_room_id: formData.near_room_id === "none" ? "" : formData.near_room_id
      };
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      if (response.ok) {
        toast.success(editing ? "Entrance updated" : "Entrance created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save entrance");
      }
    } catch (error) {
      toast.error("Error saving entrance");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this entrance?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/entrances/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Entrance deleted");
        fetchData();
      } else {
        toast.error("Failed to delete entrance");
      }
    } catch (error) {
      toast.error("Error deleting entrance");
    }
  };

  const handleEdit = (entrance: Entrance) => {
    setEditing(entrance);
    setFormData({
      name: entrance.name,
      type: entrance.type,
      floor_id: entrance.floor_id.toString(),
      near_room_id: entrance.near_room_id?.toString() || "none",
      description: entrance.description || "",
      is_main_entrance: entrance.is_main_entrance,
      is_accessible: entrance.is_accessible,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      name: "",
      type: "main",
      floor_id: "",
      near_room_id: "none",
      description: "",
      is_main_entrance: false,
      is_accessible: true,
    });
    setRooms([]);
  };

  if (loading) {
    return <div className="text-center py-12">Loading entrances...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Entrances & Exits Management</h2>
        <p className="text-muted-foreground">Manage building entrances, exits, and starting positions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Entrance" : "Add New Entrance"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Entrance Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Main Entrance, Reception"
                />
              </div>
              <div>
                <Label htmlFor="type">Type *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="main">Main Entrance</SelectItem>
                    <SelectItem value="side">Side Entrance</SelectItem>
                    <SelectItem value="emergency">Emergency Exit</SelectItem>
                    <SelectItem value="reception">Reception</SelectItem>
                    <SelectItem value="service">Service Entrance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="floor">Floor *</Label>
                <Select
                  value={formData.floor_id}
                  onValueChange={(value) => setFormData({ ...formData, floor_id: value, near_room_id: "" })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select floor" />
                  </SelectTrigger>
                  <SelectContent>
                    {floors.map((floor) => (
                      <SelectItem key={floor.id} value={floor.id.toString()}>
                        {floor.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="near_room">Near Room (Optional)</Label>
                <Select
                  value={formData.near_room_id || "none"}
                  onValueChange={(value) => setFormData({ ...formData, near_room_id: value === "none" ? "" : value })}
                  disabled={!formData.floor_id}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={formData.floor_id ? "Select room" : "Select floor first"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={room.id.toString()}>
                        {room.room_number} - {room.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description"
              />
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_main_entrance"
                  checked={formData.is_main_entrance}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_main_entrance: checked })}
                />
                <Label htmlFor="is_main_entrance">Mark as main entrance</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="is_accessible"
                  checked={formData.is_accessible}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_accessible: checked })}
                />
                <Label htmlFor="is_accessible">Entrance is accessible</Label>
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Entrance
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {entrances.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center">
              <DoorOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No entrances found. Add your first entrance above.</p>
            </CardContent>
          </Card>
        ) : (
          entrances.map((entrance) => (
            <Card key={entrance.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DoorOpen className="w-5 h-5 text-primary" />
                  <span className="truncate">{entrance.name}</span>
                  {entrance.is_main_entrance && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-muted-foreground">
                    {entrance.building_name} - {entrance.floor_name}
                  </p>
                  <p className="text-xs">
                    <span className="font-medium">Type:</span> {entrance.type}
                  </p>
                  {entrance.near_room_name && (
                    <p className="text-xs">
                      <span className="font-medium">Near:</span> {entrance.near_room_number} - {entrance.near_room_name}
                    </p>
                  )}
                  {entrance.description && (
                    <p className="text-xs text-muted-foreground">{entrance.description}</p>
                  )}
                  {!entrance.is_accessible && (
                    <p className="text-xs text-destructive">Not accessible</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(entrance)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(entrance.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
