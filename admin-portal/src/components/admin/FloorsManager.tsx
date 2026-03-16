import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Floor {
  id: number;
  building_id: number;
  floor_number: number;
  name: string;
  map_image_url: string;
  building_name: string;
}

interface Building {
  id: number;
  name: string;
  code: string;
}

export default function FloorsManager() {
  const [floors, setFloors] = useState<Floor[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Floor | null>(null);
  const [formData, setFormData] = useState({
    building_id: "",
    floor_number: "",
    name: "",
    map_image_url: "",
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [floorsRes, buildingsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/floors`),
        fetch(`${apiUrl}/admin/buildings`),
      ]);
      const floorsData = await floorsRes.json();
      const buildingsData = await buildingsRes.json();
      setFloors(floorsData);
      setBuildings(buildingsData);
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
        ? `${apiUrl}/admin/floors/${editing.id}`
        : `${apiUrl}/admin/floors`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "Floor updated" : "Floor created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save floor");
      }
    } catch (error) {
      toast.error("Error saving floor");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this floor?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/floors/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Floor deleted");
        fetchData();
      } else {
        toast.error("Failed to delete floor");
      }
    } catch (error) {
      toast.error("Error deleting floor");
    }
  };

  const handleEdit = (floor: Floor) => {
    setEditing(floor);
    setFormData({
      building_id: floor.building_id.toString(),
      floor_number: floor.floor_number.toString(),
      name: floor.name,
      map_image_url: floor.map_image_url || "",
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      building_id: "",
      floor_number: "",
      name: "",
      map_image_url: "",
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading floors...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Floors Management</h2>
        <p className="text-muted-foreground">Manage floors for each building</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Floor" : "Add New Floor"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="building">Building *</Label>
                <Select
                  value={formData.building_id}
                  onValueChange={(value) => setFormData({ ...formData, building_id: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select building" />
                  </SelectTrigger>
                  <SelectContent>
                    {buildings.map((building) => (
                      <SelectItem key={building.id} value={building.id.toString()}>
                        {building.name} ({building.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="floor_number">Floor Number *</Label>
                <Input
                  id="floor_number"
                  type="number"
                  value={formData.floor_number}
                  onChange={(e) => setFormData({ ...formData, floor_number: e.target.value })}
                  required
                  placeholder="e.g., 0 for Ground, 1 for First"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="name">Floor Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="e.g., Ground Floor, First Floor"
              />
            </div>

            <div>
              <Label htmlFor="map_image_url">Map Image URL</Label>
              <Input
                id="map_image_url"
                value={formData.map_image_url}
                onChange={(e) => setFormData({ ...formData, map_image_url: e.target.value })}
                placeholder="Optional: URL to floor map image"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Floor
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
        {floors.map((floor) => (
          <Card key={floor.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{floor.name}</span>
                <span className="text-sm font-normal text-muted-foreground">
                  Level {floor.floor_number}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{floor.building_name}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(floor)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(floor.id)}>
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
