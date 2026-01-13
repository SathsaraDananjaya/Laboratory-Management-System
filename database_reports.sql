-- =============================================
-- REPORT VIEWS
-- Run this in your Supabase SQL Editor
-- =============================================

-- 📊 1. Students count by department
CREATE OR REPLACE VIEW report_students_by_dept AS
SELECT 
    department,
    COUNT(*) AS total_students
FROM students
GROUP BY department
ORDER BY total_students DESC;

-- 📊 2. Lecturers count by department
CREATE OR REPLACE VIEW report_lecturers_by_dept AS
SELECT 
    department,
    COUNT(*) AS total_lecturers
FROM lecturers
GROUP BY department;

-- 📊 3. Students list with booking activity
CREATE OR REPLACE VIEW report_student_activity AS
SELECT 
    s.student_id,
    s.registration_number,
    s.first_name,
    s.last_name,
    COUNT(lb.lab_booking_id) AS total_bookings
FROM students s
LEFT JOIN lab_bookings lb ON s.student_id = lb.student_id
GROUP BY s.student_id, s.registration_number, s.first_name, s.last_name
ORDER BY total_bookings DESC;

-- 🧪 4. Lab usage frequency
CREATE OR REPLACE VIEW report_lab_usage AS
SELECT 
    l.lab_id,
    l.lab_name,
    COUNT(lb.lab_booking_id) AS total_bookings
FROM labs l
LEFT JOIN lab_bookings lb ON l.lab_id = lb.lab_id
GROUP BY l.lab_id, l.lab_name
ORDER BY total_bookings DESC;

-- 🧪 5. Daily lab bookings
CREATE OR REPLACE VIEW report_daily_bookings AS
SELECT 
    booking_date,
    COUNT(*) AS bookings_count
FROM lab_bookings
GROUP BY booking_date
ORDER BY booking_date DESC;

-- 🧪 6. Peak booking hours
CREATE OR REPLACE VIEW report_peak_hours AS
SELECT 
    start_time,
    COUNT(*) AS bookings
FROM lab_bookings
GROUP BY start_time
ORDER BY bookings DESC;

-- 👨‍🏫 7. Lecturer lab involvement
CREATE OR REPLACE VIEW report_lecturer_involvement AS
SELECT 
    lec.lecturer_id,
    lec.first_name,
    lec.last_name,
    COUNT(lb.lab_booking_id) AS supervised_bookings
FROM lecturers lec
LEFT JOIN lab_bookings lb ON lec.lecturer_id = lb.lecturer_id
GROUP BY lec.lecturer_id, lec.first_name, lec.last_name
ORDER BY supervised_bookings DESC;

-- 👨‍🏫 8. Weekly lab lecture timetable
CREATE OR REPLACE VIEW report_weekly_timetable AS
SELECT 
    l.lab_name,
    lec.first_name || ' ' || lec.last_name AS lecturer,
    weekday,
    start_time,
    end_time,
    this_week_status
FROM lab_lectures ll
JOIN labs l ON ll.lab_id = l.lab_id
JOIN lecturers lec ON ll.lecturer_id = lec.lecturer_id
ORDER BY weekday, start_time;

-- 👨‍🏫 9. Cancelled / no-lecture labs this week
CREATE OR REPLACE VIEW report_cancelled_lectures AS
SELECT 
    l.lab_name,
    weekday,
    start_time,
    end_time
FROM lab_lectures ll
JOIN labs l ON ll.lab_id = l.lab_id
WHERE this_week_status = 'no_lecture';

-- 🔧 10. Equipment availability by lab
CREATE OR REPLACE VIEW report_equipment_availability AS
SELECT 
    l.lab_name,
    e.name AS equipment_name,
    e.availability
FROM equipment e
JOIN labs l ON e.lab_id = l.lab_id
ORDER BY l.lab_name;

-- 🔧 11. Equipment usage frequency
CREATE OR REPLACE VIEW report_equipment_usage AS
SELECT 
    e.equipment_id,
    e.name,
    COUNT(lbe.lab_booking_equipment_id) AS usage_count
FROM equipment e
LEFT JOIN lab_booking_equipment lbe 
    ON e.equipment_id = lbe.equipment_id
GROUP BY e.equipment_id, e.name
ORDER BY usage_count DESC;

-- 🔧 12. Equipment booked per lab booking
CREATE OR REPLACE VIEW report_booking_equipment_log AS
SELECT 
    lb.lab_booking_id,
    l.lab_name,
    e.name AS equipment_name
FROM lab_booking_equipment lbe
JOIN lab_bookings lb ON lbe.lab_booking_id = lb.lab_booking_id
JOIN equipment e ON lbe.equipment_id = e.equipment_id
JOIN labs l ON lb.lab_id = l.lab_id
ORDER BY lb.lab_booking_id;

-- 🧾 13. Bookings without lecturer approval (Note: assuming logic based on query provided)
CREATE OR REPLACE VIEW report_unsupervised_bookings AS
SELECT 
    lb.lab_booking_id,
    s.registration_number,
    l.lab_name,
    booking_date
FROM lab_bookings lb
JOIN students s ON lb.student_id = s.student_id
JOIN labs l ON lb.lab_id = l.lab_id
WHERE lb.lecturer_id IS NULL;

-- 🧾 14. Student booking history
CREATE OR REPLACE VIEW report_student_history AS
SELECT 
    s.registration_number,
    l.lab_name,
    lb.booking_date,
    lb.start_time,
    lb.end_time
FROM lab_bookings lb
JOIN students s ON lb.student_id = s.student_id
JOIN labs l ON lb.lab_id = l.lab_id
ORDER BY lb.booking_date DESC;

-- 🧾 15. Department-wise lab usage
CREATE OR REPLACE VIEW report_dept_usage AS
SELECT 
    l.department,
    COUNT(lb.lab_booking_id) AS total_bookings
FROM labs l
LEFT JOIN lab_bookings lb ON l.lab_id = lb.lab_id
GROUP BY l.department
ORDER BY total_bookings DESC;

-- =============================================
-- GRANT PERMISSIONS
-- =============================================
GRANT SELECT ON report_students_by_dept TO authenticated, service_role;
GRANT SELECT ON report_lecturers_by_dept TO authenticated, service_role;
GRANT SELECT ON report_student_activity TO authenticated, service_role;
GRANT SELECT ON report_lab_usage TO authenticated, service_role;
GRANT SELECT ON report_daily_bookings TO authenticated, service_role;
GRANT SELECT ON report_peak_hours TO authenticated, service_role;
GRANT SELECT ON report_lecturer_involvement TO authenticated, service_role;
GRANT SELECT ON report_weekly_timetable TO authenticated, service_role;
GRANT SELECT ON report_cancelled_lectures TO authenticated, service_role;
GRANT SELECT ON report_equipment_availability TO authenticated, service_role;
GRANT SELECT ON report_equipment_usage TO authenticated, service_role;
GRANT SELECT ON report_booking_equipment_log TO authenticated, service_role;
GRANT SELECT ON report_unsupervised_bookings TO authenticated, service_role;
GRANT SELECT ON report_student_history TO authenticated, service_role;
GRANT SELECT ON report_dept_usage TO authenticated, service_role;

-- =============================================
-- REFRESH SCHEMA CACHE
-- (Forces API to detect new views)
-- =============================================
NOTIFY pgrst, 'reload config';
