import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

export function useBuildings() {
  return useQuery({
    queryKey: ["buildings"],
    queryFn: api.getBuildings,
    staleTime: 60000, // Cache for 1 minute
  });
}

export function useBuildingFloors(buildingId: number | null) {
  return useQuery({
    queryKey: ["floors", buildingId],
    queryFn: () => api.getFloors(buildingId!),
    enabled: buildingId !== null,
    staleTime: 60000,
  });
}
