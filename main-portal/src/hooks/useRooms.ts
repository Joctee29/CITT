import { useQuery } from "@tanstack/react-query";
import { api, Room } from "@/services/api";

// Hook to fetch all rooms from all floors
export function useRooms() {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      // First get all buildings
      const buildings = await api.getBuildings();
      if (buildings.length === 0) return [];

      // Get all floors for the first building (CITT)
      const floors = await api.getFloors(buildings[0].id);
      
      // Get rooms for all floors
      const roomsPromises = floors.map(floor => api.getRooms(floor.id));
      const roomsArrays = await Promise.all(roomsPromises);
      
      // Flatten and return all rooms
      return roomsArrays.flat();
    },
    staleTime: 30000, // Cache for 30 seconds
  });
}

// Hook to fetch rooms for a specific floor
export function useFloorRooms(floorId: number | null) {
  return useQuery({
    queryKey: ["rooms", floorId],
    queryFn: () => api.getRooms(floorId!),
    enabled: floorId !== null,
    staleTime: 30000,
  });
}
