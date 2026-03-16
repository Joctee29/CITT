import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool, { query } from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const result = await query('SELECT NOW()');
    res.json({ 
      status: 'ok', 
      database: 'connected',
      timestamp: result.rows[0].now 
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      database: 'disconnected',
      error: error.message 
    });
  }
});

// Get all buildings
app.get('/api/buildings', async (req, res) => {
  try {
    const result = await query('SELECT * FROM buildings ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get floors for a building
app.get('/api/buildings/:buildingId/floors', async (req, res) => {
  try {
    const { buildingId } = req.params;
    const result = await query(
      'SELECT * FROM floors WHERE building_id = $1 ORDER BY floor_number',
      [buildingId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get rooms for a floor
app.get('/api/floors/:floorId/rooms', async (req, res) => {
  try {
    const { floorId } = req.params;
    const result = await query(
      'SELECT * FROM rooms WHERE floor_id = $1 AND is_accessible = true ORDER BY room_number',
      [floorId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get entrances for a floor
app.get('/api/floors/:floorId/entrances', async (req, res) => {
  try {
    const { floorId } = req.params;
    const result = await query(
      'SELECT * FROM entrances WHERE floor_id = $1 AND is_accessible = true ORDER BY name',
      [floorId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get staircases for a floor
app.get('/api/floors/:floorId/staircases', async (req, res) => {
  try {
    const { floorId } = req.params;
    const result = await query(
      'SELECT * FROM staircases WHERE floor_id = $1 AND is_accessible = true ORDER BY name',
      [floorId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get navigation path between two rooms
app.get('/api/navigation/:fromRoomId/:toRoomId', async (req, res) => {
  try {
    const { fromRoomId, toRoomId } = req.params;
    const result = await query(
      'SELECT * FROM navigation_paths WHERE from_room_id = $1 AND to_room_id = $2',
      [fromRoomId, toRoomId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Navigation path not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get beacons for a floor
app.get('/api/floors/:floorId/beacons', async (req, res) => {
  try {
    const { floorId } = req.params;
    const result = await query(
      'SELECT * FROM beacons WHERE floor_id = $1 AND is_active = true',
      [floorId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get WiFi access points for a floor
app.get('/api/floors/:floorId/wifi', async (req, res) => {
  try {
    const { floorId } = req.params;
    const result = await query(
      'SELECT * FROM wifi_access_points WHERE floor_id = $1 AND is_active = true',
      [floorId]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a new room
app.post('/api/rooms', async (req, res) => {
  try {
    const { floor_id, room_number, name, type, description, x_coordinate, y_coordinate } = req.body;
    const result = await query(
      `INSERT INTO rooms (floor_id, room_number, name, type, description, x_coordinate, y_coordinate)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [floor_id, room_number, name, type, description, x_coordinate, y_coordinate]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ ADMIN API ENDPOINTS ============

// Dashboard stats
app.get('/api/admin/buildings/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM buildings');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/floors/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM floors');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/rooms/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM rooms');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/beacons/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM beacons');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/wifi/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM wifi_access_points');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/paths/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM navigation_paths');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/staircases/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM staircases');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Buildings CRUD
app.get('/api/admin/buildings', async (req, res) => {
  try {
    const result = await query('SELECT * FROM buildings ORDER BY name');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/buildings', async (req, res) => {
  try {
    const { name, code, description, address, latitude, longitude } = req.body;
    const result = await query(
      `INSERT INTO buildings (name, code, description, address, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, code, description, address, latitude || null, longitude || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/buildings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, description, address, latitude, longitude } = req.body;
    const result = await query(
      `UPDATE buildings 
       SET name = $1, code = $2, description = $3, address = $4, latitude = $5, longitude = $6
       WHERE id = $7 RETURNING *`,
      [name, code, description, address, latitude || null, longitude || null, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/buildings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM buildings WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Floors CRUD
app.get('/api/admin/floors', async (req, res) => {
  try {
    const result = await query(`
      SELECT f.*, b.name as building_name 
      FROM floors f 
      JOIN buildings b ON f.building_id = b.id 
      ORDER BY b.name, f.floor_number
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/floors', async (req, res) => {
  try {
    const { building_id, floor_number, name, map_image_url } = req.body;
    const result = await query(
      `INSERT INTO floors (building_id, floor_number, name, map_image_url)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [building_id, floor_number, name, map_image_url || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/floors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { building_id, floor_number, name, map_image_url } = req.body;
    const result = await query(
      `UPDATE floors 
       SET building_id = $1, floor_number = $2, name = $3, map_image_url = $4
       WHERE id = $5 RETURNING *`,
      [building_id, floor_number, name, map_image_url || null, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/floors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM floors WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Rooms CRUD
app.get('/api/admin/rooms', async (req, res) => {
  try {
    const result = await query(`
      SELECT r.*, f.name as floor_name, b.name as building_name
      FROM rooms r
      JOIN floors f ON r.floor_id = f.id
      JOIN buildings b ON f.building_id = b.id
      ORDER BY b.name, f.floor_number, r.room_number
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/rooms', async (req, res) => {
  try {
    const { floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible } = req.body;
    const result = await query(
      `INSERT INTO rooms (floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [floor_id, room_number, name, type, description, x_coordinate || null, y_coordinate || null, is_accessible !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/rooms/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible } = req.body;
    const result = await query(
      `UPDATE rooms 
       SET floor_id = $1, room_number = $2, name = $3, type = $4, description = $5, 
           x_coordinate = $6, y_coordinate = $7, is_accessible = $8
       WHERE id = $9 RETURNING *`,
      [floor_id, room_number, name, type, description, x_coordinate || null, y_coordinate || null, is_accessible !== false, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/rooms/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM rooms WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Beacons CRUD
app.get('/api/admin/beacons', async (req, res) => {
  try {
    const result = await query(`
      SELECT b.*, f.name as floor_name, bld.name as building_name
      FROM beacons b
      JOIN floors f ON b.floor_id = f.id
      JOIN buildings bld ON f.building_id = bld.id
      ORDER BY bld.name, f.floor_number
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/beacons', async (req, res) => {
  try {
    const { uuid, major, minor, floor_id, x_coordinate, y_coordinate, description, is_active } = req.body;
    const result = await query(
      `INSERT INTO beacons (uuid, major, minor, floor_id, x_coordinate, y_coordinate, description, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [uuid, major, minor, floor_id, x_coordinate || null, y_coordinate || null, description, is_active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/beacons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { uuid, major, minor, floor_id, x_coordinate, y_coordinate, description, is_active } = req.body;
    const result = await query(
      `UPDATE beacons 
       SET uuid = $1, major = $2, minor = $3, floor_id = $4, x_coordinate = $5, 
           y_coordinate = $6, description = $7, is_active = $8
       WHERE id = $9 RETURNING *`,
      [uuid, major, minor, floor_id, x_coordinate || null, y_coordinate || null, description, is_active !== false, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/beacons/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM beacons WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WiFi Access Points CRUD
app.get('/api/admin/wifi', async (req, res) => {
  try {
    const result = await query(`
      SELECT w.*, f.name as floor_name, b.name as building_name
      FROM wifi_access_points w
      JOIN floors f ON w.floor_id = f.id
      JOIN buildings b ON f.building_id = b.id
      ORDER BY b.name, f.floor_number
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/wifi', async (req, res) => {
  try {
    const { mac_address, ssid, floor_id, x_coordinate, y_coordinate, signal_strength, is_active } = req.body;
    const result = await query(
      `INSERT INTO wifi_access_points (mac_address, ssid, floor_id, x_coordinate, y_coordinate, signal_strength, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [mac_address, ssid, floor_id, x_coordinate || null, y_coordinate || null, signal_strength || null, is_active !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/wifi/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { mac_address, ssid, floor_id, x_coordinate, y_coordinate, signal_strength, is_active } = req.body;
    const result = await query(
      `UPDATE wifi_access_points 
       SET mac_address = $1, ssid = $2, floor_id = $3, x_coordinate = $4, 
           y_coordinate = $5, signal_strength = $6, is_active = $7
       WHERE id = $8 RETURNING *`,
      [mac_address, ssid, floor_id, x_coordinate || null, y_coordinate || null, signal_strength || null, is_active !== false, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/wifi/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM wifi_access_points WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Navigation Paths CRUD
app.get('/api/admin/paths', async (req, res) => {
  try {
    const result = await query(`
      SELECT np.*, 
             r1.name as from_room_name, r1.room_number as from_room_number,
             r2.name as to_room_name, r2.room_number as to_room_number
      FROM navigation_paths np
      JOIN rooms r1 ON np.from_room_id = r1.id
      JOIN rooms r2 ON np.to_room_id = r2.id
      ORDER BY r1.room_number, r2.room_number
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/paths', async (req, res) => {
  try {
    const { from_room_id, to_room_id, distance, estimated_time, path_data } = req.body;
    const result = await query(
      `INSERT INTO navigation_paths (from_room_id, to_room_id, distance, estimated_time, path_data)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [from_room_id, to_room_id, distance || null, estimated_time || null, path_data || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/paths/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { from_room_id, to_room_id, distance, estimated_time, path_data } = req.body;
    const result = await query(
      `UPDATE navigation_paths 
       SET from_room_id = $1, to_room_id = $2, distance = $3, estimated_time = $4, path_data = $5
       WHERE id = $6 RETURNING *`,
      [from_room_id, to_room_id, distance || null, estimated_time || null, path_data || null, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/paths/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM navigation_paths WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Staircases CRUD
app.get('/api/admin/staircases', async (req, res) => {
  try {
    const result = await query(`
      SELECT s.*, 
             f1.name as floor_name, 
             f1.floor_number as floor_number,
             f2.name as connects_to_floor_name,
             f2.floor_number as connects_to_floor_number,
             b.name as building_name
      FROM staircases s
      JOIN floors f1 ON s.floor_id = f1.id
      JOIN floors f2 ON s.connects_to_floor_id = f2.id
      JOIN buildings b ON f1.building_id = b.id
      ORDER BY b.name, f1.floor_number, s.name
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove duplicate staircases (keep only upward connections)
app.post('/api/admin/staircases/remove-duplicates', async (req, res) => {
  try {
    // Get all staircases with floor information
    const allStaircases = await query(`
      SELECT s.id, s.name, 
             f1.floor_number as current_floor_num,
             f2.floor_number as connects_to_floor_num
      FROM staircases s
      JOIN floors f1 ON s.floor_id = f1.id
      JOIN floors f2 ON s.connects_to_floor_id = f2.id
    `);

    // Find downward staircases to delete
    const toDelete = allStaircases.rows.filter(s => 
      s.connects_to_floor_num < s.current_floor_num
    );

    // Delete downward staircases
    for (const staircase of toDelete) {
      await query('DELETE FROM staircases WHERE id = $1', [staircase.id]);
    }

    res.json({ 
      success: true, 
      deleted: toDelete.length,
      message: `Deleted ${toDelete.length} duplicate staircases. Bidirectional connections will be created automatically.`
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/staircases', async (req, res) => {
  try {
    const { floor_id, name, connects_to_floor_id, description, x_coordinate, y_coordinate, is_accessible } = req.body;
    const result = await query(
      `INSERT INTO staircases (floor_id, name, connects_to_floor_id, description, x_coordinate, y_coordinate, is_accessible)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [floor_id, name, connects_to_floor_id, description, x_coordinate || null, y_coordinate || null, is_accessible !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/staircases/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { floor_id, name, connects_to_floor_id, description, x_coordinate, y_coordinate, is_accessible } = req.body;
    const result = await query(
      `UPDATE staircases 
       SET floor_id = $1, name = $2, connects_to_floor_id = $3, description = $4, 
           x_coordinate = $5, y_coordinate = $6, is_accessible = $7
       WHERE id = $8 RETURNING *`,
      [floor_id, name, connects_to_floor_id, description, x_coordinate || null, y_coordinate || null, is_accessible !== false, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/staircases/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM staircases WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Entrances CRUD
app.get('/api/admin/entrances/count', async (req, res) => {
  try {
    const result = await query('SELECT COUNT(*) as count FROM entrances');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/entrances', async (req, res) => {
  try {
    const result = await query(`
      SELECT e.*, 
             f.name as floor_name,
             r.name as near_room_name,
             r.room_number as near_room_number,
             b.name as building_name
      FROM entrances e
      JOIN floors f ON e.floor_id = f.id
      LEFT JOIN rooms r ON e.near_room_id = r.id
      JOIN buildings b ON f.building_id = b.id
      ORDER BY b.name, f.floor_number, e.name
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/entrances', async (req, res) => {
  try {
    const { name, type, floor_id, near_room_id, description, x_coordinate, y_coordinate, is_main_entrance, is_accessible } = req.body;
    const result = await query(
      `INSERT INTO entrances (name, type, floor_id, near_room_id, description, x_coordinate, y_coordinate, is_main_entrance, is_accessible)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [name, type, floor_id, near_room_id || null, description, x_coordinate || null, y_coordinate || null, is_main_entrance !== false, is_accessible !== false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/admin/entrances/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, floor_id, near_room_id, description, x_coordinate, y_coordinate, is_main_entrance, is_accessible } = req.body;
    const result = await query(
      `UPDATE entrances 
       SET name = $1, type = $2, floor_id = $3, near_room_id = $4, description = $5, 
           x_coordinate = $6, y_coordinate = $7, is_main_entrance = $8, is_accessible = $9
       WHERE id = $10 RETURNING *`,
      [name, type, floor_id, near_room_id || null, description, x_coordinate || null, y_coordinate || null, is_main_entrance !== false, is_accessible !== false, id]
    );
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/entrances/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM entrances WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  pool.end(() => {
    console.log('Database pool closed');
  });
});
