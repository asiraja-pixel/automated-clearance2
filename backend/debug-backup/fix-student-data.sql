-- Update the existing student with a student_id
UPDATE users 
SET student_id = 'STU001'
WHERE email = 'student@university.edu' AND student_id IS NULL;

-- Or create the missing student user
INSERT INTO users (name, email, password, role, student_id) 
SELECT 'John Student', 'student@clearance.edu', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'STU001'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'student@clearance.edu');

-- Verify the changes
SELECT id, name, email, role, student_id FROM users WHERE role = 'student';
