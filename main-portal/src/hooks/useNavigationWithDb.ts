import { useState, useCallback, useEffect, useRef } from "react";
import { navigationService, NavigationStep } from "@/services/navigation";
import { useRooms } from "./useRooms";
import { usePositioning } from "./usePositioning";
import { api, type Room } from "@/services/api";

export type NavStatus = "idle" | "navigating" | "arrived" | "recalculating" | "initializing";
export type NavigationMode = "simulated" | "realtime" | "hybrid";

export function useNavigationWithDb() {
  const { data: dbRooms } = useRooms();
  const { mode: positioningMode, isRealTimeAvailable, getPosition } = usePositioning();
  const [destination, setDestination] = useState<number | null>(null);
  const [startingPosition, setStartingPosition] = useState<number | null>(null);
  const [steps, setSteps] = useState<NavigationStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [status, setStatus] = useState<NavStatus>("idle");
  const [userPosition, setUserPosition] = useState({ x: 50, y: 90, floor: 0 });
  const [navigationMode, setNavigationMode] = useState<NavigationMode>("simulated");
  const [isInitialized, setIsInitialized] = useState(false);
  const simulationRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const positionCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize navigation service
  useEffect(() => {
    const init = async () => {
      try {
        setStatus("initializing");
        
        // Test API connectivity first
        try {
          const healthCheck = await fetch("http://localhost:3000/api/health");
          if (!healthCheck.ok) {
            throw new Error("API server is not responding");
          }
        } catch (healthError) {
          console.error("API Health Check Failed:", healthError);
          alert("Cannot connect to the API server. Please ensure:\n1. The backend server is running (npm run server)\n2. The server is accessible at http://localhost:3000");
          setStatus("idle");
          return;
        }
        
        // Get the first building dynamically
        const buildings = await api.getBuildings();
        if (!buildings || buildings.length === 0) {
          console.error("No buildings found in database");
          alert("No buildings found in the database. Please add buildings using the admin portal.");
          setStatus("idle");
          return;
        }
        
        const buildingId = buildings[0].id;
        await navigationService.initialize(buildingId);
        setIsInitialized(true);
        setStatus("idle");
        console.log("Navigation service initialized successfully");
      } catch (error) {
        console.error("Failed to initialize navigation:", error);
        alert(`Navigation initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease check the console for details.`);
        setStatus("idle");
      }
    };
    init();
  }, []);

  const startNavigation = useCallback((roomDbId: string) => {
    if (!isInitialized) {
      console.error("Navigation service not initialized");
      return;
    }

    const dbId = parseInt(roomDbId);
    const room = dbRooms?.find(r => r.id === dbId);
    if (!room) return;

    const targetNode = navigationService.getNodeForRoom(dbId);
    const startNode = navigationService.getMainEntrance();
    
    if (!targetNode || !startNode) {
      console.error("Could not find navigation nodes");
      return;
    }

    const path = navigationService.findPath(startNode.id, targetNode.id);
    if (path.length === 0) {
      console.error("No path found");
      return;
    }

    setDestination(dbId);
    setSteps(path);
    setCurrentStepIndex(0);
    setStatus("navigating");
    setUserPosition({ x: path[0].x, y: path[0].y, floor: path[0].floor });
  }, [dbRooms, isInitialized]);

  const startNavigationWithStarting = useCallback((destinationRoomId: string, startingRoomId: string) => {
    if (!isInitialized) {
      console.error("Navigation service not initialized");
      return;
    }

    const destDbId = parseInt(destinationRoomId);
    const startDbId = parseInt(startingRoomId);
    
    const destinationRoom = dbRooms?.find(r => r.id === destDbId);
    const startingRoom = dbRooms?.find(r => r.id === startDbId);
    
    if (!destinationRoom || !startingRoom) {
      console.error("Rooms not found in database", { destinationRoom, startingRoom });
      return;
    }

    const targetNode = navigationService.getNodeForRoom(destDbId);
    const startNode = navigationService.getNodeForRoom(startDbId);
    
    if (!targetNode || !startNode) {
      console.error("Could not find navigation nodes", { 
        targetNode, 
        startNode,
        destDbId,
        startDbId,
        availableNodes: navigationService.getNodes().map(n => ({ id: n.id, type: n.type, dbId: n.dbId, label: n.label }))
      });
      
      // Show user-friendly error
      alert(`Navigation error: Could not find rooms in the navigation system.\n\nThis might be because:\n- Rooms don't exist in the database\n- Navigation service is not properly initialized\n\nPlease check the admin portal to ensure rooms are created.`);
      return;
    }

    console.log("Finding path from", startNode.id, "to", targetNode.id);
    const path = navigationService.findPath(startNode.id, targetNode.id);
    
    if (path.length === 0) {
      console.error("No path found between nodes", { startNode, targetNode });
      alert(`No path found between ${startingRoom.name} and ${destinationRoom.name}.\n\nThis might be because:\n- Rooms are too far apart\n- Rooms are on different floors with no staircase connection\n\nPlease check the admin portal.`);
      return;
    }

    console.log("Path found with", path.length, "steps");
    setDestination(destDbId);
    setStartingPosition(startDbId);
    setSteps(path);
    setCurrentStepIndex(0);
    setStatus("navigating");
    setUserPosition({ x: path[0].x, y: path[0].y, floor: path[0].floor });
  }, [dbRooms, isInitialized]);

  const stopNavigation = useCallback(() => {
    if (simulationRef.current) {
      clearInterval(simulationRef.current);
      simulationRef.current = null;
    }
    if (positionCheckRef.current) {
      clearInterval(positionCheckRef.current);
      positionCheckRef.current = null;
    }
    setDestination(null);
    setStartingPosition(null);
    setSteps([]);
    setCurrentStepIndex(0);
    setStatus("idle");
    setUserPosition({ x: 50, y: 90, floor: 0 });
  }, []);

  const advanceStep = useCallback(() => {
    setCurrentStepIndex(prev => {
      const next = prev + 1;
      if (next >= steps.length) {
        setStatus("arrived");
        return prev;
      }
      const step = steps[next];
      setUserPosition({ x: step.x, y: step.y, floor: step.floor });
      return next;
    });
  }, [steps]);

  const simulateWrongTurn = useCallback(() => {
    if (status !== "navigating" || !destination || !isInitialized) return;

    setStatus("recalculating");
    const currentFloor = userPosition.floor;
    const allNodes = navigationService.getNodesForFloor(currentFloor);
    const wrongNodes = allNodes.filter(n => n.id !== steps[currentStepIndex]?.nodeId);
    
    if (wrongNodes.length > 0) {
      const wrongNode = wrongNodes[Math.floor(Math.random() * wrongNodes.length)];
      setUserPosition({ x: wrongNode.x, y: wrongNode.y, floor: currentFloor });

      setTimeout(() => {
        const targetNode = navigationService.getNodeForRoom(destination);
        if (!targetNode) return;

        const newPath = navigationService.findPath(wrongNode.id, targetNode.id);
        if (newPath.length > 0) {
          setSteps(newPath);
          setCurrentStepIndex(0);
          setStatus("navigating");
        }
      }, 1500);
    }
  }, [status, destination, userPosition, steps, currentStepIndex, isInitialized]);

  const startAutoSimulation = useCallback(() => {
    if (simulationRef.current) clearInterval(simulationRef.current);
    simulationRef.current = setInterval(() => {
      setCurrentStepIndex(prev => {
        const next = prev + 1;
        if (next >= steps.length) {
          if (simulationRef.current) clearInterval(simulationRef.current);
          setStatus("arrived");
          return prev;
        }
        const step = steps[next];
        setUserPosition({ x: step.x, y: step.y, floor: step.floor });
        return next;
      });
    }, 2000);
  }, [steps]);

  useEffect(() => {
    return () => {
      if (simulationRef.current) clearInterval(simulationRef.current);
      if (positionCheckRef.current) clearInterval(positionCheckRef.current);
    };
  }, []);

  const currentStep = steps[currentStepIndex] || null;
  const progress = steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0;

  // Get destination room and starting room from database
  const destinationRoom = destination ? dbRooms?.find(r => r.id === destination) : null;
  const startingRoom = startingPosition ? dbRooms?.find(r => r.id === startingPosition) : null;

  return {
    destination,
    destinationRoom,
    startingRoom,
    steps,
    currentStepIndex,
    currentStep,
    status,
    userPosition,
    progress,
    navigationMode,
    isRealTimeAvailable,
    allRooms: dbRooms || [],
    startNavigation,
    startNavigationWithStarting,
    stopNavigation,
    advanceStep,
    simulateWrongTurn,
    startAutoSimulation,
  };
}
