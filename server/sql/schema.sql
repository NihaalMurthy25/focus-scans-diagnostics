CREATE DATABASE IF NOT EXISTS medigrids_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medigrids_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  account_type ENUM('doctor','diagnostic_centre','pharmacy','general_public') NOT NULL,
  account_status ENUM('pending_profile','pending_verification','approved','rejected','active') NOT NULL DEFAULT 'pending_profile',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctor_profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  full_name VARCHAR(180) NOT NULL,
  display_name VARCHAR(180), date_of_birth DATE, gender VARCHAR(40), mobile VARCHAR(30), alternate_mobile VARCHAR(30), official_email VARCHAR(255),
  address TEXT, city VARCHAR(100), state VARCHAR(100), pin_code VARCHAR(12), government_id_type VARCHAR(40), government_id_last4 CHAR(4),
  council_name VARCHAR(180) NOT NULL, registration_number VARCHAR(100) NOT NULL, first_registration_date DATE,
  registration_type ENUM('Permanent','Renewable') DEFAULT 'Permanent', renewal_date DATE,
  ug_qualification VARCHAR(100), ug_college VARCHAR(255), ug_passing_month DATE,
  internship_institution VARCHAR(255), internship_completion_date DATE,
  experience_years DECIMAL(5,1), consultation_mode VARCHAR(60), start_time TIME, end_time TIME, slot_duration_minutes SMALLINT UNSIGNED,
  opd_fee DECIMAL(10,2), follow_up_fee DECIMAL(10,2), billing_preferences TEXT,
  credentials_declaration BOOLEAN NOT NULL DEFAULT FALSE, ethics_declaration BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY uq_council_registration (council_name, registration_number)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS doctor_qualifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
  qualification VARCHAR(180) NOT NULL, institution VARCHAR(255), passing_date DATE, qualification_level VARCHAR(40) DEFAULT 'Additional',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS doctor_specializations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, specialization VARCHAR(150) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, UNIQUE KEY uq_doctor_specialization (user_id, specialization)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS doctor_availability (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, day_of_week ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday') NOT NULL,
  start_time TIME, end_time TIME, slot_duration_minutes SMALLINT UNSIGNED,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS doctor_languages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, language VARCHAR(80) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, UNIQUE KEY uq_doctor_language (user_id, language)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS organisation_profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  provider_type ENUM('diagnostic_centre','pharmacy') NOT NULL,
  organisation_name VARCHAR(220) NOT NULL, legal_name VARCHAR(220), organisation_type VARCHAR(100), registration_id VARCHAR(120),
  contact_person VARCHAR(180) NOT NULL, organisation_email VARCHAR(255), organisation_phone VARCHAR(30),
  address TEXT, city VARCHAR(100), state VARCHAR(100), pin_code VARCHAR(12), licence_number VARCHAR(150),
  services TEXT, operating_hours VARCHAR(180), branch_count INT UNSIGNED, pharmacist_in_charge VARCHAR(180),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS general_public_profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY, full_name VARCHAR(180), mobile VARCHAR(30), date_of_birth DATE, city VARCHAR(100),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_documents (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL,
  original_name VARCHAR(255) NOT NULL, stored_name VARCHAR(255) NOT NULL UNIQUE, mime_type VARCHAR(100) NOT NULL,
  file_size BIGINT UNSIGNED NOT NULL, review_status ENUM('pending','accepted','rejected') NOT NULL DEFAULT 'pending', uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS user_declarations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, declaration_type VARCHAR(80) NOT NULL,
  accepted BOOLEAN NOT NULL, accepted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS verification_reviews (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id BIGINT UNSIGNED NOT NULL, reviewer_user_id BIGINT UNSIGNED NULL,
  status ENUM('pending','approved','rejected','more_information_required') NOT NULL DEFAULT 'pending', notes TEXT,
  reviewed_at TIMESTAMP NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
