// Main Indoor Navigation Map Container Component

import { useState, useEffect, useMemo } from 'react';
import IndoorMapCanvas from './IndoorMapCanvas';
import MapControls from './MapControls';
import NavigationPanel from './NavigationPanel';
import MapLegend from './MapLegend';
import { MapRoom, MapViewport, UserPosition, NavigationRoute } from '@/types/mapTypes';
import { MapRenderer } from '@/utils/mapRenderer';
import { NavigationStep } from '@/services/navigation';
import { Room } from '@/services/api';

interface IndoorNavigationMapProps {
  steps: NavigationStep[];
  startLabel: string;
  destinationLabel: string;
  rooms: Room[];
  userPosition: { x: number; y: number; floor: number };
  currentStepIndex: number;
  onStepChange?: (step: number) => void;
}

export default function IndoorNavigationMap({
  steps,
  startLabel,
  destinationLabel,
  rooms,
  userPosition,
  currentStepIndex,
  onStepChange,
}: IndoorNavigationMapProps) {
  // Convert database rooms to map rooms with proper sizing
  const mapRooms: MapRoom[] = useMemo(() => {
    return rooms.map(room => {
      // Calculate room dimensions based on type
      // Larger, more realistic sizes for better visibility
      let width = 50;
      let height = 35;
      
      // Adjust size based on room category
      const category = mapRoomCategory(room.type);
      switch (category) {
        case 'classroom':
        case 'lab':
          width = 60;
          height = 45;
          break;
        case 'office':
          width = 45;
          height = 35;
          break;
        case 'toilet':
          width = 30;
          height = 30;
          break;
        case 'stairs':
        case 'elevator':
          width = 35;
          height = 35;
          break;
        case 'corridor':
          width = 70;
          height = 20;
          break;
        case 'entrance':
          width = 40;
          height = 30;
          break;
      }

      return {
        id: room.id,
        name: room.name,
        roomNumber: room.room_number,
        type: room.type,
        floor: 0, // Will be set from floor data
        x: room.x_coordinate,
        y: room.y_coordinate,
        width,
        height,
        category,
        isAccessible: room.is_accessible,
      };
    });
  }, [rooms]);

  // Convert navigation steps to route
  const route: NavigationRoute = useMemo(() => {
    return MapRenderer.convertStepsToRoute(steps);
  }, [steps]);

  // Get available floors from steps
  const availableFloors = useMemo(() => {
    const floors = new Set(steps.map(step => step.floor));
    return Array.from(floors).sort((a, b) => a - b);
  }, [steps]);

  // Initialize viewport
  const [viewport, setViewport] = useState<MapViewport>({
    x: 0,
    y: 0,
    zoom: 1,
    floor: steps[0]?.floor || 0,
  });

  // Current step state
  const [currentStep, setCurrentStep] = useState(currentStepIndex);

  // Update current step when prop changes
  useEffect(() => {
    setCurrentStep(currentStepIndex);
  }, [currentStepIndex]);

  // Update floor when current step changes
  useEffect(() => {
    if (steps[currentStep]) {
      setViewport(prev => ({
        ...prev,
        floor: steps[currentStep].floor,
      }));
    }
  }, [currentStep, steps]);

  // Map user position
  const mappedUserPosition: UserPosition = {
    x: userPosition.x,
    y: userPosition.y,
    floor: userPosition.floor,
    heading: 0, // Calculate from next step if needed
  };

  // Calculate heading from current position to next step
  if (steps[currentStep] && steps[currentStep + 1]) {
    const current = steps[currentStep];
    const next = steps[currentStep + 1];
    mappedUserPosition.heading = MapRenderer.calculateAngle(
      { x: current.x, y: current.y },
      { x: next.x, y: next.y }
    );
  }

  // Handlers
  const handleZoomIn = () => {
    setViewport(prev => ({ ...prev, zoom: Math.min(3, prev.zoom + 0.2) }));
  };

  const handleZoomOut = () => {
    setViewport(prev => ({ ...prev, zoom: Math.max(0.5, prev.zoom - 0.2) }));
  };

  const handleResetView = () => {
    setViewport({
      x: 0,
      y: 0,
      zoom: 1,
      floor: steps[currentStep]?.floor || 0,
    });
  };

  const handleFloorChange = (floor: number) => {
    setViewport(prev => ({ ...prev, floor }));
  };

  const handleNextStep = () => {
    if (currentStep < steps.length - 1) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      onStepChange?.(newStep);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      onStepChange?.(newStep);
    }
  };

  const handleStepClick = (step: number) => {
    setCurrentStep(step);
    onStepChange?.(step);
  };

  const handleRoomClick = (room: MapRoom) => {
    console.log('Room clicked:', room);
    // Could show room details modal here
  };

  if (steps.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-lg">
        <p className="text-slate-600">No navigation route available</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[600px] bg-slate-50 rounded-xl overflow-hidden shadow-lg">
      {/* Map Canvas */}
      <IndoorMapCanvas
        rooms={mapRooms}
        route={route}
        userPosition={mappedUserPosition}
        currentStep={currentStep}
        viewport={viewport}
        onViewportChange={setViewport}
        onRoomClick={handleRoomClick}
      />

      {/* Map Controls */}
      <MapControls
        zoom={viewport.zoom}
        currentFloor={viewport.floor}
        availableFloors={availableFloors}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
        onFloorChange={handleFloorChange}
      />

      {/* Navigation Panel */}
      <NavigationPanel
        instructions={route.instructions}
        currentStep={currentStep}
        totalDistance={route.distance}
        estimatedTime={route.estimatedTime}
        onNextStep={handleNextStep}
        onPreviousStep={handlePreviousStep}
        onStepClick={handleStepClick}
      />

      {/* Map Legend */}
      <MapLegend visible={true} />
    </div>
  );
}

// Helper function to map room type to category
function mapRoomCategory(type: string): MapRoom['category'] {
  const lowerType = type.toLowerCase();
  
  if (lowerType.includes('office')) return 'office';
  if (lowerType.includes('class')) return 'classroom';
  if (lowerType.includes('lab')) return 'lab';
  if (lowerType.includes('toilet') || lowerType.includes('restroom')) return 'toilet';
  if (lowerType.includes('stair')) return 'stairs';
  if (lowerType.includes('elevator') || lowerType.includes('lift')) return 'elevator';
  if (lowerType.includes('entrance') || lowerType.includes('entry')) return 'entrance';
  if (lowerType.includes('corridor') || lowerType.includes('hallway')) return 'corridor';
  if (lowerType.includes('emergency') || lowerType.includes('exit')) return 'emergency';
  
  return 'service';
}
