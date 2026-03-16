// Professional Map Rendering Utilities

import { MapRoom, MapBounds, NavigationRoute } from '@/types/mapTypes';
import { NavigationStep } from '@/services/navigation';

export class MapRenderer {
  /**
   * Apply intelligent layout to prevent room overlapping
   * Uses force-directed layout with collision detection
   */
  static applyIntelligentLayout(rooms: MapRoom[]): MapRoom[] {
    if (rooms.length === 0) return rooms;

    // Create a copy to avoid mutating original
    const layoutedRooms = rooms.map(room => ({ ...room }));

    // Detect and resolve overlaps
    const hasOverlap = (r1: MapRoom, r2: MapRoom): boolean => {
      return !(
        r1.x + r1.width < r2.x ||
        r2.x + r2.width < r1.x ||
        r1.y + r1.height < r2.y ||
        r2.y + r2.height < r1.y
      );
    };

    // Group rooms by approximate position to create logical clusters
    const CLUSTER_THRESHOLD = 30;
    const clusters: MapRoom[][] = [];
    
    layoutedRooms.forEach(room => {
      let addedToCluster = false;
      for (const cluster of clusters) {
        const avgX = cluster.reduce((sum, r) => sum + r.x, 0) / cluster.length;
        const avgY = cluster.reduce((sum, r) => sum + r.y, 0) / cluster.length;
        
        if (Math.abs(room.x - avgX) < CLUSTER_THRESHOLD && 
            Math.abs(room.y - avgY) < CLUSTER_THRESHOLD) {
          cluster.push(room);
          addedToCluster = true;
          break;
        }
      }
      
      if (!addedToCluster) {
        clusters.push([room]);
      }
    });

    // Layout each cluster separately
    clusters.forEach(cluster => {
      if (cluster.length === 1) return;

      // Sort by original position to maintain relative order
      cluster.sort((a, b) => {
        const distA = Math.sqrt(a.x * a.x + a.y * a.y);
        const distB = Math.sqrt(b.x * b.x + b.y * b.y);
        return distA - distB;
      });

      // Calculate cluster center
      const centerX = cluster.reduce((sum, r) => sum + r.x, 0) / cluster.length;
      const centerY = cluster.reduce((sum, r) => sum + r.y, 0) / cluster.length;

      // Arrange rooms in a grid pattern around center
      const cols = Math.ceil(Math.sqrt(cluster.length));
      const SPACING = 15;

      cluster.forEach((room, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        
        // Calculate position with spacing
        const offsetX = (col - (cols - 1) / 2) * (room.width + SPACING);
        const offsetY = (row - (Math.ceil(cluster.length / cols) - 1) / 2) * (room.height + SPACING);
        
        room.x = centerX + offsetX;
        room.y = centerY + offsetY;
      });
    });

    // Final pass: resolve any remaining overlaps with simple separation
    const MAX_ITERATIONS = 50;
    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
      let hadOverlap = false;

      for (let i = 0; i < layoutedRooms.length; i++) {
        for (let j = i + 1; j < layoutedRooms.length; j++) {
          const r1 = layoutedRooms[i];
          const r2 = layoutedRooms[j];

          if (hasOverlap(r1, r2)) {
            hadOverlap = true;

            // Calculate separation vector
            const centerX1 = r1.x + r1.width / 2;
            const centerY1 = r1.y + r1.height / 2;
            const centerX2 = r2.x + r2.width / 2;
            const centerY2 = r2.y + r2.height / 2;

            const dx = centerX2 - centerX1;
            const dy = centerY2 - centerY1;
            const distance = Math.sqrt(dx * dx + dy * dy) || 1;

            // Minimum separation distance
            const minDist = (r1.width + r2.width) / 2 + 10;

            // Push apart
            const pushX = (dx / distance) * (minDist - distance) / 2;
            const pushY = (dy / distance) * (minDist - distance) / 2;

            r1.x -= pushX;
            r1.y -= pushY;
            r2.x += pushX;
            r2.y += pushY;
          }
        }
      }

      if (!hadOverlap) break;
    }

