// Professional Indoor Navigation Map Canvas - Rebuilt with Layered Architecture
// Fixes: Room overlapping, coordinate mapping, label visibility, proper layering

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { MapRoom, MapViewport, UserPosition, NavigationRoute, ROOM_COLORS, ROOM_STROKE_COLORS } from '@/types/mapTypes';
import { MapRenderer } from '@/utils/mapRenderer';
import { motion, AnimatePresence } from 'framer-motion';

interface IndoorMapCanvasProps {
  rooms: MapRoom[];
  route: NavigationRoute;
  userPosition: UserPosition;
  currentStep: number;
  viewport: MapViewport;
  onViewportChange: (viewport: MapViewport) => void;
  onRoomClick?: (room: MapRoom) => void;
}

export default function IndoorMapCanvas({
  rooms,
  route,
  userPosition,
  currentStep,
  viewport,
  onViewportChange,
  onRoomClick,
}: IndoorMapCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredRoom, setHoveredRoom] = useState<MapRoom | null>(null);

  // Filter rooms for current floor
  const currentFloorRooms = rooms.filter(room => room.floor === viewport.floor);

  // Apply intelligent layout to prevent overlapping
  const layoutedRooms = useMemo(() => {
    return MapRenderer.applyIntelligentLayout(currentFloorRooms);
  }, [currentFloorRooms]);

  // Filter route points for current floor
  const currentFloorRoute = route.path.filter(point => point.floor === viewport.floor);

  // Calculate map bounds with proper padding for better room distribution
  const bounds = MapRenderer.calculateBounds(layoutedRooms, 100);
  const mapWidth = bounds.maxX - bounds.minX;
  const mapHeight = bounds.maxY - bounds.minY;

  // SVG viewBox - ensures proper coordinate mapping
  const viewBox = `${bounds.minX} ${bounds.minY} ${mapWidth} ${mapHeight}`;

  // Handle mouse wheel zoom
  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const newZoom = Math.max(0.5, Math.min(3, viewport.zoom + delta));
    onViewportChange({ ...viewport, zoom: newZoom });
  }, [viewport, onViewportChange]);

  // Handle mouse drag
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - viewport.x, y: e.clientY - viewport.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      onViewportChange({
        ...viewport,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add wheel event listener
  useEffect(() => {
    const svg = svgRef.current;
    if (svg) {
      svg.addEventListener('wheel', handleWheel, { passive: false });
      return () => svg.removeEventListener('wheel', handleWheel);
    }
  }, [handleWheel]);

  // Generate navigation path
  const pathString = MapRenderer.generateSmoothPath(currentFloorRoute);

  // Calculate user position arrow rotation
  const userRotation = userPosition.heading || 0;

  // Get current route segment
  const currentRoutePoint = route.path[currentStep];
  const nextRoutePoint = route.path[currentStep + 1];

  return (
    <div className="relative w-full h-full bg-white overflow-hidden rounded-lg border border-slate-200 shadow-sm">
      <svg
        ref={svgRef}
        className="w-full h-full cursor-move"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
          transformOrigin: 'center',
        }}
      >
        <defs>
          {/* Fine Grid Pattern - Subtle background */}
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#F1F5F9" strokeWidth="0.5" />
          </pattern>

          {/* Arrow Marker for Route Direction - Smaller and cleaner */}
          <marker
            id="arrowhead"
            markerWidth="5"
            markerHeight="5"
            refX="4"
            refY="2.5"
            orient="auto"
          >
            <polygon points="0 0, 5 2.5, 0 5" fill="#3B82F6" />
          </marker>

          {/* Pulsing Animation for User Position */}
          <radialGradient id="userPulse">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
          </radialGradient>

          {/* Shadow filter for depth */}
          <filter id="dropShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2"/>
            <feOffset dx="0" dy="1" result="offsetblur"/>
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.2"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Background */}
        <rect
          x={bounds.minX}
          y={bounds.minY}
          width={mapWidth}
          height={mapHeight}
          fill="#FAFAFA"
        />

        {/* Grid Overlay */}
        <rect
          x={bounds.minX}
          y={bounds.minY}
          width={mapWidth}
          height={mapHeight}
          fill="url(#grid)"
        />

        {/* Building Structure Layer - Corridors connecting rooms */}
        <g className="corridors-layer" opacity="0.15">
          {layoutedRooms.map((room, i) => {
            // Draw subtle connection lines between nearby rooms
            return layoutedRooms.slice(i + 1).map((otherRoom, j) => {
              const distance = Math.sqrt(
                Math.pow(room.x - otherRoom.x, 2) + 
                Math.pow(room.y - otherRoom.y, 2)
              );
              
              // Only connect rooms that are reasonably close
              if (distance < 150) {
                const x1 = room.x + room.width / 2;
                const y1 = room.y + room.height / 2;
                const x2 = otherRoom.x + otherRoom.width / 2;
                const y2 = otherRoom.y + otherRoom.height / 2;
                
                return (
                  <line
                    key={`corridor-${i}-${j}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#94A3B8"
                    strokeWidth="8"
                    strokeLinecap="round"
                  />
                );
              }
              return null;
            });
          })}
        </g>

        {/* Rooms - Properly positioned with realistic sizes and no overlapping */}
        {layoutedRooms.map(room => {
          const labelFontSize = Math.max(8, Math.min(12, room.width / 4));
          const subLabelFontSize = Math.max(6, Math.min(9, room.width / 5));
          const maxChars = Math.floor(room.width / (subLabelFontSize * 0.6));
          
          return (
            <g
              key={room.id}
              onMouseEnter={() => setHoveredRoom(room)}
              onMouseLeave={() => setHoveredRoom(null)}
              onClick={() => onRoomClick?.(room)}
              className="cursor-pointer transition-opacity hover:opacity-95"
            >
              {/* Room Rectangle with subtle shadow */}
              <rect
                x={room.x}
                y={room.y}
                width={room.width}
                height={room.height}
                fill={ROOM_COLORS[room.category]}
                stroke={ROOM_STROKE_COLORS[room.category]}
                strokeWidth="1.5"
                rx="2"
                filter="url(#dropShadow)"
              />

              {/* Room Number - Responsive sizing */}
              <text
                x={room.x + room.width / 2}
                y={room.y + room.height / 2 - 2}
                textAnchor="middle"
                className="font-semibold fill-slate-700 pointer-events-none select-none"
                style={{ fontSize: `${labelFontSize}px`, fontFamily: 'system-ui, sans-serif' }}
              >
                {room.roomNumber}
              </text>
              
              {/* Room Name - Responsive sizing with proper truncation */}
              <text
                x={room.x + room.width / 2}
                y={room.y + room.height / 2 + labelFontSize}
                textAnchor="middle"
                className="fill-slate-500 pointer-events-none select-none"
                style={{ fontSize: `${subLabelFontSize}px`, fontFamily: 'system-ui, sans-serif' }}
              >
                {room.name.length > maxChars ? room.name.substring(0, maxChars) + '...' : room.name}
              </text>
            </g>
          );
        })}

        {/* Navigation Route Path - Thin, clean, professional */}
        {currentFloorRoute.length > 1 && (
          <g>
            {/* Route Shadow - Very subtle */}
            <path
              d={pathString}
              fill="none"
              stroke="#000000"
              strokeWidth="2"
              strokeOpacity="0.06"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Main Route Line - Thin and clean */}
            <path
              d={pathString}
              fill="none"
              stroke="#3B82F6"
              strokeWidth="1.5"
              strokeDasharray="6 2"
              strokeLinecap="round"
              strokeLinejoin="round"
              markerEnd="url(#arrowhead)"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="8"
                to="0"
                dur="1s"
                repeatCount="indefinite"
              />
            </path>

            {/* Highlight Current Segment - Slightly thicker */}
            {currentRoutePoint && nextRoutePoint && 
             currentRoutePoint.floor === viewport.floor && 
             nextRoutePoint.floor === viewport.floor && (
              <line
                x1={currentRoutePoint.x}
                y1={currentRoutePoint.y}
                x2={nextRoutePoint.x}
                y2={nextRoutePoint.y}
                stroke="#2563EB"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.4"
              />
            )}

            {/* Route Waypoints - Smaller, cleaner */}
            {currentFloorRoute.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="2"
                fill="#FFFFFF"
                stroke="#3B82F6"
                strokeWidth="1.2"
              />
            ))}
          </g>
        )}

        {/* Start Position Marker - Smaller, cleaner */}
        {route.path.length > 0 && route.path[0].floor === viewport.floor && (
          <g>
            <circle
              cx={route.path[0].x}
              cy={route.path[0].y}
              r="12"
              fill="#10B981"
              stroke="#047857"
              strokeWidth="2"
              filter="url(#dropShadow)"
            />
            <text
              x={route.path[0].x}
              y={route.path[0].y + 3}
              textAnchor="middle"
              className="font-bold fill-white pointer-events-none select-none"
              style={{ fontSize: '6px', fontFamily: 'system-ui, sans-serif', letterSpacing: '0.3px' }}
            >
              START
            </text>
          </g>
        )}

        {/* Destination Marker - Smaller, cleaner pin design */}
        {route.path.length > 0 && route.path[route.path.length - 1].floor === viewport.floor && (
          <g>
            <circle
              cx={route.path[route.path.length - 1].x}
              cy={route.path[route.path.length - 1].y}
              r="12"
              fill="#EF4444"
              stroke="#DC2626"
              strokeWidth="2"
              filter="url(#dropShadow)"
            />
            <circle
              cx={route.path[route.path.length - 1].x}
              cy={route.path[route.path.length - 1].y}
              r="7"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle
              cx={route.path[route.path.length - 1].x}
              cy={route.path[route.path.length - 1].y}
              r="3.5"
              fill="#FFFFFF"
            />
          </g>
        )}

        {/* User Position - Smaller, refined pulsing dot */}
        {userPosition.floor === viewport.floor && (
          <g>
            {/* Pulsing Circle - Subtle animation */}
            <circle
              cx={userPosition.x}
              cy={userPosition.y}
              r="15"
              fill="url(#userPulse)"
            >
              <animate
                attributeName="r"
                from="10"
                to="18"
                dur="1.8s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                from="0.6"
                to="0"
                dur="1.8s"
                repeatCount="indefinite"
              />
            </circle>

            {/* User Dot - Smaller */}
            <circle
              cx={userPosition.x}
              cy={userPosition.y}
              r="8"
              fill="#3B82F6"
              stroke="#FFFFFF"
              strokeWidth="2"
              filter="url(#dropShadow)"
            />

            {/* Direction Arrow - Smaller */}
            <g transform={`translate(${userPosition.x}, ${userPosition.y}) rotate(${userRotation})`}>
              <polygon
                points="0,-5 4,5 0,3 -4,5"
                fill="#FFFFFF"
              />
            </g>
          </g>
        )}
      </svg>

      {/* Room Tooltip - Smaller, cleaner */}
      <AnimatePresence>
        {hoveredRoom && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute top-3 left-3 bg-white rounded-md shadow-md border border-slate-200 p-2 pointer-events-none z-20"
          >
            <p className="text-xs font-semibold text-slate-900">{hoveredRoom.name}</p>
            <p className="text-[10px] text-slate-600">Room {hoveredRoom.roomNumber}</p>
            <p className="text-[10px] text-slate-500 capitalize">{hoveredRoom.type}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
