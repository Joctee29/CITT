-- Add Staircases table if it doesn't exist
-- This is safe to run multiple times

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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_staircases_floor_id ON staircases(floor_id);
CREATE INDEX IF NOT EXISTS idx_staircases_connects_to ON staircases(connects_to_floor_id);

-- Add trigger to update updated_at automatically (only if function exists)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        DROP TRIGGER IF EXISTS update_staircases_updated_at ON staircases;
        CREATE TRIGGER update_staircases_updated_at BEFORE UPDATE ON staircases
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Success message
SELECT 'Staircases table created/verified successfully!' as status;
