-- Fix clearance_details table to use consistent snake_case
ALTER TABLE clearance_details RENAME COLUMN "departmentName" TO department_name;
ALTER TABLE clearance_details RENAME COLUMN "requestId" TO clearance_request_id;
ALTER TABLE clearance_details RENAME COLUMN "departmentId" TO department_id;
ALTER TABLE clearance_details RENAME COLUMN "createdAt" TO created_at;
ALTER TABLE clearance_details RENAME COLUMN "updatedAt" TO updated_at;

-- Verify the changes
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'clearance_details'
ORDER BY ordinal_position;
