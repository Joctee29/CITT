-- Fix staircase connections to go DOWNSTAIRS instead of UPSTAIRS
-- Run this to fix the staircase configuration

\c must_citt_nav;

-- First, let's see what we have
SELECT 
    s.id,
    s.name,
    f1.floor_number as current_floor,
    f2.floor_number as connects_to_floor,
    s.x_coordinate,
    s.y_coordinate
FROM staircases s
JOIN floors f1 ON s.floor_id = f1.id
JOIN floors f2 ON s.connects_to_floor_id = f2.id
ORDER BY f1.floor_number DESC;

-- Update FIRST STAIRS to connect DOWNSTAIRS (Floor 1 → Floor 0)
UPDATE staircases
SET connects_to_floor_id = (
    SELECT id FROM floors 
    WHERE floor_number = 0 
    AND building_id = (SELECT building_id FROM floors WHERE id = staircases.floor_id)
)
WHERE name LIKE '%FIRST%STAIR%'
AND floor_id IN (SELECT id FROM floors WHERE floor_number = 1);

-- Update GROUND STAIRS to connect DOWNSTAIRS (Floor 0 → Floor -1)
UPDATE staircases
SET connects_to_floor_id = (
    SELECT id FROM floors 
    WHERE floor_number = -1 
    AND building_id = (SELECT building_id FROM floors WHERE id = staircases.floor_id)
)
WHERE name LIKE '%GROUND%STAIR%'
AND floor_id IN (SELECT id FROM floors WHERE floor_number = 0);

-- For BASEMENT STAIRS, it should be on GROUND FLOOR and connect to BASEMENT
-- First, move BASEMENT STAIRS from BASEMENT to GROUND FLOOR
UPDATE staircases
SET floor_id = (
    SELECT id FROM floors 
    WHERE floor_number = 0 
    AND building_id = (SELECT building_id FROM floors WHERE id = staircases.floor_id)
),
connects_to_floor_id = (
    SELECT id FROM floors 
    WHERE floor_number = -1 
    AND building_id = (SELECT building_id FROM floors WHERE id = staircases.floor_id)
)
WHERE name LIKE '%BASEMENT%STAIR%';

-- Verify the changes
SELECT 
    s.id,
    s.name,
    f1.floor_number as current_floor,
    f2.floor_number as connects_to_floor,
    CASE 
        WHEN f2.floor_number > f1.floor_number THEN 'UPSTAIRS'
        WHEN f2.floor_number < f1.floor_number THEN 'DOWNSTAIRS'
        ELSE 'SAME FLOOR'
    END as direction
FROM staircases s
JOIN floors f1 ON s.floor_id = f1.id
JOIN floors f2 ON s.connects_to_floor_id = f2.id
ORDER BY f1.floor_number DESC;
