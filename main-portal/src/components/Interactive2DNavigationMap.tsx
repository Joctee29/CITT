import { NavigationStep } from "@/services/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Navigation as NavigationIcon, ArrowUpCircle, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Interactive2DNavigationMapProps {
  steps: NavigationStep[];
  startLabel: string;
  destinationLabel: string;
  onComplete?: () => void;
}

interface MapLocation {
  id: string;
  name: string;
  floor: number;
  x: number;
  y: number;
  type: 'start' | 'destination' | 'stairs' | 'waypoint';
  instruction: string;
}

export default function Interactive2DNavigationMap({
  steps,
  startLabel,
  destinationLabel,
  onComplete,
}: Interactive2DNavigationMapProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);

  if (steps.length === 0) return null;

  // Convert steps to map locations
  const locations: MapLocation[] = steps.map((step, index) => {
    const isStart = index === 0;
    const isEnd = index === steps.length - 1;
    const isStairs = step.isFloorChange;

    return {
      id: step.nodeId,
      name: isStart ? startLabel : isEnd ? destinationLabel : step.instruction,
      floor: step.floor,
      x: step.x,
      y: step.y,
      type: isStart ? 'start' : isEnd ? 'destination' : isStairs ? 'stairs' : 'waypoint',
      instruction: step.instruction,
    };
  });

  const currentLocation = locations[currentStepIndex];
  const nextLocation = currentStepIndex < locations.length - 1 ? locations[currentStepIndex + 1] : null;

  // Handle next step
  const handleNextStep = () => {
    if (isAnimating || hasArrived) return;

    if (currentStepIndex < locations.length - 1) {
      setIsAnimating(true);
      
      // Animate to next location
      setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
        setIsAnimating(false);
        
        // Check if arrived at destination
        if (currentStepIndex + 1 === locations.length - 1) {
          setHasArrived(true);
          onComplete?.();
        }
      }, 800);
    }
  };

  // Calculate arrow rotation angle
  const calculateRotation = (from: MapLocation, to: MapLocation) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    return Math.atan2(dy, dx) * (180 / Math.PI);
  };

  const arrowRotation = nextLocation ? calculateRotation(currentLocation, nextLocation) : 0;

  return (
    <div className="w-full bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-lg">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
              <NavigationIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Step-by-Step Navigation</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {startLabel} → {destinationLabel}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Progress</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {currentStepIndex + 1} / {locations.length}
            </p>
          </div>
        </div>

        {/* Current Instruction */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
            {hasArrived 
              ? `🎉 You have arrived at ${destinationLabel}!`
              : currentLocation.instruction
            }
          </p>
        </div>
      </div>
