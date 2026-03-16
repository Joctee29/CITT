import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Footprints, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface Staircase {
  id: number;
  floor_id: number;
  name: string;
  connects_to_floor_id: number;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
  is_accessible: boolean;
  floor_name: string;
  connects_to_floor_name: string;
  building_name: string;
}

interface Floor {
  id: number;
  name: string;
  building_id: number;
  floor_number: number;
}

export default function StaircasesManager() {
  const [staircases, setStaircases] = useState<Staircase[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Staircase | null>(null);
  const [formData, setFormData] = useState({
    floor_id: "",
    name: "",
    connects_to_floor_id: "",
    description: "",
    is_accessible: true,
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [staircasesRes, floorsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/staircases`),
        fetch(`${apiUrl}/admin/floors`),
      ]);
      const staircasesData = await staircasesRes.json();
      const floorsData = await floorsRes.json();
      
      // Handle error responses
      if (Array.isArray(staircasesData)) {
        setStaircases(staircasesData);
      } else {
        console.error("Staircases data is not an array:", staircasesData);
        setStaircases([]);
        if (staircasesData.error) {
          const errorMsg = staircasesData.error;
          toast.error(`Database Error: ${errorMsg}`, {
            description: "The staircases table may not exist. Run: npm run db:setup or psql -U postgres -d must_citt_nav -f database/add-staircases-if-missing.sql",
            duration: 10000,
          });
        }
      }
      
      if (Array.isArray(floorsData)) {
        setFloors(floorsData);
      } else {
        console.error("Floors data is not an array:", floorsData);
        setFloors([]);
        if (floorsData.error) {
          toast.error(`Failed to fetch floors: ${floorsData.error}`);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to fetch data");
      setStaircases([]);
      setFloors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editing 
        ? `${apiUrl}/admin/staircases/${editing.id}`
        : `${apiUrl}/admin/staircases`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "Staircase updated" : "Staircase created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save staircase");
      }
    } catch (error) {
      toast.error("Error saving staircase");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this staircase?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/staircases/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Staircase deleted");
        fetchData();
      } else {
        toast.error("Failed to delete staircase");
      }
    } catch (error) {
      toast.error("Error deleting staircase");
    }
  };

  const handleRemoveDuplicates = async () => {
    if (!confirm("This will remove duplicate staircases (keeping only upward connections). Bidirectional navigation will be created automatically. Continue?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/staircases/remove-duplicates`, {
        method: "POST",
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.message || "Duplicates removed successfully");
        fetchData();
      } else {
        toast.error("Failed to remove duplicates");
      }
    } catch (error) {
      toast.error("Error removing duplicates");
    }
  };

  const handleEdit = (staircase: Staircase) => {
    setEditing(staircase);
    setFormData({
      floor_id: staircase.floor_id.toString(),
      name: staircase.name,
      connects_to_floor_id: staircase.connects_to_floor_id.toString(),
      description: staircase.description || "",
      is_accessible: staircase.is_accessible,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      floor_id: "",
      name: "",
      connects_to_floor_id: "",
      description: "",
      is_accessible: true,
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading staircases...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Staircases Management</h2>
          <p className="text-muted-foreground">Manage staircases and their locations</p>
        </div>
        <Button 
          variant="destructive" 
          onClick={handleRemoveDuplicates}
          className="flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4" />
          Remove Duplicates
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit Staircase" : "Add New Staircase"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="floor">Floor (Staircase Location) *</Label>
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
                <Label htmlFor="name">Staircase Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="e.g., Main Staircase, East Stairs"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="connects_to">Connects To Floor *</Label>
              <Select
                value={formData.connects_to_floor_id}
                onValueChange={(value) => setFormData({ ...formData, connects_to_floor_id: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select destination floor" />
                </SelectTrigger>
                <SelectContent>
                  {floors
                    .filter((floor) => floor.id.toString() !== formData.floor_id)
                    .map((floor) => (
                      <SelectItem key={floor.id} value={floor.id.toString()}>
                        {floor.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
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
              <Label htmlFor="is_accessible">Staircase is accessible</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} Staircase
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
        {staircases.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center">
              <Footprints className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No staircases found. Add your first staircase above.</p>
            </CardContent>
          </Card>
        ) : (
          staircases.map((staircase) => (
            <Card key={staircase.id}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Footprints className="w-5 h-5 text-primary" />
                  <span className="truncate">{staircase.name}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-muted-foreground">
                    {staircase.building_name}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">{staircase.floor_name}</span>
                    <span className="mx-2">→</span>
                    <span className="font-medium">{staircase.connects_to_floor_name}</span>
                  </p>
                  {staircase.description && (
                    <p className="text-xs text-muted-foreground">{staircase.description}</p>
                  )}
                  {!staircase.is_accessible && (
                    <p className="text-xs text-destructive">Not accessible</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(staircase)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(staircase.id)}>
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
