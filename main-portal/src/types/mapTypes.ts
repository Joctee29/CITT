// Professional Indoor Navigation Map Types

export interface MapRoom {
  id: number;
  name: string;
  roomNumber: string;
  type: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  category: 'office' | 'classroom' | 'lab' | 'toilet' | 'stairs' | 'elevator' | 'entrance' | 'corridor' | 'emergency' | 'service';
  isAccessible: boolean;
}

export interface MapCorridor {
  id: string;
  floor: number;
  points: { x: number; y: number }[];
  width: number;
}

export interface MapStairs {
  id: number;
  name: string;
  floor: number;
  connectsToFloor: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MapElevator {
  id: number;
  name: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  floors: number[];
}

export interface MapWall {
  id: string;
  floor: number;
  points: { x: number; y: number }[];
  thickness: number;
}

export interface MapDoor {
  id: string;
  floor: number;
  x: number;
  y: number;
  rotation: number;
  width: number;
}

export interface NavigationRoute {
  path: { x: number; y: number; floor: number }[];
  distance: number;
  estimatedTime: number;
  instructions: RouteInstruction[];
}

export interface RouteInstruction {
  step: number;
  instruction: string;
  distance: number;
  floor: number;
  position: { x: number; y: number };
  type: 'straight' | 'left' | 'right' | 'stairs_up' | 'stairs_down' | 'elevator' | 'arrive';
  icon?: string;
}

export interface MapViewport {
  x: number;
  y: number;
  zoom: number;
  floor: number;
}

export interface UserPosition {
  x: number;
  y: number;
  floor: number;
  heading?: number;
}

export interface MapBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const ROOM_COLORS: Record<MapRoom['category'], string> = {
  office: '#E3F2FD',
  classroom: '#FFF3E0',
  lab: '#F3E5F5',
  toilet: '#E8F5E9',
  stairs: '#FFE0B2',
  elevator: '#B2DFDB',
  entrance: '#C8E6C9',
  corridor: '#FFFFFF',
  emergency: '#FFCDD2',
  service: '#F5F5F5',
};

export const ROOM_STROKE_COLORS: Record<MapRoom['category'], string> = {
  office: '#1976D2',
  classroom: '#F57C00',
  lab: '#7B1FA2',
  toilet: '#388E3C',
  stairs: '#F57C00',
  elevator: '#00796B',
  entrance: '#388E3C',
  corridor: '#BDBDBD',
  emergency: '#D32F2F',
  service: '#757575',
};
