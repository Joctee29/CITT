import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'must_citt_nav',
  password: '@Jctnftr01',
  port: 5432,
});

async function checkDuplicates() {
  try {
    const result = await pool.query(`
      SELECT s.id, s.name, 
             f1.name as current_floor, 
             f1.floor_number as current_floor_num,
             f2.name as connects_to_floor, 
             f2.floor_number as connects_to_floor_num,
             CASE 
               WHEN f2.floor_number > f1.floor_number THEN 'UPWARD ↑'
               WHEN f2.floor_number < f1.floor_number THEN 'DOWNWARD ↓'
               ELSE 'SAME FLOOR'
             END as direction
      FROM staircases s
      JOIN floors f1 ON s.floor_id = f1.id
      JOIN floors f2 ON s.connects_to_floor_id = f2.id
      ORDER BY f1.floor_number, f2.floor_number
    `);

    console.log('\n=== CURRENT STAIRCASES IN DATABASE ===\n');
    console.table(result.rows);

    // Find duplicates (downward connections)
    const downward = result.rows.filter(s => s.direction === 'DOWNWARD ↓');
    console.log(`\n=== DUPLICATE STAIRCASES (${downward.length}) ===`);
    console.log('These should be deleted:\n');
    console.table(downward);

    // Delete duplicates
    console.log('\n=== DELETING DUPLICATES ===\n');
    for (const staircase of downward) {
      await pool.query('DELETE FROM staircases WHERE id = $1', [staircase.id]);
      console.log(`✓ Deleted: ${staircase.name} (${staircase.current_floor} → ${staircase.connects_to_floor})`);
    }

    // Show remaining staircases
    const remaining = await pool.query(`
      SELECT s.id, s.name, 
             f1.name as current_floor, 
             f1.floor_number as current_floor_num,
             f2.name as connects_to_floor, 
             f2.floor_number as connects_to_floor_num,
             CASE 
               WHEN f2.floor_number > f1.floor_number THEN 'UPWARD ↑'
               WHEN f2.floor_number < f1.floor_number THEN 'DOWNWARD ↓'
               ELSE 'SAME FLOOR'
             END as direction
      FROM staircases s
      JOIN floors f1 ON s.floor_id = f1.id
      JOIN floors f2 ON s.connects_to_floor_id = f2.id
      ORDER BY f1.floor_number, f2.floor_number
    `);

    console.log('\n=== REMAINING STAIRCASES ===\n');
    console.table(remaining.rows);
    console.log('\n✓ Duplicates removed successfully!');
    console.log('✓ Bidirectional connections will be created automatically by navigation system.');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

checkDuplicates();
