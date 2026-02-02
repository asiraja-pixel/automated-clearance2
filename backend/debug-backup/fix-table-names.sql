-- Rename any lowercase tables to PascalCase
ALTER TABLE IF EXISTS users RENAME TO "Users";
ALTER TABLE IF EXISTS departments RENAME TO "Departments"; 
ALTER TABLE IF EXISTS clearance_requests RENAME TO "ClearanceRequests";
ALTER TABLE IF EXISTS clearance_details RENAME TO "ClearanceDetails";
