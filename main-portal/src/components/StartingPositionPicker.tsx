import { useRooms } from "@/hooks/useRooms";
import { motion } from "framer-motion";
import {
  MapPin, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

interface StartingPositionPickerProps {
  onSelect: (roomId: string) => void;
  onBack: () => void;
  destinationName: string;
}

export default function StartingPositionPicker({ onSelect, onBack, destinationName }: StartingPositionPickerProps) {
  const { data: rooms } = useRooms();

  // Get common starting positions - show all accessible rooms
  const allAccessibleRooms = rooms?.filter(r => r.is_accessible) || [];
  
  // Group by floor for better organization
  const roomsByFloor = allAccessibleRooms.reduce((acc, room) => {
    const floorKey = `floor_${room.floor_id}`;
    if (!acc[floorKey]) {
      acc[floorKey] = [];
    }
    acc[floorKey].push(room);
    return acc;
  }, {} as Record<string, typeof allAccessibleRooms>);

  const renderRoomButton = (room: any, icon: React.ComponentType<{ className?: string }>, index: number) => {
    const Icon = icon;
    return (
      <motion.button
        key={room.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.04 }}
        onClick={() => onSelect(room.id.toString())}
        className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all text-left group"
      >
        <div className="w-9 h-9 rounded-md bg-secondary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground truncate">{room.name}</p>
          <p className="text-xs text-muted-foreground">{room.room_number}</p>
        </div>
      </motion.button>
    );
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        Change Destination
      </Button>

      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-secondary rounded-full px-4 py-1.5 text-sm text-secondary-foreground font-medium">
          <MapPin className="w-4 h-4" />
          Where Are You Now?
        </div>
        <p className="text-sm text-muted-foreground">
          Going to: <strong className="text-foreground">{destinationName}</strong>
        </p>
        <p className="text-xs text-muted-foreground">Select your current location to start navigation</p>
      </div>

      {/* All Available Rooms */}
      {allAccessibleRooms.length > 0 && (
        <div>
          <h3 className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1 flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            Available Locations
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {allAccessibleRooms.map((room, i) => renderRoomButton(room, Building2, i))}
          </div>
        </div>
      )}
    </div>
  );
}
