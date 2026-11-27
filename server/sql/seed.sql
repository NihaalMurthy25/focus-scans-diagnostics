-- Medigrids sample seed data
-- IMPORTANT:
-- - Import schema.sql first, then this file.
-- - These are fictional demonstration accounts only.
-- - Do not use these accounts or this file in production.
-- - The shared demo password is: password
-- - Password hash is bcrypt-compatible (cost 10).

USE medigrids_db;

START TRANSACTION;

INSERT INTO users (email, password_hash, account_type, account_status) VALUES
('doctor.demo@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'doctor', 'pending_verification'),
('diagnostic.demo@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'diagnostic_centre', 'pending_verification'),
('pharmacy.demo@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'pharmacy', 'pending_verification'),
('public.demo@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'general_public', 'active');

INSERT INTO doctor_profiles (
  user_id, full_name, display_name, city, state, pin_code,
  council_name, registration_number, registration_type,
  ug_qualification, ug_college, experience_years,
  consultation_mode, start_time, end_time, slot_duration_minutes,
  opd_fee, follow_up_fee, credentials_declaration, ethics_declaration
)
SELECT id, 'Dr. Demo Doctor', 'Dr. Demo Doctor', 'Bengaluru', 'Karnataka', '560001',
       'Demo Medical Council (Fictional)', 'DEMO-KMC-0001', 'Permanent',
       'MBBS (Demo)', 'Demo Medical College (Fictional)', 5.0,
       'In-person', '09:00:00', '13:00:00', 20,
       500.00, 300.00, TRUE, TRUE
FROM users WHERE email = 'doctor.demo@example.com';

INSERT INTO doctor_qualifications (user_id, qualification, institution, passing_date, qualification_level)
SELECT id, 'MBBS (Demo)', 'Demo Medical College (Fictional)', '2019-06-01', 'UG'
FROM users WHERE email = 'doctor.demo@example.com';

INSERT INTO doctor_specializations (user_id, specialization)
SELECT id, 'General Medicine (Demo)'
FROM users WHERE email = 'doctor.demo@example.com';

INSERT INTO doctor_availability (user_id, day_of_week, start_time, end_time, slot_duration_minutes)
SELECT id, days.day_of_week, '09:00:00', '13:00:00', 20
FROM users
CROSS JOIN (
  SELECT 'Monday' AS day_of_week UNION ALL
  SELECT 'Wednesday' UNION ALL
  SELECT 'Friday'
) AS days
WHERE users.email = 'doctor.demo@example.com';

INSERT INTO doctor_languages (user_id, language)
SELECT id, 'English' FROM users WHERE email = 'doctor.demo@example.com';
INSERT INTO doctor_languages (user_id, language)
SELECT id, 'Kannada' FROM users WHERE email = 'doctor.demo@example.com';

INSERT INTO organisation_profiles (
  user_id, provider_type, organisation_name, legal_name, organisation_type,
  contact_person, organisation_email, organisation_phone,
  address, city, state, pin_code, services, operating_hours, branch_count
)
SELECT id, 'diagnostic_centre', 'Demo Diagnostics (Fictional)', 'Demo Diagnostics Pvt Ltd (Fictional)',
       'Diagnostic Centre', 'Demo Contact', 'diagnostic.demo@example.com', '9000000101',
       'Demo address - not a real location', 'Bengaluru', 'Karnataka', '560001',
       'Sample pathology and imaging services', '09:00-18:00', 1
FROM users WHERE email = 'diagnostic.demo@example.com';

INSERT INTO organisation_profiles (
  user_id, provider_type, organisation_name, legal_name, organisation_type,
  contact_person, organisation_email, organisation_phone,
  address, city, state, pin_code, licence_number, services, operating_hours, branch_count,
  pharmacist_in_charge
)
SELECT id, 'pharmacy', 'Demo Pharmacy (Fictional)', 'Demo Pharmacy (Fictional)',
       'Retail Pharmacy', 'Demo Contact', 'pharmacy.demo@example.com', '9000000102',
       'Demo address - not a real location', 'Bengaluru', 'Karnataka', '560001',
       'DEMO-LICENCE-0001', 'Sample pharmacy services', '09:00-21:00', 1,
       'Demo Pharmacist (Fictional)'
FROM users WHERE email = 'pharmacy.demo@example.com';

INSERT INTO general_public_profiles (user_id, full_name, mobile, city)
SELECT id, 'Demo Public User', '9000000103', 'Bengaluru'
FROM users WHERE email = 'public.demo@example.com';

INSERT INTO user_declarations (user_id, declaration_type, accepted)
SELECT id, 'demo_seed_record', TRUE FROM users WHERE email = 'doctor.demo@example.com';

INSERT INTO verification_reviews (user_id, status, notes)
SELECT id, 'pending', 'Fictional seed record for local development only.'
FROM users WHERE email = 'doctor.demo@example.com';

COMMIT;
