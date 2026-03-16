import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'must_citt_nav',
});

async function createEntrancesTable() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Creating entrances table...');
    
    // Create entrances table
    await client.query(`
      CREATE TABLE IF NOT EXISTS entrances (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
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
    `);
    
    console.log('✅ Entrances table created successfully!');
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_entrances_floor_id ON entrances(floor_id);
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_entrances_near_room_id ON entrances(near_room_id);
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_entrances_type ON entrances(type);
    `);
    
    console.log('✅ Indexes created successfully!');
    
    // Create trigger
    await client.query(`
      DO $$ 
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
          DROP TRIGGER IF EXISTS update_entrances_updated_at ON entrances;
          CREATE TRIGGER update_entrances_updated_at BEFORE UPDATE ON entrances
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);
    
    console.log('✅ Trigger created successfully!');
    console.log('🎉 All done! Entrances table is ready to use.');
    
  } catch (error) {
    console.error('❌ Error creating entrances table:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

createEntrancesTable();
