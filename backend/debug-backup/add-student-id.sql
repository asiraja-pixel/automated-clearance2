-- Add the missing student_id column
ALTER TABLE clearance_requests ADD COLUMN IF NOT EXISTS student_id VARCHAR(255);

-- Update existing records with sample student IDs if they exist
UPDATE clearance_requests 
SET student_id = 'STU001' 
WHERE student_id IS NULL AND user_id IS NOT NULL;

-- Verify the change
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'clearance_requests' 
ORDER BY ordinal_position;
