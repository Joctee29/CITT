import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Wifi, Bluetooth, DoorOpen, Upload, ZoomIn, ZoomOut } from "lucide-react";

interface MapItem {
  id: number;
  type: "room" | "beacon" | "wifi";
  name: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
}

interface FloorMapEditorProps {
  floorId: number;
  floorName: string;
  items: MapItem[];
  onUpdatePosition: (id: number, type: string, x: number, y: number) => void;
}

export default function FloorMapEditor({ 
  floorId, 
  floorName, 
  items, 
  onUpdatePosition 
}: FloorMapEditorProps) {
  const [selectedItem, setSelectedItem] = useState<MapItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [zoom, setZoom] = useState(1);
  const mapRef = useRef<HTMLDivElement>(null);

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current || isDragging) return;

    const rect = mapRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    if (selectedItem) {
      onUpdatePosition(selectedItem.id, selectedItem.type, x, y);
    }
  };

  const handleItemDragStart = (item: MapItem) => {
    setSelectedItem(item);
    setIsDragging(true);
  };

  const handleItemDragEnd = () => {
    setIsDragging(false);
  };

  const getItemIcon = (type: string) => {
    switch (type) {
      case "room": return <DoorOpen className="w-4 h-4" />;
      case "beacon": return <Bluetooth className="w-4 h-4" />;
      case "wifi": return <Wifi className="w-4 h-4" />;
      default: return <MapPin className="w-4 h-4" />;
    }
  };

  const getItemColor = (type: string) => {
    switch (type) {
      case "room": return "bg-blue-500";
      case "beacon": return "bg-purple-500";
      case "wifi": return "bg-orange-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Floor Map Editor - {floorName}</CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.min(z + 0.2, 2))}>
              <ZoomIn className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))}>
              <ZoomOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
