// API service for fetching data from PostgreSQL database

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Log the API URL for debugging
console.log("API URL configured:", API_URL);

export interface Building {
  id: number;
  name: string;
  code: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface Floor {
  id: number;
  building_id: number;
  floor_number: number;
  name: string;
  map_image_url: string;
}

export interface Room {
  id: number;
  floor_id: number;
  room_number: string;
  name: string;
  type: string;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
  is_accessible: boolean;
}

export interface Beacon {
  id: number;
  uuid: string;
  major: number;
  minor: number;
  floor_id: number;
  x_coordinate: number;
  y_coordinate: number;
  description: string;
  is_active: boolean;
}

export interface WiFiAccessPoint {
  id: number;
  mac_address: string;
  ssid: string;
  floor_id: number;
  x_coordinate: number;
  y_coordinate: number;
  signal_strength: number;
  is_active: boolean;
}

export interface NavigationPath {
  id: number;
  from_room_id: number;
  to_room_id: number;
  distance: number;
  estimated_time: number;
  path_data: any;
}

export interface Entrance {
  id: number;
  name: string;
  type: string;
  floor_id: number;
  near_room_id: number | null;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
  is_main_entrance: boolean;
  is_accessible: boolean;
}

export interface Staircase {
  id: number;
  floor_id: number;
  name: string;
  connects_to_floor_id: number;
  description: string;
  x_coordinate: number;
  y_coordinate: number;
  is_accessible: boolean;
}

export const api = {
  // Buildings
  getBuildings: async (): Promise<Building[]> => {
    try {
      const response = await fetch(`${API_URL}/buildings`);
      if (!response.ok) throw new Error(`Failed to fetch buildings: ${response.status} ${response.statusText}`);
      return response.json();
    } catch (error) {
      console.error("Error fetching buildings:", error);
      throw new Error(`Cannot connect to API server at ${API_URL}. Please ensure the backend server is running.`);
    }
  },

  // Floors
  getFloors: async (buildingId: number): Promise<Floor[]> => {
    const response = await fetch(`${API_URL}/buildings/${buildingId}/floors`);
    if (!response.ok) throw new Error("Failed to fetch floors");
    return response.json();
  },

  // Rooms
  getRooms: async (floorId: number): Promise<Room[]> => {
    const response = await fetch(`${API_URL}/floors/${floorId}/rooms`);
    if (!response.ok) throw new Error("Failed to fetch rooms");
    return response.json();
  },

  // Beacons
  getBeacons: async (floorId: number): Promise<Beacon[]> => {
    const response = await fetch(`${API_URL}/floors/${floorId}/beacons`);
    if (!response.ok) throw new Error("Failed to fetch beacons");
    return response.json();
  },

  // WiFi Access Points
  getWiFiAccessPoints: async (floorId: number): Promise<WiFiAccessPoint[]> => {
    const response = await fetch(`${API_URL}/floors/${floorId}/wifi`);
    if (!response.ok) throw new Error("Failed to fetch WiFi access points");
    return response.json();
  },

  // Navigation
  getNavigationPath: async (fromRoomId: number, toRoomId: number): Promise<NavigationPath> => {
    const response = await fetch(`${API_URL}/navigation/${fromRoomId}/${toRoomId}`);
    if (!response.ok) throw new Error("Navigation path not found");
    return response.json();
  },

  // Entrances
  getEntrances: async (floorId: number): Promise<Entrance[]> => {
    const response = await fetch(`${API_URL}/floors/${floorId}/entrances`);
    if (!response.ok) throw new Error("Failed to fetch entrances");
    return response.json();
  },

  getAllEntrances: async (): Promise<Entrance[]> => {
    const response = await fetch(`${API_URL}/admin/entrances`);
    if (!response.ok) throw new Error("Failed to fetch all entrances");
    return response.json();
  },

  // Staircases
  getStaircases: async (floorId: number): Promise<Staircase[]> => {
    const response = await fetch(`${API_URL}/floors/${floorId}/staircases`);
    if (!response.ok) throw new Error("Failed to fetch staircases");
    return response.json();
  },

  getAllStaircases: async (): Promise<Staircase[]> => {
    const response = await fetch(`${API_URL}/admin/staircases`);
    if (!response.ok) throw new Error("Failed to fetch all staircases");
    return response.json();
  },

  // Health check
  healthCheck: async () => {
    const response = await fetch(`${API_URL}/health`);
    if (!response.ok) throw new Error("Server health check failed");
    return response.json();
  },
};
