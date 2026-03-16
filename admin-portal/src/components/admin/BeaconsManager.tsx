import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Bluetooth } from "lucide-react";
import { toast } from "sonner";

interface Beacon {
  id: number;
  uuid: string;
  major: number;
  minor: number;
  floor_id: number;
  x_coordinate: number;
  y_coordinate: number;
  description: string;
  is_active: boolean;
  floor_name: string;
  building_name: string;
}

interface Floor {
  id: number;
  name: string;
  building_id: number;
}

export default function BeaconsManager() {
  const [beacons, setBeacons] = useState<Beacon[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Beacon | null>(null);
  const [formData, setFormData] = useState({
    uuid: "",
    major: "",
    minor: "",
    floor_id: "",
    x_coordinate: "",
    y_coordinate: "",
    description: "",
    is_active: true,
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [beaconsRes, floorsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/beacons`),
        fetch(`${apiUrl}/admin/floors`),
      ]);
      const beaconsData = await beaconsRes.json();
      const floorsData = await floorsRes.json();
      setBeacons(beaconsData);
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
        ? `${apiUrl}/admin/beacons/${editing.id}`
        : `${apiUrl}/admin/beacons`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "Beacon updated" : "Beacon created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save beacon");
      }
    } catch (error) {
      toast.error("Error saving beacon");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this beacon?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/beacons/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Beacon deleted");
        fetchData();
      } else {
        toast.error("Failed to delete beacon");
      }
    } catch (error) {
      toast.error("Error deleting beacon");
    }
  };

  const handleEdit = (beacon: Beacon) => {
    setEditing(beacon);
    setFormData({
      uuid: beacon.uuid,
      major: beacon.major.toString(),
      minor: beacon.minor.toString(),
      floor_id: beacon.floor_id.toString(),
      x_coordinate: beacon.x_coordinate?.toString() || "",
      y_coordinate: beacon.y_coordinate?.toString() || "",
      description: beacon.description || "",
      is_active: beacon.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      uuid: "",
      major: "",
      minor: "",
      floor_id: "",
      x_coordinate: "",
      y_coordinate: "",
      description: "",
      is_active: true,
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading beacons...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Beacons Management</h2>
        <p className="text-muted-foreground">Manage Bluetooth beacons for indoor positioning</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Beacon" : "Add New Beacon"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="uuid">UUID *</Label>
              <Input
                id="uuid"
                value={formData.uuid}
                onChange={(e) => setFormData({ ...formData, uuid: e.target.value })}
                required
                placeholder="e.g., FDA50693-A4E2-4FB1-AFCF-C6EB07647825"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="major">Major *</Label>
                <Input
                  id="major"
                  type="number"
                  min="0"
                  max="65535"
                  value={formData.major}
                  onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="minor">Minor *</Label>
                <Input
                  id="minor"
                  type="number"
                  min="0"
                  max="65535"
                  value={formData.minor}
                  onChange={(e) => setFormData({ ...formData, minor: e.target.value })}
                  required
                />
              </div>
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="x_coordinate">X Coordinate (0-100)</Label>
                <Input
                  id="x_coordinate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.x_coordinate}
                  onChange={(e) => setFormData({ ...formData, x_coordinate: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="y_coordinate">Y Coordinate (0-100)</Label>
                <Input
                  id="y_coordinate"
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={formData.y_coordinate}
                  onChange={(e) => setFormData({ ...formData, y_coordinate: e.target.value })}
                />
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
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Beacon is active</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Beacon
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
        {beacons.map((beacon) => (
          <Card key={beacon.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bluetooth className="w-5 h-5 text-cyan-500" />
                <span>Beacon {beacon.major}-{beacon.minor}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-xs text-muted-foreground font-mono truncate">
                  {beacon.uuid}
                </p>
                <p className="text-sm text-muted-foreground">
                  {beacon.building_name} - {beacon.floor_name}
                </p>
                {beacon.description && (
                  <p className="text-sm">{beacon.description}</p>
                )}
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${beacon.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {beacon.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(beacon)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(beacon.id)}>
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
