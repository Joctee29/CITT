// Map Controls Component - Compact, clean design

import { Button } from '@/components/ui/button';
import { ZoomIn, ZoomOut, Maximize2, ChevronUp, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MapControlsProps {
  zoom: number;
  currentFloor: number;
  availableFloors: number[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onFloorChange: (floor: number) => void;
}

export default function MapControls({
  zoom,
  currentFloor,
  availableFloors,
  onZoomIn,
  onZoomOut,
  onResetView,
  onFloorChange,
}: MapControlsProps) {
  const getFloorLabel = (floor: number): string => {
    if (floor === 0) return 'Ground';
    if (floor < 0) return `B${Math.abs(floor)}`;
    return `F${floor}`;
  };

  const canGoUp = availableFloors.some(f => f > currentFloor);
  const canGoDown = availableFloors.some(f => f < currentFloor);

  return (
    <div className="absolute top-3 right-3 flex flex-col gap-2 z-10">
      {/* Floor Switcher - Compact */}
      {availableFloors.length > 1 && (
        <div className="bg-white rounded-md shadow-md border border-slate-200 p-1.5">
          <div className="flex flex-col items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => {
                const nextFloor = Math.max(...availableFloors.filter(f => f > currentFloor));
                if (nextFloor > currentFloor) onFloorChange(nextFloor);
              }}
              disabled={!canGoUp}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </Button>
            
            <Badge variant="default" className="px-2 py-0.5 text-[10px] font-semibold">
              {getFloorLabel(currentFloor)}
            </Badge>
            
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => {
                const prevFloor = Math.min(...availableFloors.filter(f => f < currentFloor));
                if (prevFloor < currentFloor) onFloorChange(prevFloor);
              }}
              disabled={!canGoDown}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Zoom Controls - Compact */}
      <div className="bg-white rounded-md shadow-md border border-slate-200 p-1.5">
        <div className="flex flex-col gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onZoomIn}
            disabled={zoom >= 3}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          
          <div className="text-[9px] text-center text-slate-600 font-medium px-1">
            {Math.round(zoom * 100)}%
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onZoomOut}
            disabled={zoom <= 0.5}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          
          <div className="border-t border-slate-200 my-0.5" />
          
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={onResetView}
            title="Reset View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
