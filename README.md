# Medigrids Portal

React + Vite frontend, Node.js + Express API, and MySQL/MariaDB database managed locally with XAMPP/phpMyAdmin.

## 1. Requirements
- Node.js 20+ and npm
- XAMPP with MySQL/MariaDB enabled

## 2. Create the database
1. Open XAMPP Control Panel and start **MySQL** (Apache is needed to open phpMyAdmin from the XAMPP dashboard).
2. Open `http://localhost/phpmyadmin`.
3. Select **Import**, choose `server/sql/schema.sql`, and run it. This creates `medigrids_db` and its tables.
4. In phpMyAdmin's SQL tab, create a dedicated local application account. Replace the example password with a strong local password:

```sql
CREATE USER 'medigrids_app'@'127.0.0.1' IDENTIFIED BY 'REPLACE_WITH_A_STRONG_PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON medigrids_db.* TO 'medigrids_app'@'127.0.0.1';
FLUSH PRIVILEGES;
```

If the MySQL service uses a different port, update `DB_PORT` below. The app connects to MySQL directly; phpMyAdmin is only the administration interface.

## 3. Configure the API
1. Copy `server/.env.example` to `server/.env`.
2. Set `DB_PASSWORD` to the password you used above. Do not commit `.env` to Git.
3. From the project root run:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

## 4. Run the portal
From the project root:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
API health check: `http://localhost:4000/api/health`
phpMyAdmin: `http://localhost/phpmyadmin`

## Registration categories
- General Public: basic account and personal profile.
- Doctor: personal/contact details, council registration, qualifications, internship, specializations, experience, practice/availability, languages, documents and declarations.
- Diagnostic Centre: organisation, contact, location, facility registration/licence, services and operating hours.
- Pharmacy: organisation, contact, location, pharmacy/drug licence, pharmacist-in-charge and operating hours.

The database stores shared login credentials in `users`; provider-specific details are in related profile tables. Doctor qualifications, specializations, weekly availability, languages, documents and declarations have their own tables.

## Important security notes
- Passwords are hashed with bcrypt. The API uses parameterized SQL queries.
- Uploaded files are stored in `server/private_uploads`, not exposed as public static files. Restrict filesystem and server access to this directory and add malware scanning/retention controls before production.
- The form deliberately asks only for the last four digits of a government ID, not a full Aadhaar number. Do not collect or store Aadhaar/PAN/identity data until an authorised verification flow, explicit consent, encryption, access controls and retention policy have been reviewed.
- This is a local development implementation, not production-ready authentication. Before real users or health information: implement secure sessions (HttpOnly/Secure/SameSite cookies), CSRF protection, rate limiting, email/phone OTP verification, admin review screens, audit logs, access control, HTTPS, backups and privacy/legal review.
- The demo dashboard remains a placeholder; approval workflow records are stored as pending but no admin review UI is included yet.
