// Indoor Positioning Service - Hybrid Mode (Simulated + Real-time)
// Automatically switches between simulated and real-time positioning

export type PositioningMode = "simulated" | "beacon" | "wifi" | "hybrid";

export interface Position {
  x: number;
  y: number;
  floor: number;
  accuracy: number; // meters
  timestamp: number;
}

export interface BeaconSignal {
  uuid: string;
  major: number;
  minor: number;
  rssi: number; // signal strength
  distance: number; // estimated distance in meters
}

export interface WiFiSignal {
  mac_address: string;
  ssid: string;
  rssi: number;
  frequency: number;
}

class PositioningService {
  private mode: PositioningMode = "simulated";
  private beaconsAvailable = false;
  private wifiAvailable = false;
  private currentPosition: Position | null = null;

  // Check if real-time positioning is available
  async checkAvailability(): Promise<PositioningMode> {
    // Check for Bluetooth (Beacons)
    if ('bluetooth' in navigator) {
      this.beaconsAvailable = true;
    }

    // Check for WiFi scanning (limited browser support)
    // Most browsers don't expose WiFi scanning for security
    this.wifiAvailable = false;

    // Determine mode
    if (this.beaconsAvailable || this.wifiAvailable) {
      this.mode = "hybrid"; // Can use both
    } else {
      this.mode = "simulated"; // Fallback to simulated
    }

    return this.mode;
  }

  // Scan for nearby beacons
  async scanBeacons(): Promise<BeaconSignal[]> {
    if (!this.beaconsAvailable) return [];

    try {
      // Request Bluetooth device
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service']
      });

      // In real implementation, scan for iBeacon/Eddystone signals
      // For now, return empty array (will be implemented with actual beacons)
      return [];
    } catch (error) {
      console.warn("Beacon scanning failed:", error);
      return [];
    }
  }

  // Calculate position from beacon signals (Trilateration)
  calculatePositionFromBeacons(
    signals: BeaconSignal[], 
    beaconLocations: Array<{ uuid: string; major: number; minor: number; x: number; y: number; floor: number }>
  ): Position | null {
    if (signals.length < 3) return null; // Need at least 3 beacons

    // Simple weighted average based on signal strength
    let totalWeight = 0;
    let weightedX = 0;
    let weightedY = 0;
    let floor = 0;

    signals.forEach(signal => {
      const beacon = beaconLocations.find(
        b => b.uuid === signal.uuid && b.major === signal.major && b.minor === signal.minor
      );
      
      if (beacon) {
        // Weight based on signal strength (closer = stronger signal = more weight)
        const weight = 1 / (signal.distance + 0.1);
        weightedX += beacon.x * weight;
        weightedY += beacon.y * weight;
        totalWeight += weight;
        floor = beacon.floor;
      }
    });

    if (totalWeight === 0) return null;

    return {
      x: weightedX / totalWeight,
      y: weightedY / totalWeight,
      floor,
      accuracy: 2, // ~2 meters accuracy with beacons
      timestamp: Date.now()
    };
  }

  // Get current position (hybrid mode)
  async getCurrentPosition(
    beaconLocations?: Array<{ uuid: string; major: number; minor: number; x: number; y: number; floor: number }>,
    simulatedPosition?: Position
  ): Promise<Position | null> {
    // Try real-time positioning first
    if (this.mode === "hybrid" || this.mode === "beacon") {
      const beaconSignals = await this.scanBeacons();
      
      if (beaconSignals.length >= 3 && beaconLocations) {
        const position = this.calculatePositionFromBeacons(beaconSignals, beaconLocations);
        if (position) {
          this.currentPosition = position;
          return position;
        }
      }
    }

    // Fallback to simulated position
    if (simulatedPosition) {
      this.currentPosition = simulatedPosition;
      return simulatedPosition;
    }

    return this.currentPosition;
  }

  // Get current mode
  getMode(): PositioningMode {
    return this.mode;
  }

  // Check if real-time positioning is active
  isRealTimeActive(): boolean {
    return this.beaconsAvailable || this.wifiAvailable;
  }
}

export const positioningService = new PositioningService();