    return layoutedRooms;
  }

  /**
   * Calculate map bounds from rooms and navigation nodes
   */
  static calculateBounds(rooms: MapRoom[], padding: number = 50): MapBounds {
    if (rooms.length === 0) {
      return { minX: 0, maxX: 1000, minY: 0, maxY: 1000 };
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    rooms.forEach(room => {
      minX = Math.min(minX, room.x);
      maxX = Math.max(maxX, room.x + room.width);
      minY = Math.min(minY, room.y);
      maxY = Math.max(maxY, room.y + room.height);
    });

    return {
      minX: minX - padding,
      maxX: maxX + padding,
      minY: minY - padding,
      maxY: maxY + padding,
    };
  }

  /**
   * Convert navigation steps to route path
   */
  static convertStepsToRoute(steps: NavigationStep[]): NavigationRoute {
    const path = steps.map(step => ({
      x: step.x,
      y: step.y,
      floor: step.floor,
    }));

    const instructions = steps.map((step, index) => ({
      step: index + 1,
      instruction: step.instruction,
      distance: 0, // Calculate from coordinates if needed
      floor: step.floor,
      position: { x: step.x, y: step.y },
      type: step.isFloorChange ? 'stairs_up' : 'straight' as const,
    }));

    // Calculate total distance
    let totalDistance = 0;
    for (let i = 0; i < path.length - 1; i++) {
      const dx = path[i + 1].x - path[i].x;
      const dy = path[i + 1].y - path[i].y;
      totalDistance += Math.sqrt(dx * dx + dy * dy);
    }

    return {
      path,
      distance: totalDistance,
      estimatedTime: Math.ceil(totalDistance / 1.4), // Average walking speed 1.4 m/s
      instructions,
    };
  }

  /**
   * Generate SVG path string from route points
   */
  static generatePathString(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    
    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    
    return path;
  }

  /**
   * Generate smooth curved path using quadratic bezier curves
   */
  static generateSmoothPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    if (points.length === 2) {
      return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
    }

    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length - 1; i++) {
      const current = points[i];
      const next = points[i + 1];
      const controlX = current.x;
      const controlY = current.y;
      const endX = (current.x + next.x) / 2;
      const endY = (current.y + next.y) / 2;
      
      path += ` Q ${controlX} ${controlY}, ${endX} ${endY}`;
    }
    
    // Add final point
    const last = points[points.length - 1];
    const secondLast = points[points.length - 2];
    path += ` Q ${secondLast.x} ${secondLast.y}, ${last.x} ${last.y}`;
    
    return path;
  }

  /**
   * Calculate angle between two points (for arrow rotation)
   */
  static calculateAngle(from: { x: number; y: number }, to: { x: number; y: number }): number {
    return Math.atan2(to.y - from.y, to.x - from.x) * (180 / Math.PI);
  }

  /**
   * Check if point is inside room bounds
   */
  static isPointInRoom(point: { x: number; y: number }, room: MapRoom): boolean {
    return (
      point.x >= room.x &&
      point.x <= room.x + room.width &&
      point.y >= room.y &&
      point.y <= room.y + room.height
    );
  }

  /**
   * Find room at given coordinates
   */
  static findRoomAtPoint(point: { x: number; y: number }, rooms: MapRoom[]): MapRoom | null {
    return rooms.find(room => this.isPointInRoom(point, room)) || null;
  }

  /**
   * Calculate distance between two points
   */
  static calculateDistance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Format distance for display
   */
  static formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 100)} cm`;
    } else if (distance < 1000) {
      return `${Math.round(distance)} m`;
    } else {
      return `${(distance / 1000).toFixed(1)} km`;
    }
  }

  /**
   * Format time for display
   */
  static formatTime(seconds: number): string {
    if (seconds < 60) {
      return `${Math.round(seconds)} sec`;
    } else {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return remainingSeconds > 0 
        ? `${minutes} min ${Math.round(remainingSeconds)} sec`
        : `${minutes} min`;
    }
  }
}
