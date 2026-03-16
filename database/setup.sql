-- MUST CITT Indoor Navigation Database Setup
-- Database: must_citt_nav

-- Create database (run this separately if needed)
-- CREATE DATABASE must_citt_nav;

-- Connect to database
\c must_citt_nav;

-- Buildings table
CREATE TABLE IF NOT EXISTS buildings (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    address TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Floors table
CREATE TABLE IF NOT EXISTS floors (
    id SERIAL PRIMARY KEY,
    building_id INTEGER REFERENCES buildings(id) ON DELETE CASCADE,
    floor_number INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    map_image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(building_id, floor_number)
);

-- Rooms/Locations table
CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    room_number VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50), -- office, classroom, lab, restroom, etc.
    description TEXT,
    x_coordinate DECIMAL(10, 2),
    y_coordinate DECIMAL(10, 2),
    is_accessible BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(floor_id, room_number)
);

-- Beacons table (for indoor positioning)
CREATE TABLE IF NOT EXISTS beacons (
    id SERIAL PRIMARY KEY,
    uuid VARCHAR(255) NOT NULL,
    major INTEGER NOT NULL,
    minor INTEGER NOT NULL,
    floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    x_coordinate DECIMAL(10, 2),
    y_coordinate DECIMAL(10, 2),
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(uuid, major, minor)
);

-- Navigation paths table
CREATE TABLE IF NOT EXISTS navigation_paths (
    id SERIAL PRIMARY KEY,
    from_room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    to_room_id INTEGER REFERENCES rooms(id) ON DELETE CASCADE,
    distance DECIMAL(10, 2), -- in meters
    estimated_time INTEGER, -- in seconds
    path_data JSONB, -- stores waypoints as JSON
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- WiFi access points table (for WiFi-based positioning)
CREATE TABLE IF NOT EXISTS wifi_access_points (
    id SERIAL PRIMARY KEY,
    mac_address VARCHAR(17) UNIQUE NOT NULL,
    ssid VARCHAR(255),
    floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    x_coordinate DECIMAL(10, 2),
    y_coordinate DECIMAL(10, 2),
    signal_strength INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staircases table (for simplified staircase management)
CREATE TABLE IF NOT EXISTS staircases (
    id SERIAL PRIMARY KEY,
    floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    connects_to_floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    description TEXT,
    x_coordinate DECIMAL(10, 2),
    y_coordinate DECIMAL(10, 2),
    is_accessible BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data for CITT Building
INSERT INTO buildings (name, code, description, address) VALUES
('Centre for Innovation and Technology Transfer', 'CITT', 'MUST CITT Building - Indoor Navigation System', 'Mbeya University of Science & Technology')
ON CONFLICT (code) DO NOTHING;

-- Insert floors for CITT
INSERT INTO floors (building_id, floor_number, name) VALUES
((SELECT id FROM buildings WHERE code = 'CITT'), 0, 'Ground Floor'),
((SELECT id FROM buildings WHERE code = 'CITT'), 1, 'First Floor'),
((SELECT id FROM buildings WHERE code = 'CITT'), 2, 'Second Floor')
ON CONFLICT (building_id, floor_number) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_rooms_floor_id ON rooms(floor_id);
CREATE INDEX IF NOT EXISTS idx_beacons_floor_id ON beacons(floor_id);
CREATE INDEX IF NOT EXISTS idx_navigation_paths_from ON navigation_paths(from_room_id);
CREATE INDEX IF NOT EXISTS idx_navigation_paths_to ON navigation_paths(to_room_id);
CREATE INDEX IF NOT EXISTS idx_wifi_floor_id ON wifi_access_points(floor_id);
CREATE INDEX IF NOT EXISTS idx_staircases_floor_id ON staircases(floor_id);
CREATE INDEX IF NOT EXISTS idx_staircases_connects_to ON staircases(connects_to_floor_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to update updated_at automatically
CREATE TRIGGER update_buildings_updated_at BEFORE UPDATE ON buildings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_floors_updated_at BEFORE UPDATE ON floors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rooms_updated_at BEFORE UPDATE ON rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_beacons_updated_at BEFORE UPDATE ON beacons
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_navigation_paths_updated_at BEFORE UPDATE ON navigation_paths
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_wifi_access_points_updated_at BEFORE UPDATE ON wifi_access_points
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_staircases_updated_at BEFORE UPDATE ON staircases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
