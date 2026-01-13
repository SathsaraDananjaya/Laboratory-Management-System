-- =============================================
-- ENUM TYPES
-- =============================================

CREATE TYPE department_type AS ENUM ('IAT', 'ET', 'ICT', 'AT');
CREATE TYPE equipment_status AS ENUM ('available', 'booked');
CREATE TYPE weekday_type AS ENUM ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday');
CREATE TYPE lecture_status AS ENUM ('confirmed', 'no_lecture');

-- =============================================
-- ADMIN TABLE
-- =============================================

CREATE TABLE admins (
    admin_id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20)
);

-- =============================================
-- STUDENT TABLE
-- =============================================

CREATE TABLE students (
    student_id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id) ON DELETE CASCADE,
    registration_number VARCHAR(50) NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    batch VARCHAR(50),
    department department_type NOT NULL,
    phone_number VARCHAR(20)
);

-- =============================================
-- LECTURER TABLE
-- =============================================

CREATE TABLE lecturers (
    lecturer_id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE
        REFERENCES auth.users(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    department department_type NOT NULL,
    phone_number VARCHAR(20)
);

-- =============================================
-- LAB TABLE
-- =============================================

CREATE TABLE labs (
    lab_id BIGSERIAL PRIMARY KEY,
    lab_name VARCHAR(150) NOT NULL,
    department department_type NOT NULL,
    location VARCHAR(150)
);

-- =============================================
-- EQUIPMENT TABLE
-- =============================================

CREATE TABLE equipment (
    equipment_id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    availability equipment_status NOT NULL DEFAULT 'available',
    lab_id BIGINT NOT NULL
        REFERENCES labs(lab_id) ON DELETE CASCADE
);

-- =============================================
-- LAB LECTURE SCHEDULE
-- =============================================

CREATE TABLE lab_lectures (
    lab_lecture_id BIGSERIAL PRIMARY KEY,
    lab_id BIGINT NOT NULL
        REFERENCES labs(lab_id) ON DELETE CASCADE,
    lecturer_id BIGINT NOT NULL
        REFERENCES lecturers(lecturer_id) ON DELETE CASCADE,
    weekday weekday_type NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    this_week_status lecture_status NOT NULL DEFAULT 'confirmed',
    CONSTRAINT valid_lecture_time CHECK (start_time < end_time)
);

-- =============================================
-- LAB BOOKINGS
-- =============================================

CREATE TABLE lab_bookings (
    lab_booking_id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL
        REFERENCES students(student_id) ON DELETE CASCADE,
    lecturer_id BIGINT
        REFERENCES lecturers(lecturer_id) ON DELETE SET NULL,
    lab_id BIGINT NOT NULL
        REFERENCES labs(lab_id) ON DELETE CASCADE,
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    CONSTRAINT valid_booking_time CHECK (start_time < end_time)
);

-- =============================================
-- LAB BOOKING EQUIPMENT (M:N)
-- =============================================

CREATE TABLE lab_booking_equipment (
    lab_booking_equipment_id BIGSERIAL PRIMARY KEY,
    lab_booking_id BIGINT NOT NULL
        REFERENCES lab_bookings(lab_booking_id) ON DELETE CASCADE,
    equipment_id BIGINT NOT NULL
        REFERENCES equipment(equipment_id) ON DELETE CASCADE,
    CONSTRAINT unique_equipment_per_booking
        UNIQUE (lab_booking_id, equipment_id)
);

-- =============================================
-- INDEXES (PERFORMANCE)
-- =============================================

CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_lecturers_user_id ON lecturers(user_id);
CREATE INDEX idx_lab_bookings_date ON lab_bookings(booking_date);
CREATE INDEX idx_lab_bookings_lab ON lab_bookings(lab_id);
CREATE INDEX idx_lab_lectures_lab ON lab_lectures(lab_id);
