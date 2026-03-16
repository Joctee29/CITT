import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Building {
  id: number;
  name: string;
  code: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
}

export default function BuildingsManager() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Building | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    address: "",
    latitude: "",
    longitude: "",
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    try {
      const response = await fetch(`${apiUrl}/admin/buildings`);
      const data = await response.json();
      setBuildings(data);
    } catch (error) {
      toast.error("Failed to fetch buildings");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editing 
        ? `${apiUrl}/admin/buildings/${editing.id}`
        : `${apiUrl}/admin/buildings`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "Building updated" : "Building created");
        resetForm();
        fetchBuildings();
      } else {
        toast.error("Failed to save building");
      }
    } catch (error) {
      toast.error("Error saving building");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this building?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/buildings/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Building deleted");
        fetchBuildings();
      } else {
        toast.error("Failed to delete building");
      }
    } catch (error) {
      toast.error("Error deleting building");
    }
  };

  const handleEdit = (building: Building) => {
    setEditing(building);
    setFormData({
      name: building.name,
      code: building.code,
      description: building.description || "",
      address: building.address || "",
      latitude: building.latitude?.toString() || "",
      longitude: building.longitude?.toString() || "",
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      name: "",
      code: "",
      description: "",
      address: "",
      latitude: "",
      longitude: "",
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading buildings...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Buildings Management</h2>
        <p className="text-muted-foreground">Manage buildings in your navigation system</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Building" : "Add New Building"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Building Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="code">Building Code *</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="latitude">Latitude</Label>
                <Input
                  id="latitude"
                  type="number"
                  step="any"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="longitude">Longitude</Label>
                <Input
                  id="longitude"
                  type="number"
                  step="any"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Building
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
        {buildings.map((building) => (
          <Card key={building.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{building.name}</span>
                <span className="text-sm font-normal text-muted-foreground">{building.code}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{building.description}</p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(building)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(building.id)}>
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
