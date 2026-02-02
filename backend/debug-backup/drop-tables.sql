-- Drop all tables regardless of case
DROP TABLE IF EXISTS "Users" CASCADE;
DROP TABLE IF EXISTS "Departments" CASCADE;
DROP TABLE IF EXISTS "ClearanceRequests" CASCADE;
DROP TABLE IF EXISTS "ClearanceDetails" CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS clearance_requests CASCADE;
DROP TABLE IF EXISTS clearance_details CASCADE;

-- Also drop any enum types that might exist
DROP TYPE IF EXISTS "enum_Users_role" CASCADE;
DROP TYPE IF EXISTS "enum_ClearanceRequests_overallStatus" CASCADE;
DROP TYPE IF EXISTS "enum_ClearanceDetails_status" CASCADE;
