import { useState, useEffect, useCallback } from "react";
import { positioningService, Position, PositioningMode } from "@/services/positioning";

export function usePositioning() {
  const [mode, setMode] = useState<PositioningMode>("simulated");
  const [isRealTimeAvailable, setIsRealTimeAvailable] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<Position | null>(null);

  // Check availability on mount
  useEffect(() => {
    const checkAvailability = async () => {
      const detectedMode = await positioningService.checkAvailability();
      setMode(detectedMode);
      setIsRealTimeAvailable(positioningService.isRealTimeActive());
    };

    checkAvailability();
  }, []);

  // Get position (hybrid: tries real-time first, falls back to simulated)
  const getPosition = useCallback(async (
    beaconLocations?: Array<{ uuid: string; major: number; minor: number; x: number; y: number; floor: number }>,
    simulatedPosition?: Position
  ): Promise<Position | null> => {
    const position = await positioningService.getCurrentPosition(beaconLocations, simulatedPosition);
    setCurrentPosition(position);
    return position;
  }, []);

  return {
    mode,
    isRealTimeAvailable,
    currentPosition,
    getPosition,
  };
}
