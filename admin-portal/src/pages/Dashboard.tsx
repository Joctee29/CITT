import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Layers, DoorOpen, Route, LayoutDashboard, Footprints, DoorClosed } from "lucide-react";
import AdminDashboard from "@/components/admin/AdminDashboard";
import BuildingsManager from "@/components/admin/BuildingsManager";
import FloorsManager from "@/components/admin/FloorsManager";
import RoomsManager from "@/components/admin/RoomsManager";
import StaircasesManager from "@/components/admin/StaircasesManager";
import EntrancesManager from "@/components/admin/EntrancesManager";
import PathsManager from "@/components/admin/PathsManager";
import mustLogo from "@/assets/must-logo.png";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="container mx-auto flex items-center gap-3 px-4 py-3">
          <img src={mustLogo} alt="MUST Logo" className="w-16 h-16 object-contain" />
          <div className="flex-1">
            <h1 className="font-display font-bold text-lg text-foreground">
              CITT Admin Portal
            </h1>
            <p className="text-xs text-muted-foreground">
              Indoor Navigation Management System
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 lg:w-auto">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="buildings" className="gap-2">
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline">Buildings</span>
            </TabsTrigger>
            <TabsTrigger value="floors" className="gap-2">
              <Layers className="w-4 h-4" />
              <span className="hidden sm:inline">Floors</span>
            </TabsTrigger>
            <TabsTrigger value="rooms" className="gap-2">
              <DoorOpen className="w-4 h-4" />
              <span className="hidden sm:inline">Rooms</span>
            </TabsTrigger>
            <TabsTrigger value="entrances" className="gap-2">
              <DoorClosed className="w-4 h-4" />
              <span className="hidden sm:inline">Entrances</span>
            </TabsTrigger>
            <TabsTrigger value="staircases" className="gap-2">
              <Footprints className="w-4 h-4" />
              <span className="hidden sm:inline">Stairs</span>
            </TabsTrigger>
            <TabsTrigger value="paths" className="gap-2">
              <Route className="w-4 h-4" />
              <span className="hidden sm:inline">Paths</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <AdminDashboard />
          </TabsContent>
          <TabsContent value="buildings">
            <BuildingsManager />
          </TabsContent>
          <TabsContent value="floors">
            <FloorsManager />
          </TabsContent>
          <TabsContent value="rooms">
            <RoomsManager />
          </TabsContent>
          <TabsContent value="entrances">
            <EntrancesManager />
          </TabsContent>
          <TabsContent value="staircases">
            <StaircasesManager />
          </TabsContent>
          <TabsContent value="paths">
            <PathsManager />
          </TabsContent>
        </Tabs>
      </main>

      {/* JEDA NETWORKS Watermark */}
      <div className="fixed bottom-4 right-4 z-50 opacity-30 hover:opacity-60 transition-opacity">
        <p className="text-[10px] font-semibold text-foreground tracking-wide">
          JEDA NETWORKS
        </p>
      </div>
    </div>
  );
}
