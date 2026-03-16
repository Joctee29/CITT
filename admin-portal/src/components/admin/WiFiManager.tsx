import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Wifi } from "lucide-react";
import { toast } from "sonner";

interface WiFiAP {
  id: number;
  mac_address: string;
  ssid: string;
  floor_id: number;
  x_coordinate: number;
  y_coordinate: number;
  signal_strength: number;
  is_active: boolean;
  floor_name: string;
  building_name: string;
}

interface Floor {
  id: number;
  name: string;
}

export default function WiFiManager() {
  const [wifiAPs, setWifiAPs] = useState<WiFiAP[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<WiFiAP | null>(null);
  const [formData, setFormData] = useState({
    mac_address: "",
    ssid: "",
    floor_id: "",
    x_coordinate: "",
    y_coordinate: "",
    signal_strength: "",
    is_active: true,
  });

  const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [wifiRes, floorsRes] = await Promise.all([
        fetch(`${apiUrl}/admin/wifi`),
        fetch(`${apiUrl}/admin/floors`),
      ]);
      const wifiData = await wifiRes.json();
      const floorsData = await floorsRes.json();
      setWifiAPs(wifiData);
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
        ? `${apiUrl}/admin/wifi/${editing.id}`
        : `${apiUrl}/admin/wifi`;
      
      const method = editing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success(editing ? "WiFi AP updated" : "WiFi AP created");
        resetForm();
        fetchData();
      } else {
        toast.error("Failed to save WiFi AP");
      }
    } catch (error) {
      toast.error("Error saving WiFi AP");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this WiFi access point?")) return;

    try {
      const response = await fetch(`${apiUrl}/admin/wifi/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("WiFi AP deleted");
        fetchData();
      } else {
        toast.error("Failed to delete WiFi AP");
      }
    } catch (error) {
      toast.error("Error deleting WiFi AP");
    }
  };

  const handleEdit = (wifi: WiFiAP) => {
    setEditing(wifi);
    setFormData({
      mac_address: wifi.mac_address,
      ssid: wifi.ssid || "",
      floor_id: wifi.floor_id.toString(),
      x_coordinate: wifi.x_coordinate?.toString() || "",
      y_coordinate: wifi.y_coordinate?.toString() || "",
      signal_strength: wifi.signal_strength?.toString() || "",
      is_active: wifi.is_active,
    });
  };

  const resetForm = () => {
    setEditing(null);
    setFormData({
      mac_address: "",
      ssid: "",
      floor_id: "",
      x_coordinate: "",
      y_coordinate: "",
      signal_strength: "",
      is_active: true,
    });
  };

  if (loading) {
    return <div className="text-center py-12">Loading WiFi access points...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">WiFi Access Points Management</h2>
        <p className="text-muted-foreground">Manage WiFi APs for indoor positioning</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit WiFi AP" : "Add New WiFi AP"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="mac_address">MAC Address *</Label>
                <Input
                  id="mac_address"
                  value={formData.mac_address}
                  onChange={(e) => setFormData({ ...formData, mac_address: e.target.value })}
                  required
                  placeholder="e.g., 00:11:22:33:44:55"
                />
              </div>
              <div>
                <Label htmlFor="ssid">SSID</Label>
                <Input
                  id="ssid"
                  value={formData.ssid}
                  onChange={(e) => setFormData({ ...formData, ssid: e.target.value })}
                  placeholder="WiFi network name"
                />
              </div>
            </div>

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
                <Label htmlFor="signal_strength">Signal Strength (dBm)</Label>
                <Input
                  id="signal_strength"
                  type="number"
                  value={formData.signal_strength}
                  onChange={(e) => setFormData({ ...formData, signal_strength: e.target.value })}
                  placeholder="e.g., -50"
                />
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

            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">WiFi AP is active</Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit">
                <Plus className="w-4 h-4 mr-2" />
                {editing ? "Update" : "Add"} WiFi AP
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
        {wifiAPs.map((wifi) => (
          <Card key={wifi.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-orange-500" />
                <span className="truncate">{wifi.ssid || "WiFi AP"}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-xs text-muted-foreground font-mono">
                  {wifi.mac_address}
                </p>
                <p className="text-sm text-muted-foreground">
                  {wifi.building_name} - {wifi.floor_name}
                </p>
                {wifi.signal_strength && (
                  <p className="text-xs">Signal: {wifi.signal_strength} dBm</p>
                )}
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${wifi.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {wifi.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(wifi)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(wifi.id)}>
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
