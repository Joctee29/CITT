// Layout Engine - Prevents room overlapping and ensures proper spatial distribution

import { MapRoom } from '@/types/mapTypes';

export class LayoutEngine {
  /**
   * Detect if two rooms overlap
   */
  static roomsOverlap(room1: MapRoom, room2: MapRoom): boolean {
    return !(
      room1.x + room1.width < room2.x ||
      room2.x + room2.width < room1.x ||
      room1.y + room1.height < room2.y ||
      room2.y + room2.height < room1.y
    );
  }

  /**
   * Find all overlapping rooms on a floor
   */
 