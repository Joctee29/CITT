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

async function createStaircasesTable() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Creating staircases table...');
    
    // Create staircases table
    await client.query(`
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
    `);
    
    console.log('✅ Staircases table created successfully!');
    
    // Create indexes
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_staircases_floor_id ON staircases(floor_id);
    `);
    
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_staircases_connects_to ON staircases(connects_to_floor_id);
    `);
    
    console.log('✅ Indexes created successfully!');
    
    // Create trigger
    await client.query(`
      DO $$ 
      BEGIN
        IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
          DROP TRIGGER IF EXISTS update_staircases_updated_at ON staircases;
          CREATE TRIGGER update_staircases_updated_at BEFORE UPDATE ON staircases
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);
    
    console.log('✅ Trigger created successfully!');
    console.log('🎉 All done! Staircases table is ready to use.');
    
  } catch (error) {
    console.error('❌ Error creating staircases table:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

createStaircasesTable();
