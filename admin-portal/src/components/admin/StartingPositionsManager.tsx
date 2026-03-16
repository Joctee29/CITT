import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, MapPin, DoorOpen } from "lucide-react";
import { toast } from "sonner";

interface Room {
  id: number;
  floor_id: number;
  room_number: string;
  name: string;
  type: string;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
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

export default function StartingPositionsManager() {
  const [startingPositions, setStartingPositions] = useState<Room[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Room | null>(null);
  const [formData, setFormData] = useState({
    floor_id: "",
    room_number: "",
    name: "",
    type: "entrance",
    description: "",
    x_coordinate: "",
    y_coordinate: "",
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  const startingPositionTypes = [
    { value: "entrance", label: "Main Entrance" },
    { value: "reception", label: "Reception" },
    { value: "lobby", label: "Lobby" },
    { value: "gate", label: "Gate" },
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
      
      // Filter only starting position types
      const startingTypes = ["entrance", "reception", "lobby", "gate"];
      const filtered = Array.isArray(roomsData) 
        ? roomsData.filter((room: Room) => startingTypes.includes(room.type))
        : [];
      
      setStartingPositions(filtered);
      setFloors(Array.isArray(floorsData) ? floorsData : []);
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
        body: JSON.stringify({
          ...formData,
          is_accessible: true, // Starting positions should always be accessible
        }),
      });

      if (response.ok) {
        toast.success(editing ? "Starting position updated" : "Starting position created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save starting position");
      }
    } catch (error) {
      toast.error("Error saving starting position");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this starting position?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/rooms/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Starting position deleted");
        fetchData();
      } else {
        toast.error("Failed to delete starting position");
      }
    } catch (error) {
      toast.error("Error deleting starting position");
    }
  };

  const handleEdit = (position: Room) => {
    setEditing(position);
    setFormData({
      floor_id: position.floor_id.toString(),
      room_number: position.room_number,
      name: position.name,
      type: position.type,
      description: position.description || "",
      x_coordinate: position.x_coordinate?.toString() || "",
      y_coordinate: position.y_coordinate?.toString() || "",
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      floor_id: "",
      room_number: "",
      name: "",
      type: "entrance",
      description: "",
      x_coordinate: "",
      y_coordinate: "",
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading starting positions...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Starting Positions Management</h2>
        <p className="text-muted-foreground">Manage entrances, reception, and other starting points</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Starting Position" : "Add New Starting Position"}</CardTitle>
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
                    {startingPositionTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
            