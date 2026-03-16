import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'must_citt_nav',
});

async function fixNavigation() {
  const client = await pool.connect();
  
  try {
    console.log('🔍 Checking database structure...\n');
    
    // Check if entrances table exists
    const entrancesTableCheck = a