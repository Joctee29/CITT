import { NavStatus, NavigationMode } from "@/hooks/useNavigationWithDb";
import StepList from "./StepList";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight, RotateCcw, X, Play, AlertTriangle, CheckCircle2, Navigation, Radio, MousePointer2
} from "lucide-react";
import type { NavigationStep } from "@/services/navigation";
import type { Room } from "@/services/api";

interface NavigationViewProps {
  destination: number | null;
  destinationRoom: Room | null;
  startingRoom: Room | null;
  steps: NavigationStep[];
  currentStepIndex: number;
  currentStep: NavigationStep | null;
  status: NavStatus;
  userPosition: { x: number; y: number; floor: number };
  progress: number;
  navigationMode: NavigationMode;
  isRealTimeAvailable: boolean;
  allRooms?: Room[];
  onAdvance: () => void;
  onWrongTurn: () => void;
  onAutoSimulate: () => void;
  onStop: () => void;
}

export default function NavigationView({
  destination, destinationRoom, startingRoom, steps, currentStepIndex, currentStep,
  status, userPosition, progress, navigationMode, isRealTimeAvailable,
  allRooms = [],
  onAdvance, onWrongTurn, onAutoSimulate, onStop,
}: NavigationViewProps) {
  const currentFloor = userPosition.floor;

  // Show loading state while initializing
  if (status === "initializing") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-sm text-muted-foreground">Loading navigation data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground font-medium">Navigating to</p>
          <h2 className="font-display font-bold text-lg text-foreground">
            {destinationRoom?.name || "Unknown Room"}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {/* Mode Indicator */}
          {isRealTimeAvailable ? (
            <Badge variant="default" className="gap-1">
              <Radio className="w-3 h-3" />
              Real-time
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <MousePointer2 className="w-3 h-3" />
              Simulated
            </Badge>
          )}
          <Button variant="ghost" size="icon" onClick={onStop}>
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Status banner */}
      <AnimatePresence mode="wait">
        {status === "recalculating" && (
          <motion.div
            key="recalc"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-2 bg-nav-warning/10 border border-nav-warning/30 rounded-lg px-4 py-3"
          >
            <AlertTriangle className="w-5 h-5 text-nav-warning shrink-0" />
            <div>
              <p className="text-sm font-semibold text-foreground">Wrong direction detected!</p>
              <p className="text-xs text-muted-foreground">Recalculating your route...</p>
            </div>
          </motion.div>
        )}
        {status === "arrived" && (
          <motion.div
            key="arrived"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-3 bg-nav-success/10 border border-nav-success/30 rounded-lg px-4 py-4"
          >
            <CheckCircle2 className="w-8 h-8 text-nav-success shrink-0" />
            <div>
              <p className="text-sm font-bold text-foreground">You have successfully arrived!</p>
              <p className="text-xs text-muted-foreground">Welcome to {destinationRoom?.name || "your destination"}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Current instruction */}
      {status === "navigating" && currentStep && (
        <motion.div
          key={currentStepIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 flex items-center gap-3"
        >
          <Navigation className="w-5 h-5 text-primary shrink-0" />
          <p className="text-sm font-semibold text-foreground">{currentStep.instruction}</p>
        </motion.div>
      )}

      {/* Controls */}
      {status === "navigating" && (
        <div className="flex gap-2">
          <Button onClick={onAdvance} className="flex-1 gap-2">
            <ArrowRight className="w-4 h-4" />
            Next Step
          </Button>
          <Button variant="outline" onClick={onAutoSimulate} size="icon" title="Auto-walk">
            <Play className="w-4 h-4" />
          </Button>
          <Button variant="outline" onClick={onWrongTurn} size="icon" title="Simulate wrong turn">
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      )}

      {status === "arrived" && (
        <Button onClick={onStop} variant="outline" className="w-full gap-2">
          Navigate to another location
        </Button>
      )}

      {/* Step list */}
      {steps.length > 0 && (
        <div>
          <h3 className="text-xs font-display font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            All Steps
          </h3>
          <StepList steps={steps} currentStepIndex={currentStepIndex} />
        </div>
      )}
    </div>
  );
}
