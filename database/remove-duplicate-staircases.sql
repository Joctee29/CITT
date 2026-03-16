-- Remove duplicate staircases from database
-- Keep only ONE staircase per connection (upward direction)
-- Bidirectional connections are created automatically by the navigation system

\c must_citt_nav;

-- Show current staircases before deletion
SELECT 
    s.id,
    s.name,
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
ORDER BY f1.floor_number, f2.floor_number;

-- Delete DOWNWARD staircases (keep only UPWARD ones)
-- The navigation system will create bidirectional connections automatically

-- Delete DOWN STAIRS that goes from GROUND FLOOR to BASEMENT (downward)
DELETE FROM staircases
WHERE name LIKE '%DOWN%STAIR%'
AND floor_id IN (SELECT id FROM floors WHERE floor_number = 0)
AND connects_to_floor_id IN (SELECT id FROM floors WHERE floor_number = -1);

-- Delete MIDDLE STAIRS that goes from FIRST FLOOR to GROUND FLOOR (downward)
DELETE FROM staircases
WHERE name LIKE '%MIDDLE%STAIR%'
AND floor_id IN (SELECT id FROM floors WHERE floor_number = 1)
AND connects_to_floor_id IN (SELECT id FROM floors WHERE floor_number = 0);

-- Delete UP STAIRS that goes from SECOND FLOOR to FIRST FLOOR (downward)
DELETE FROM staircases
WHERE name LIKE '%UP%STAIR%'
AND floor_id IN (SELECT id FROM floors WHERE floor_number = 2)
AND connects_to_floor_id IN (SELECT id FROM floors WHERE floor_number = 1);

-- Show remaining staircases after deletion
SELECT 
    s.id,
    s.name,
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
ORDER BY f1.floor_number, f2.floor_number;

-- Expected result: 3 staircases (all UPWARD)
-- 1. DOWN STARES: BASEMENT → GROUND FLOOR
-- 2. MIDDLE STAIRES: GROUND FLOOR → FIRST FLOOR
-- 3. UP STAIRS: FIRST FLOOR → SECOND FLOOR
