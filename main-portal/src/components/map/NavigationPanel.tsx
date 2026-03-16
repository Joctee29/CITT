// Navigation Instruction Panel Component

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  ArrowLeft, 
  ArrowUp, 
  Navigation, 
  MapPin,
  Clock,
  Route
} from 'lucide-react';
import { RouteInstruction } from '@/types/mapTypes';
import { MapRenderer } from '@/utils/mapRenderer';

interface NavigationPanelProps {
  instructions: RouteInstruction[];
  currentStep: number;
  totalDistance: number;
  estimatedTime: number;
  onNextStep: () => void;
  onPreviousStep: () => void;
  onStepClick: (step: number) => void;
}

export default function NavigationPanel({
  instructions,
  currentStep,
  totalDistance,
  estimatedTime,
  onNextStep,
  onPreviousStep,
  onStepClick,
}: NavigationPanelProps) {
  const currentInstruction = instructions[currentStep];
  const isLastStep = currentStep === instructions.length - 1;
  const isFirstStep = currentStep === 0;

  const getStepIcon = (type: RouteInstruction['type']) => {
    switch (type) {
      case 'left':
        return <ArrowLeft className="w-4 h-4" />;
      case 'right':
        return <ArrowRight className="w-4 h-4" />;
      case 'stairs_up':
      case 'stairs_down':
        return <ArrowUp className="w-4 h-4" />;
      case 'arrive':
        return <MapPin className="w-4 h-4" />;
      default:
        return <Navigation className="w-4 h-4" />;
    }
  };

  return (
    <div className="absolute bottom-4 left-4 right-4 z-10">
      <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-slate-200">
        <div className="p-4 space-y-4">
          {/* Route Summary */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Route className="w-4 h-4" />
                <span className="font-medium">
                  {MapRenderer.formatDistance(totalDistance)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Clock className="w-4 h-4" />
                <span className="font-medium">
                  {MapRenderer.formatTime(estimatedTime)}
                </span>
              </div>
            </div>
            <Badge variant="secondary" className="text-xs">
              Step {currentStep + 1} of {instructions.length}
            </Badge>
          </div>

          {/* Current Instruction */}
          {currentInstruction && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white shrink-0">
                  {getStepIcon(currentInstruction.type)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900 mb-1">
                    {currentInstruction.instruction}
                  </p>
                  {currentInstruction.floor !== undefined && (
                    <p className="text-xs text-slate-600">
                      Floor: {currentInstruction.floor === 0 ? 'Ground' : currentInstruction.floor}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onPreviousStep}
              disabled={isFirstStep}
              className="flex-1"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={onNextStep}
              disabled={isLastStep}
              className="flex-1"
            >
              {isLastStep ? 'Arrived' : 'Next Step'}
              {!isLastStep && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </div>

          {/* All Steps List (Collapsible) */}
          <details className="group">
            <summary className="cursor-pointer text-xs font-semibold text-slate-600 uppercase tracking-wider hover:text-slate-900 transition-colors">
              View All Steps ({instructions.length})
            </summary>
            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
              {instructions.map((instruction, index) => (
                <button
                  key={index}
                  onClick={() => onStepClick(index)}
                  className={`w-full text-left p-2 rounded-lg transition-colors ${
                    index === currentStep
                      ? 'bg-blue-100 border border-blue-300'
                      : index < currentStep
                      ? 'bg-green-50 border border-green-200 opacity-60'
                      : 'bg-slate-50 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      index === currentStep
                        ? 'bg-blue-500 text-white'
                        : index < currentStep
                        ? 'bg-green-500 text-white'
                        : 'bg-slate-300 text-slate-600'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-slate-900 truncate">
                        {instruction.instruction}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Floor {instruction.floor === 0 ? 'Ground' : instruction.floor}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </details>
        </div>
      </Card>
    </div>
  );
}
