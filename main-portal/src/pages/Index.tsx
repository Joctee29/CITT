import mustLogo from "@/assets/must-logo.png";
import { useNavigationWithDb } from "@/hooks/useNavigationWithDb";
import DestinationPicker from "@/components/DestinationPicker";
import StartingPositionPicker from "@/components/StartingPositionPicker";
import NavigationView from "@/components/NavigationView";
import { motion } from "framer-motion";
import { Building2, Wifi, Bluetooth } from "lucide-react";
import { useState } from "react";

const Index = () => {
  const nav = useNavigationWithDb();
  const [selectedDestination, setSelectedDestination] = useState<{id: string, name: string} | null>(null);
  const [step, setStep] = useState<'destination' | 'starting'>('destination');

  const handleDestinationSelect = (roomId: string, roomName: string) => {
    setSelectedDestination({ id: roomId, name: roomName });
    setStep('starting');
  };

  const handleStartingPositionSelect = (startingRoomId: string) => {
    if (selectedDestination) {
      nav.startNavigationWithStarting(selectedDestination.id, startingRoomId);
      setStep('destination'); // Reset for next time
      setSelectedDestination(null);
    }
  };

  const handleBack = () => {
    setStep('destination');
    setSelectedDestination(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="max-w-lg mx-auto flex items-center gap-3 px-4 py-3">
          <img src={mustLogo} alt="MUST Logo" className="w-14 h-14 object-contain" />
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-bold text-sm text-foreground leading-tight">
              CITT Indoor Navigator
            </h1>
            <p className="text-[11px] text-muted-foreground">
              Mbeya University of Science & Technology
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 pb-24">
        {nav.status === "idle" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {/* Welcome card */}
            <div className="relative bg-card rounded-xl border border-border overflow-hidden p-5 mb-6 text-center">
              {/* Background image with gradient overlay */}
              <div 
                className="absolute inset-0 bg-cover bg-center opacity-50"
                style={{ backgroundImage: "url('/CITT BUILDING.jpeg')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-card/55 via-card/75 to-card/90" />
              
              {/* Content */}
              <div className="relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-7 h-7 text-primary" />
                </div>
                <h2 className="font-display font-bold text-xl text-foreground mb-1">
                  Welcome to CITT Building
                </h2>
                <p className="text-sm text-muted-foreground">
                  Centre for Innovation and Technology Transfer
                </p>
              </div>
            </div>

            {/* Two-step navigation */}
            {step === 'destination' ? (
              <DestinationPicker onSelect={handleDestinationSelect} />
            ) : (
              <StartingPositionPicker 
                onSelect={handleStartingPositionSelect}
                onBack={handleBack}
                destinationName={selectedDestination?.name || ''}
              />
            )}
          </motion.div>
        ) : (
          <NavigationView
            destination={nav.destination}
            destinationRoom={nav.destinationRoom}
            startingRoom={nav.startingRoom}
            steps={nav.steps}
            currentStepIndex={nav.currentStepIndex}
            currentStep={nav.currentStep}
            status={nav.status}
            userPosition={nav.userPosition}
            progress={nav.progress}
            navigationMode={nav.navigationMode}
            isRealTimeAvailable={nav.isRealTimeAvailable}
            allRooms={nav.allRooms}
            onAdvance={nav.advanceStep}
            onWrongTurn={nav.simulateWrongTurn}
            onAutoSimulate={nav.startAutoSimulation}
            onStop={nav.stopNavigation}
          />
        )}
      </main>

      {/* JEDA NETWORKS Watermark */}
      <div className="fixed bottom-4 right-4 z-50 opacity-30 hover:opacity-60 transition-opacity">
        <p className="text-[10px] font-semibold text-foreground tracking-wide">
          JEDA NETWORKS
        </p>
      </div>
    </div>
  );
};

export default Index;
