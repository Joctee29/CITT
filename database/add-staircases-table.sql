-- Add Staircases table for simplified staircase management
-- Run this to add staircases table to existing database

\c must_citt_nav;

-- Staircases table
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

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_staircases_floor_id ON staircases(floor_id);
CREATE INDEX IF NOT EXISTS idx_staircases_connects_to ON staircases(connects_to_floor_id);

-- Add trigger to update updated_at automatically
CREATE TRIGGER update_staircases_updated_at BEFORE UPDATE ON staircases
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample staircases for CITT building
INSERT INTO staircases (floor_id, name, connects_to_floor_id, description, x_coordinate, y_coordinate) VALUES
-- Ground floor to First floor
((SELECT id FROM floors WHERE floor_number = 0 AND building_id = (SELECT id FROM buildings WHERE code = 'CITT')), 
 'Main Staircase', 
 (SELECT id FROM floors WHERE floor_number = 1 AND building_id = (SELECT id FROM buildings WHERE code = 'CITT')),
 'Main staircase connecting Ground Floor to First Floor',
 50, 50),

-- First floor to Second floor
((SELECT id FROM floors WHERE floor_number = 1 AND building_id = (SELECT id FROM buildings WHERE code = 'CITT')), 
 'Main Staircase', 
 (SELECT id FROM floors WHERE floor_number = 2 AND building_id = (SELECT id FROM buildings WHERE code = 'CITT')),
 'Main staircase connecting First Floor to Second Floor',
 50, 50);
