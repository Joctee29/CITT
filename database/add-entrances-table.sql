-- Add entrances table to the database
-- This table stores building entrances for navigation

\c must_citt_nav;

-- Create entrances table
CREATE TABLE IF NOT EXISTS entrances (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) DEFAULT 'main', -- main, side, emergency, etc.
    floor_id INTEGER REFERENCES floors(id) ON DELETE CASCADE,
    near_room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
    description TEXT,
    x_coordinate DECIMAL(10, 2),
    y_coordinate DECIMAL(10, 2),
    is_main_entrance BOOLEAN DEFAULT false,
    is_accessible BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_entrances_floor_id ON entrances(floor_id);
CREATE INDEX IF NOT EXISTS idx_entrances_main ON entrances(is_main_entrance);

-- Add trigger for updated_at
CREATE TRIGGER update_entrances_updated_at BEFORE UPDATE ON entrances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample entrance for CITT Building Ground Floor
INSERT INTO entrances (name, type, floor_id, description, x_coordinate, y_coordinate, is_main_entrance, is_accessible)
VALUES 
    ('Main Entrance', 'main', 
     (SELECT id FROM floors WHERE building_id = (SELECT id FROM buildings WHERE code = 'CITT') AND floor_number = 0),
     'Main entrance to CITT Building', 
     50, 95, 
     true, true)
ON CONFLICT DO NOTHING;

COMMENT ON TABLE entrances IS 'Building entrances for navigation starting points';
