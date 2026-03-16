// Step Details Dialog - Shows full information about a navigation step

import { NavigationStep } from "@/services/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Building2,
  Layers,
  Navigation,
  Info,
  DoorOpen,
  ArrowUpDown,
  Home,
  Compass,
} from "lucide-react";

interface StepDetailsDialogProps {
  step: NavigationStep | null;
  stepNumber: number;
  totalSteps: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function StepDetailsDialog({
  step,
  stepNumber,
  totalSteps,
  isOpen,
  onClose,
}: StepDetailsDialogProps) {
  if (!step) return null;

  const nodeData = step.nodeData;
  const roomData = nodeData?.roomData;
  const entranceData = nodeData?.entranceData;
  const staircaseData = nodeData?.staircaseData;

  // Convert coordinates to simple directional description
  const getDirectionalPosition = (x: number, y: number) => {
    // Simple horizontal position
    let horizontal = "";
    if (x < 30) {
      horizontal = "On your left";
    } else if (x > 70) {
      horizontal = "On your right";
    } else {
      horizontal = "Straight ahead";
    }

    // Simple vertical position
    let vertical = "";
    if (y < 30) {
      vertical = "near the entrance";
    } else if (y > 70) {
      vertical = "at the back";
    } else {
      vertical = "in the middle";
    }

    // Simple combined directions
    let simple = "";
    if (x < 30 && y < 30) {
      simple = "Left side near entrance";
    } else if (x > 70 && y < 30) {
      simple = "Right side near entrance";
    } else if (x < 30 && y > 70) {
      simple = "Left side at the back";
    } else if (x > 70 && y > 70) {
      simple = "Right side at the back";
    } else if (x < 30) {
      simple = "Left side";
    } else if (x > 70) {
      simple = "Right side";
    } else if (y < 30) {
      simple = "Near the entrance";
    } else if (y > 70) {
      simple = "At the back";
    } else {
      simple = "In the center";
    }

    return {
      horizontal,
      vertical,
      simple,
      description: `${horizontal} ${vertical}`,
    };
  };

  const position = getDirectionalPosition(Number(step.x), Number(step.y));

  // Determine the ACTUAL node type from the data
  const getActualNodeType = () => {
    if (roomData) return 'room';
    if (entranceData) return 'entrance';
    if (staircaseData) return 'staircase';
    if (nodeData?.type) return nodeData.type;
    return 'location';
  };

  const actualNodeType = getActualNodeType();

  // Get the correct name based on actual data
  const getLocationName = () => {
    if (roomData) return roomData.name;
    if (entranceData) return entranceData.name;
    if (staircaseData) return staircaseData.name;
    return nodeData?.label || 'Navigation Point';
  };

  const locationName = getLocationName();

  // Determine node type icon based on ACTUAL data
  const getNodeIcon = () => {
    if (roomData) return <Building2 className="w-5 h-5" />;
    if (entranceData) return <DoorOpen className="w-5 h-5" />;
    if (staircaseData) return <ArrowUpDown className="w-5 h-5" />;
    return <MapPin className="w-5 h-5" />;
  };

  // Get node type label based on ACTUAL data
  const getNodeTypeLabel = () => {
    if (roomData) return 'Room';
    if (entranceData) return 'Entrance';
    if (staircaseData) return 'Staircase';
    if (nodeData?.type === 'hallway') return 'Hallway';
    return 'Location';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              {getNodeIcon()}
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg">
                {locationName}
              </DialogTitle>
              <DialogDescription>
                Step {stepNumber} of {totalSteps}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Instruction */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <Navigation className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                  Instruction
                </p>
                <p className="text-sm font-medium text-foreground">
                  {step.instruction}
                </p>
              </div>
            </div>
          </div>

          {/* Location Type */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                Type
              </p>
              <Badge variant="secondary" className="gap-1">
                {getNodeIcon()}
                {getNodeTypeLabel()}
              </Badge>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                Floor
              </p>
              <div className="flex items-center gap-1">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">
                  {nodeData?.floorName || `Floor ${step.floor}`}
                </span>
              </div>
            </div>
          </div>

          {/* Position Description */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                Where to find it
              </p>
            </div>
            <div className="space-y-2">
              {(roomData?.description || entranceData?.description || staircaseData?.description) ? (
                <p className="text-base font-medium text-blue-900 dark:text-blue-100">
                  {roomData?.description || entranceData?.description || staircaseData?.description}
                </p>
              ) : (
                <>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                    <p className="text-base font-medium text-blue-900 dark:text-blue-100">
                      {position.simple}
                    </p>
                  </div>
                  <p className="text-sm text-blue-700 dark:text-blue-300 ml-6">
                    {position.description}
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Room Details */}
          {roomData && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Room Details
                </p>
              </div>
              
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Room Number:</span>
                  <span className="font-medium">{roomData.room_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{roomData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Type:</span>
                  <Badge variant="outline" className="capitalize">
                    {roomData.type}
                  </Badge>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-muted-foreground">Accessible:</span>
                  <Badge variant={roomData.is_accessible ? "default" : "destructive"}>
                    {roomData.is_accessible ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Entrance Details */}
          {entranceData && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <DoorOpen className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Entrance Details
                </p>
              </div>
              
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{entranceData.name}</span>
                </div>
                {entranceData.is_main_entrance && (
                  <div className="pt-2">
                    <Badge variant="default" className="gap-1">
                      <Home className="w-3 h-3" />
                      Main Entrance
                    </Badge>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Staircase Details */}
          {staircaseData && (
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <ArrowUpDown className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Staircase Details
                </p>
              </div>
              
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name:</span>
                  <span className="font-medium">{staircaseData.name}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
                  <span className="text-muted-foreground">Accessible:</span>
                  <Badge variant={staircaseData.is_accessible ? "default" : "destructive"}>
                    {staircaseData.is_accessible ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Node ID (for debugging) */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold">Node ID:</span>{" "}
              <span className="font-mono">{step.nodeId}</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
