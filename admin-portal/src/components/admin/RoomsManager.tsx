import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Room {
  id: number;
  floor_id: number;
  room_number: string;
  name: string;
  type: string;
  description: string;
  is_accessible: boolean;
  floor_name: string;
  building_name: string;
}

interface Floor {
  id: number;
  name: string;
  building_id: number;
  floor_number: number;
}

export default function RoomsManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    floor_id: "",
    room_number: "",
    name: "",
    type: "",
    description: "",
    is_accessible: true,
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  const roomTypes = [
    "office", "classroom", "lab", "restroom", "conference", 
    "storage", "workshop", "reception", "seminar", "training",
    "staircase", "entrance", "hallway", "corridor"
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [roomsRes, floorsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/rooms`),
        fetch(`${apiUrl}/admin/floors`),
      ]);
      const roomsData = await roomsRes.json();
      const floorsData = await floorsRes.json();
      setRooms(roomsData);
      setFloors(floorsData);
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
        ? `${apiUrl}/admin/rooms/${editing.id}`
        : `${apiUrl}/admin/rooms`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "Room updated" : "Room created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save room");
      }
    } catch (error) {
      toast.error("Error saving room");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this room?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/rooms/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Room deleted");
        fetchData();
      } else {
        toast.error("Failed to delete room");
      }
    } catch (error) {
      toast.error("Error deleting room");
    }
  };

  const handleEdit = (room: Room) => {
    setEditing(room);
    setFormData({
      floor_id: room.floor_id.toString(),
      room_number: room.room_number,
      name: room.name,
      type: room.type || "",
      description: room.description || "",
      is_accessible: room.is_accessible,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      floor_id: "",
      room_number: "",
      name: "",
      type: "",
      description: "",
      is_accessible: true,
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading rooms...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Rooms Management</h2>
        <p className="text-muted-foreground">Manage rooms and their locations</p>
      </div>



      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Room" : "Add New Room"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="floor">Floor *</Label>
                <Select
                  value={formData.floor_id}
                  onValueChange={(value) => setFormData({ ...formData, floor_id: value })}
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
                <Label htmlFor="room_number">Room Number *</Label>
                <Input
                  id="room_number"
                  value={formData.room_number}
                  onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                  required
                  placeholder="e.g., 101, A-205"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Room Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Computer Lab A"
                />
              </div>
              <div>
                <Label htmlFor="type">Room Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {roomTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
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

            <div className="flex items-center space-x-2">
              <Switch
                id="is_accessible"
                checked={formData.is_accessible}
                onCheckedChange={(checked) => setFormData({ ...formData, is_accessible: checked })}
              />
              <Label htmlFor="is_accessible">Room is accessible</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Room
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
        {rooms.map((room) => (
          <Card key={room.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="truncate">{room.name}</span>
                <span className="text-sm font-normal text-muted-foreground">
                  {room.room_number}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-muted-foreground">
                  {room.building_name} - {room.floor_name}
                </p>
                {room.type && (
                  <p className="text-xs bg-secondary px-2 py-1 rounded inline-block">
                    {room.type}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(room)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(room.id)}>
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
