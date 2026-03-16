import { NavigationStep } from "@/services/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, ArrowRight, Footprints, Info } from "lucide-react";
import { useState } from "react";
import StepDetailsDialog from "./StepDetailsDialog";

interface StepListProps {
  steps: NavigationStep[];
  currentStepIndex: number;
}

function getFloorDisplayName(floorNumber: number): string {
  const floorNames: Record<number, string> = {
    '-1': 'Basement',
    0: 'Ground Floor',
    1: 'First Floor',
    2: 'Second Floor',
    3: 'Third Floor',
    4: 'Fourth Floor',
  };
  return floorNames[floorNumber] || `Floor ${floorNumber}`;
}

export default function StepList({ steps, currentStepIndex }: StepListProps) {
  const [selectedStep, setSelectedStep] = useState<{ step: NavigationStep; index: number } | null>(null);

  const handleStepClick = (step: NavigationStep, index: number) => {
    setSelectedStep({ step, index });
  };

  const handleCloseDialog = () => {
    setSelectedStep(null);
  };

  return (
    <>
      <div className="space-y-1">
        {steps.map((step, i) => {
          const isDone = i < currentStepIndex;
          const isCurrent = i === currentStepIndex;

          return (
            <motion.div
              key={`${step.nodeId}-${i}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleStepClick(step, i)}
              className={`flex items-start gap-3 p-3 rounded-lg transition-all cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isCurrent
                  ? "bg-secondary border border-primary/20"
                  : isDone
                  ? "opacity-50"
                  : ""
              }`}
            >
              <div className="mt-0.5">
                {isDone ? (
                  <CheckCircle2 className="w-5 h-5 text-nav-success" />
                ) : isCurrent ? (
                  <ArrowRight className="w-5 h-5 text-primary nav-pulse" />
                ) : (
                  <Circle className="w-5 h-5 text-nav-step-pending" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${isCurrent ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  {step.instruction}
                </p>
                {step.isFloorChange && (
                  <div className="flex items-center gap-1 mt-1 text-xs text-nav-warning">
                    <Footprints className="w-3 h-3" />
                    <span>Floor change → {getFloorDisplayName(step.floor)}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">{i + 1}/{steps.length}</span>
                <Info className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Step Details Dialog */}
      {selectedStep && (
        <StepDetailsDialog
          step={selectedStep.step}
          stepNumber={selectedStep.index + 1}
          totalSteps={steps.length}
          isOpen={!!selectedStep}
          onClose={handleCloseDialog}
        />
      )}
    </>
  );
}
