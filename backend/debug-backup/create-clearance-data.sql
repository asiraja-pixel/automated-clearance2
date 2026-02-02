-- Create a test clearance request for STU001
INSERT INTO clearance_requests (id, request_id, student_name, student_id, user_id, overall_status, date_initiated)
SELECT 
  gen_random_uuid(),
  'CLR-' || EXTRACT(EPOCH FROM NOW())::INT,
  u.name,
  u.student_id,
  u.id,
  'pending',
  NOW()
FROM users u 
WHERE u.student_id = 'STU001'
AND NOT EXISTS (
  SELECT 1 FROM clearance_requests cr WHERE cr.student_id = u.student_id
);

-- Create clearance details for the request
INSERT INTO clearance_details (id, department_name, status, clearance_request_id, department_id, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  d.name,
  'pending',
  cr.id,
  d.id,
  NOW(),
  NOW()
FROM clearance_requests cr
CROSS JOIN departments d
WHERE cr.student_id = 'STU001'
AND NOT EXISTS (
  SELECT 1 FROM clearance_details cd WHERE cd.clearance_request_id = cr.id AND cd.department_id = d.id
);

-- Verify the data was created
SELECT 'Clearance requests:' as info, COUNT(*) as count FROM clearance_requests
UNION ALL
SELECT 'Clearance details:', COUNT(*) FROM clearance_details;
