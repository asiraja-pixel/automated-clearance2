-- Fix departmentName column with correct syntax
ALTER TABLE clearance_details RENAME COLUMN "departmentName" TO department_name;

-- Verify the change
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'clearance_details'
ORDER BY ordinal_position;
