-- Fix the remaining camelCase columns
ALTER TABLE clearance_details RENAME COLUMN "departmentName" TO department_name;

-- Verify all columns are now snake_case
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'clearance_details'
ORDER BY ordinal_position;
