import { useRooms } from "@/hooks/useRooms";
import { motion } from "framer-motion";
import {
  Monitor, Users, Lightbulb, Server, Crown, GraduationCap, FlaskConical,
  Warehouse, Wrench, UserRound, Presentation, ConciergeBell, MapPin, DoorOpen
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Monitor, Users, Lightbulb, Server, Crown, GraduationCap, FlaskConical,
  Warehouse, Wrench, UserRound, Presentation, ConciergeBell, DoorOpen,
};

// Map room types to icons
const TYPE_ICON_MAP: Record<string, string> = {
  office: "UserRound",
  classroom: "GraduationCap",
  lab: "Monitor",
  conference: "Users",
  storage: "Warehouse",
  workshop: "Wrench",
  reception: "ConciergeBell",
  seminar: "Presentation",
  training: "GraduationCap",
};

interface DestinationPickerProps {
  onSelect: (roomId: string, roomName: string) => void;
}

export default function DestinationPicker({ onSelect }: DestinationPickerProps) {
  const { data: rooms, isLoading, error } = useRooms();

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-muted-foreground">Loading rooms...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-destructive">Failed to load rooms. Please check server connection.</p>
      </div>
    );
  }

  if (!rooms || rooms.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-sm text-muted-foreground">No rooms available.</p>
      </div>
    );
  }

  // Group rooms by floor - we'll display all accessible rooms
  const accessibleRooms = rooms.filter(r => r.is_accessible);

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 bg-secondary rounded-full px-4 py-1.5 text-sm text-secondary-foreground font-medium">
          <MapPin className="w-4 h-4" />
          Select Your Destination
        </div>
        <p className="text-sm text-muted-foreground">Choose a room or office to navigate to</p>
      </div>

      <div>
        <h3 className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-1">
          Available Rooms
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {accessibleRooms.map((room, i) => {
            const iconName = TYPE_ICON_MAP[room.type] || "DoorOpen";
            const Icon = ICON_MAP[iconName] || DoorOpen;
            return (
              <motion.button
                key={room.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => onSelect(room.id.toString(), room.name)}
                className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border hover:border-primary/40 hover:shadow-md transition-all text-left group"
              >
                <div className="w-9 h-9 rounded-md bg-secondary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{room.name}</p>
                  {room.description && (
                    <p className="text-xs text-muted-foreground truncate">{room.description}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{room.room_number}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
