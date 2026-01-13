-- Allow student_id to be NULL so lecturers can make bookings
ALTER TABLE lab_bookings ALTER COLUMN student_id DROP NOT NULL;

-- Ensure at least one user type is associated with the booking
ALTER TABLE lab_bookings ADD CONSTRAINT chk_booker_exists 
    CHECK (student_id IS NOT NULL OR lecturer_id IS NOT NULL);
