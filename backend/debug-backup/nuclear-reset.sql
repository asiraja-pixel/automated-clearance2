-- Drop all tables
DROP TABLE IF EXISTS clearance_details CASCADE;
DROP TABLE IF EXISTS clearance_requests CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- Recreate ALL tables with CONSISTENT snake_case naming
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'staff', 'admin')),
    student_id VARCHAR(255),
    program VARCHAR(255),
    year_of_graduation INTEGER,
    department VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clearance_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id VARCHAR(255) UNIQUE NOT NULL,
    student_name VARCHAR(255) NOT NULL,
    student_id VARCHAR(255) NOT NULL,
    date_initiated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    overall_status VARCHAR(50) DEFAULT 'pending' CHECK (overall_status IN ('pending', 'approved', 'rejected')),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE clearance_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    remarks TEXT,
    clearance_request_id UUID REFERENCES clearance_requests(id) ON DELETE CASCADE,
    department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert test data
INSERT INTO users (name, email, password, role, student_id) VALUES 
('Admin User', 'admin@clearance.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', NULL),
('Staff User', 'staff@clearance.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', NULL),
('John Student', 'student@clearance.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'STU001');

INSERT INTO departments (name, description) VALUES 
('Library', 'Book returns and outstanding dues'),
('Finance', 'Fee clearance and financial obligations'),
('Hostel', 'Hostel dues and property clearance'),
('Academic Department', 'Academic records clearance'),
('Security', 'Security clearance');

-- Create a test clearance request
INSERT INTO clearance_requests (request_id, student_name, student_id, user_id, overall_status) 
SELECT 
    'CLR-001',
    u.name,
    u.student_id,
    u.id,
    'pending'
FROM users u WHERE u.email = 'student@clearance.edu';

-- Create clearance details
INSERT INTO clearance_details (department_name, status, clearance_request_id, department_id)
SELECT 
    d.name,
    'pending',
    cr.id,
    d.id
FROM clearance_requests cr
CROSS JOIN departments d
WHERE cr.student_id = 'STU001';
