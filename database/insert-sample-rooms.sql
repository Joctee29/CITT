-- Insert sample rooms for CITT Building
-- These rooms match the navigation graph in buildingData.ts

-- Ground Floor Rooms (floor_id = 1, floor_number = 0)
INSERT INTO rooms (floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible) VALUES
(1, 'G-REC', 'Reception', 'reception', 'Main reception desk', 25, 70, true),
(1, 'G-LAB-A', 'Computer Lab A', 'lab', 'General computing lab', 20, 50, true),
(1, 'G-LAB-B', 'Computer Lab B', 'lab', 'Advanced computing lab', 80, 50, true),
(1, 'G-SEM', 'Seminar Room', 'seminar', 'Ground floor seminar room', 75, 70, true)
ON CONFLICT (floor_id, room_number) DO NOTHING;

-- First Floor Rooms (floor_id = 2, floor_number = 1)
INSERT INTO rooms (floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible) VALUES
(2, 'F1-MGR', 'Manager''s Office', 'office', 'CITT Manager', 20, 30, true),
(2, 'F1-CONF', 'Conference Room', 'conference', 'Main conference room', 80, 50, true),
(2, 'F1-INNO', 'Innovation Hub', 'office', 'Startup incubation space', 20, 60, true),
(2, 'F1-SRV', 'Server Room', 'office', 'Network & server infrastructure', 80, 70, true)
ON CONFLICT (floor_id, room_number) DO NOTHING;

-- Second Floor Rooms (floor_id = 3, floor_number = 2)
INSERT INTO rooms (floor_id, room_number, name, type, description, x_coordinate, y_coordinate, is_accessible) VALUES
(3, 'F2-DIR', 'Director''s Office', 'office', 'CITT Director', 20, 40, true),
(3, 'F2-TRN', 'Training Room', 'training', 'Capacity building & training', 80, 50, true),
(3, 'F2-RES', 'Research Lab', 'lab', 'Research & development lab', 50, 70, true)
ON CONFLICT (floor_id, room_number) DO NOTHING;
