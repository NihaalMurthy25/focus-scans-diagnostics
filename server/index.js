import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

dotenv.config();
const app = express();
const PORT = Number(process.env.PORT || 4000);
const isVercel = Boolean(process.env.VERCEL);
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const uploadDir = path.resolve(
  process.env.UPLOAD_DIR || (isVercel ? "/tmp/private_uploads" : "./private_uploads")
);
fs.mkdirSync(uploadDir, { recursive: true });

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "medigrids_app",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "medigrids_db",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4"
});

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
app.use(express.json({ limit: "50kb" }));
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => allowedTypes.has(file.mimetype) ? cb(null, true) : cb(new Error("Only PDF, JPG and PNG documents are accepted."))
});
const accountTypes = new Set(["doctor", "diagnostic_centre", "pharmacy", "general_public"]);
const clean = value => typeof value === "string" ? value.trim() : value;
const nullable = value => clean(value) || null;
const dateOrNull = value => value ? value : null;
const removeFiles = files => (files || []).forEach(file => fs.existsSync(file.path) && fs.unlinkSync(file.path));

app.get("/api/health", async (_req, res) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch { res.status(503).json({ status: "error", database: "unavailable" }); }
});

app.post("/api/register", upload.array("documents", 12), async (req, res) => {
  const files = req.files || [];
  let connection;
  try {
    connection = await pool.getConnection();
    const accountType = req.body.accountType;
    const email = clean(req.body.email)?.toLowerCase();
    const password = req.body.password;
    let profile;
    try { profile = JSON.parse(req.body.profile || "{}"); } catch { return res.status(400).json({ message: "Profile details are invalid." }); }
    if (!accountTypes.has(accountType) || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== "string" || password.length < 8) {
      removeFiles(files); return res.status(400).json({ message: "Enter a valid email, password (at least 8 characters), and account category." });
    }
    if (accountType === "doctor" && (!clean(profile.fullName) || !clean(profile.councilName) || !clean(profile.registrationNumber) || !profile.credentialsDeclaration || !profile.ethicsDeclaration)) {
      removeFiles(files); return res.status(400).json({ message: "Doctor name, medical council registration and both declarations are required." });
    }
    if (["diagnostic_centre", "pharmacy"].includes(accountType) && (!clean(profile.organizationName) || !clean(profile.contactPerson))) {
      removeFiles(files); return res.status(400).json({ message: "Organisation name and contact person are required." });
    }
    if (files.some(file => !allowedTypes.has(file.mimetype))) {
      removeFiles(files); return res.status(400).json({ message: "Only PDF, JPG and PNG documents are accepted." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await connection.beginTransaction();
    const [userResult] = await connection.execute(
      "INSERT INTO users (email, password_hash, account_type, account_status) VALUES (?, ?, ?, ?)",
      [email, passwordHash, accountType, accountType === "general_public" ? "active" : "pending_verification"]
    );
    const userId = userResult.insertId;
    if (accountType === "doctor") {
      await connection.execute(`INSERT INTO doctor_profiles (
        user_id,full_name,display_name,date_of_birth,gender,mobile,alternate_mobile,official_email,address,city,state,pin_code,government_id_type,government_id_last4,
        council_name,registration_number,first_registration_date,registration_type,renewal_date,ug_qualification,ug_college,ug_passing_month,internship_institution,internship_completion_date,
        experience_years,consultation_mode,start_time,end_time,slot_duration_minutes,opd_fee,follow_up_fee,billing_preferences,credentials_declaration,ethics_declaration
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
        userId, clean(profile.fullName), nullable(profile.displayName), dateOrNull(profile.dob), nullable(profile.gender), nullable(profile.mobile), nullable(profile.alternateMobile), nullable(profile.officialEmail), nullable(profile.address), nullable(profile.city), nullable(profile.state), nullable(profile.pinCode), nullable(profile.governmentIdType), nullable(profile.governmentIdLast4),
        clean(profile.councilName), clean(profile.registrationNumber), dateOrNull(profile.firstRegistrationDate), profile.registrationType || "Permanent", dateOrNull(profile.renewalDate), nullable(profile.ugQualification), nullable(profile.ugCollege), dateOrNull(profile.ugPassingMonth ? `${profile.ugPassingMonth}-01` : null), nullable(profile.internshipInstitution), dateOrNull(profile.internshipCompletionDate),
        profile.experienceYears === "" ? null : Number(profile.experienceYears), nullable(profile.consultationMode), nullable(profile.startTime), nullable(profile.endTime), profile.slotDuration ? Number(profile.slotDuration) : null, profile.opdFee === "" ? null : Number(profile.opdFee), profile.followUpFee === "" ? null : Number(profile.followUpFee), nullable(profile.billingPreferences), Boolean(profile.credentialsDeclaration), Boolean(profile.ethicsDeclaration)
      ]);
      if (clean(profile.ugQualification)) await connection.execute("INSERT INTO doctor_qualifications (user_id,qualification,institution,passing_date,qualification_level) VALUES (?,?,?,?,?)", [userId, clean(profile.ugQualification), nullable(profile.ugCollege), dateOrNull(profile.ugPassingMonth ? `${profile.ugPassingMonth}-01` : null), "Undergraduate"]);
      const pg = Array.isArray(profile.pgQualifications) ? profile.pgQualifications : [];
      for (const q of pg) if (clean(q)) await connection.execute("INSERT INTO doctor_qualifications (user_id,qualification,qualification_level) VALUES (?,?,?)", [userId, clean(q), "Postgraduate"]);
      const specializations = Array.isArray(profile.specializations) ? profile.specializations : [];
      for (const s of specializations) if (clean(s)) await connection.execute("INSERT IGNORE INTO doctor_specializations (user_id,specialization) VALUES (?,?)", [userId, clean(s)]);
      const days = Array.isArray(profile.consultationDays) ? profile.consultationDays : [];
      for (const day of days) await connection.execute("INSERT INTO doctor_availability (user_id,day_of_week,start_time,end_time,slot_duration_minutes) VALUES (?,?,?,?,?)", [userId, day, nullable(profile.startTime), nullable(profile.endTime), profile.slotDuration ? Number(profile.slotDuration) : null]);
      const languages = Array.isArray(profile.languages) ? profile.languages : [];
      for (const language of languages) if (clean(language)) await connection.execute("INSERT IGNORE INTO doctor_languages (user_id,language) VALUES (?,?)", [userId, clean(language)]);
      await connection.execute("INSERT INTO user_declarations (user_id,declaration_type,accepted) VALUES (?,?,1),(?,?,1)", [userId,"credentials_authenticity",userId,"professional_ethics"]);
    } else if (["diagnostic_centre", "pharmacy"].includes(accountType)) {
      await connection.execute(`INSERT INTO organisation_profiles (user_id,provider_type,organisation_name,legal_name,organisation_type,registration_id,contact_person,organisation_email,organisation_phone,address,city,state,pin_code,licence_number,services,operating_hours,branch_count,pharmacist_in_charge)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [userId, accountType, clean(profile.organizationName), nullable(profile.legalName), nullable(profile.organisationType), nullable(profile.registrationId), clean(profile.contactPerson), nullable(profile.organisationEmail), nullable(profile.organisationPhone), nullable(profile.organisationAddress), nullable(profile.organisationCity), nullable(profile.organisationState), nullable(profile.organisationPinCode), nullable(profile.licenceNumber), nullable(profile.services), nullable(profile.operatingHours), profile.branches ? Number(profile.branches) : null, nullable(profile.pharmacistInCharge)]);
    } else {
      await connection.execute("INSERT INTO general_public_profiles (user_id,full_name,mobile,date_of_birth,city) VALUES (?,?,?,?,?)", [userId, nullable(profile.fullName), nullable(profile.mobile), dateOrNull(profile.dob), nullable(profile.city)]);
    }
    for (const file of files) await connection.execute("INSERT INTO user_documents (user_id,original_name,stored_name,mime_type,file_size) VALUES (?,?,?,?,?)", [userId, path.basename(file.originalname), path.basename(file.filename), file.mimetype, file.size]);
    await connection.commit();
    res.status(201).json({ message: accountType === "general_public" ? "Your account has been created. You can sign in now." : "Your account has been created and is pending profile verification.", userId, accountStatus: accountType === "general_public" ? "active" : "pending_verification" });
  } catch (error) {
    if (connection) { try { await connection.rollback(); } catch {} }
    removeFiles(files);
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "This email or medical registration number is already registered." });
    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Registration could not be completed. Check the database schema and server logs." });
  } finally { connection?.release(); }
});

app.post("/api/login", async (req, res) => {
  const email = clean(req.body?.email)?.toLowerCase();
  const password = req.body?.password;
  const accountType = req.body?.role;
  if (!email || typeof password !== "string" || !accountTypes.has(accountType)) return res.status(400).json({ message: "Enter your email, password and account category." });
  try {
    const [rows] = await pool.execute("SELECT id,email,password_hash,account_type,account_status FROM users WHERE email=? LIMIT 1", [email]);
    const user = rows[0];
    if (!user || user.account_type !== accountType || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: "Email, password or account category is incorrect." });
    res.json({ message: "Sign-in successful", user: { id: user.id, email: user.email, role: user.account_type, accountStatus: user.account_status } });
  } catch (error) { console.error("Login error:", error.message); res.status(503).json({ message: "The database is unavailable. Check the MySQL service and server configuration." }); }
});

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) return res.status(400).json({ message: error.code === "LIMIT_FILE_SIZE" ? "Each document must be 5 MB or smaller." : "Too many or invalid document uploads." });
  if (error.message === "Only PDF, JPG and PNG documents are accepted.") return res.status(400).json({ message: error.message });
  console.error(error); return res.status(500).json({ message: "Unexpected server error." });
});

if (!isVercel) {
  app.listen(PORT, "127.0.0.1", () => console.log(`Medigrids API listening on http://localhost:${PORT}`));
}

export default app;
