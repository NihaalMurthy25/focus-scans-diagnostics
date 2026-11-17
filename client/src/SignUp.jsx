import { useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";
const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-1 focus:ring-emerald-700";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";
const emptyProfile = {
  fullName: "", displayName: "", dob: "", gender: "", mobile: "", alternateMobile: "", officialEmail: "", address: "", city: "", state: "", pinCode: "", governmentIdType: "", governmentIdLast4: "",
  councilName: "", registrationNumber: "", firstRegistrationDate: "", registrationType: "Permanent", renewalDate: "", ugQualification: "", ugCollege: "", ugPassingMonth: "", ugPassingYear: "", pgQualifications: "", internshipInstitution: "", internshipCompletionDate: "", specializations: "", experienceYears: "", consultationDays: [], startTime: "09:00", endTime: "17:00", slotDuration: "30", consultationMode: "In-person", opdFee: "", followUpFee: "", billingPreferences: "", languages: "", ethicsDeclaration: false, credentialsDeclaration: false,
  organizationName: "", legalName: "", organisationType: "", registrationId: "", contactPerson: "", organisationEmail: "", organisationPhone: "", organisationAddress: "", organisationCity: "", organisationState: "", organisationPinCode: "", licenceNumber: "", services: "", operatingHours: "", branches: "", pharmacistInCharge: ""
};
const categories = [
  { value: "general_public", label: "General Public" },
  { value: "doctor", label: "Doctor" },
  { value: "diagnostic_centre", label: "Diagnostic Centre" },
  { value: "pharmacy", label: "Pharmacy" }
];
const documentOptions = ["Medical council registration certificate", "UG degree certificate", "PG / super-specialty certificates", "Internship completion certificate", "Government photo ID", "Professional photograph", "Professional indemnity insurance", "Digital signature / e-signature", "Establishment registration / licence", "Pharmacy licence"];

function Field({ label, name, value, onChange, type = "text", required = false, placeholder = "", options, ...props }) {
  return <div><label className={labelClass} htmlFor={name}>{label}{required && <span className="text-rose-600"> *</span>}</label>{options ? <select id={name} name={name} value={value} onChange={onChange} className={inputClass} required={required} {...props}><option value="">Select {label.toLowerCase()}</option>{options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}</select> : <input id={name} name={name} type={type} value={value} onChange={onChange} className={inputClass} placeholder={placeholder} required={required} {...props} />}</div>;
}
function Section({ title, description, children }) { return <section className="space-y-4 border-t border-slate-100 pt-6"><div><h3 className="text-lg font-bold text-slate-900">{title}</h3>{description && <p className="mt-1 text-sm text-slate-500">{description}</p>}</div><div className="grid gap-4 sm:grid-cols-2">{children}</div></section>; }

export default function SignUp({ onBackToLogin }) {
  const [accountType, setAccountType] = useState("general_public");
  const [form, setForm] = useState({ ...emptyProfile, email: "", password: "", confirmPassword: "", documents: [] });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const isDoctor = accountType === "doctor";
  const isOrganisation = ["diagnostic_centre", "pharmacy"].includes(accountType);
  const selectedDocs = useMemo(() => Array.from(form.documents || []), [form.documents]);

  const update = e => {
    const { name, value, type, checked, files } = e.target;
    setForm(p => ({ ...p, [name]: type === "checkbox" ? checked : type === "file" ? Array.from(files || []) : value }));
    setError(""); setMessage("");
  };
  const updateDays = day => setForm(p => ({ ...p, consultationDays: p.consultationDays.includes(day) ? p.consultationDays.filter(x => x !== day) : [...p.consultationDays, day] }));

  async function submit(e) {
    e.preventDefault(); setError(""); setMessage("");
    if (form.password.length < 8) return setError("Use a password with at least 8 characters.");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    if (isDoctor && (!form.fullName.trim() || !form.councilName.trim() || !form.registrationNumber.trim())) return setError("Enter your registered full name and medical council registration details.");
    if (isOrganisation && (!form.organizationName.trim() || !form.contactPerson.trim())) return setError("Enter the organisation name and contact person.");
    if (isDoctor && (!form.credentialsDeclaration || !form.ethicsDeclaration)) return setError("Please accept both professional declarations to continue.");
    const payload = { ...form };
    delete payload.confirmPassword; delete payload.documents;
    payload.consultationDays = form.consultationDays;
    payload.specializations = form.specializations.split(",").map(x => x.trim()).filter(Boolean);
    payload.languages = form.languages.split(",").map(x => x.trim()).filter(Boolean);
    payload.pgQualifications = form.pgQualifications.split("\n").map(x => x.trim()).filter(Boolean);
    const data = new FormData();
    data.append("accountType", accountType);
    data.append("email", form.email.trim().toLowerCase());
    data.append("password", form.password);
    data.append("profile", JSON.stringify(payload));
    selectedDocs.forEach(file => data.append("documents", file));
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/register`, { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Registration failed.");
      setMessage(result.message || "Account created. Complete any remaining verification steps after signing in.");
      setForm({ ...emptyProfile, email: "", password: "", confirmPassword: "", documents: [] });
    } catch (err) { setError(err.message || "Unable to reach the server. Check that the API is running."); }
    finally { setLoading(false); }
  }

  return <main className="min-h-screen bg-[#f4faf7] px-4 py-8 sm:px-6"><div className="mx-auto max-w-4xl rounded-3xl border border-slate-100 bg-white p-6 shadow-xl sm:p-9">
    <div className="mb-8 text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-800 text-2xl font-black text-white">M</div><p className="mt-3 text-xs font-bold tracking-[.2em] text-emerald-800">MEDIGRIDS</p><h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">Create your account</h1><p className="mt-2 text-sm text-slate-500">Create login credentials, then complete the relevant profile.</p></div>
    <form onSubmit={submit} className="space-y-7" noValidate>
      <Section title="Account information" description="Choose the account category. Each provider type has a separate onboarding form.">
        <Field label="Account category" name="accountType" value={accountType} onChange={e => { setAccountType(e.target.value); setError(""); }} options={categories} required />
        <Field label="Email address (login ID)" name="email" value={form.email} onChange={update} type="email" required placeholder="you@example.com" />
        <Field label="Password" name="password" value={form.password} onChange={update} type="password" required placeholder="At least 8 characters" autoComplete="new-password" />
        <Field label="Confirm password" name="confirmPassword" value={form.confirmPassword} onChange={update} type="password" required autoComplete="new-password" />
      </Section>

      {isDoctor && <>
        <Section title="1. Personal & contact details" description="Use the name shown on your medical registration certificate.">
          <Field label="Full registered name" name="fullName" value={form.fullName} onChange={update} required />
          <Field label="Display name" name="displayName" value={form.displayName} onChange={update} />
          <Field label="Date of birth" name="dob" value={form.dob} onChange={update} type="date" />
          <Field label="Gender" name="gender" value={form.gender} onChange={update} options={["Female", "Male", "Non-binary", "Prefer not to say"]} />
          <Field label="Primary mobile" name="mobile" value={form.mobile} onChange={update} type="tel" required />
          <Field label="Alternate mobile" name="alternateMobile" value={form.alternateMobile} onChange={update} type="tel" />
          <Field label="Official email" name="officialEmail" value={form.officialEmail} onChange={update} type="email" />
          <Field label="Residential / correspondence address" name="address" value={form.address} onChange={update} />
          <Field label="City" name="city" value={form.city} onChange={update} /><Field label="State" name="state" value={form.state} onChange={update} />
          <Field label="PIN code" name="pinCode" value={form.pinCode} onChange={update} />
          <Field label="Government ID type" name="governmentIdType" value={form.governmentIdType} onChange={update} options={["Aadhaar", "PAN", "Driving Licence"]} />
          <Field label="Last 4 digits only (do not enter full Aadhaar)" name="governmentIdLast4" value={form.governmentIdLast4} onChange={update} maxLength={4} placeholder="1234" />
        </Section>
        <Section title="2. Professional & medical credentials" description="Registration and qualification details for professional verification.">
          <Field label="State Medical Council / NMC" name="councilName" value={form.councilName} onChange={update} required placeholder="e.g. Karnataka Medical Council" />
          <Field label="Registration number" name="registrationNumber" value={form.registrationNumber} onChange={update} required />
          <Field label="Date of first registration" name="firstRegistrationDate" value={form.firstRegistrationDate} onChange={update} type="date" />
          <Field label="Registration type" name="registrationType" value={form.registrationType} onChange={update} options={["Permanent", "Renewable"]} />
          {form.registrationType === "Renewable" && <Field label="Next renewal date" name="renewalDate" value={form.renewalDate} onChange={update} type="date" />}
          <Field label="Primary qualification" name="ugQualification" value={form.ugQualification} onChange={update} placeholder="e.g. MBBS, BAMS, BHMS" />
          <Field label="UG college / university" name="ugCollege" value={form.ugCollege} onChange={update} />
          <Field label="UG passing month" name="ugPassingMonth" value={form.ugPassingMonth} onChange={update} type="month" />
          <div><label className={labelClass} htmlFor="pgQualifications">PG / super-specialty qualifications</label><textarea id="pgQualifications" name="pgQualifications" value={form.pgQualifications} onChange={update} rows={3} className={inputClass} placeholder="One qualification per line (MD, MS, DNB, DM, MCh...)" /></div>
          <Field label="Internship institution" name="internshipInstitution" value={form.internshipInstitution} onChange={update} />
          <Field label="Internship completion date" name="internshipCompletionDate" value={form.internshipCompletionDate} onChange={update} type="date" />
          <Field label="Specializations / subspecialties" name="specializations" value={form.specializations} onChange={update} placeholder="Cardiology, Internal Medicine (comma separated)" />
          <Field label="Years of active clinical experience" name="experienceYears" value={form.experienceYears} onChange={update} type="number" min="0" step="0.5" />
        </Section>
        <Section title="3. Practice & availability settings" description="You can update your schedule and fees later from your profile.">
          <div className="sm:col-span-2"><span className={labelClass}>Consulting days</span><div className="flex flex-wrap gap-2">{["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(day => <label key={day} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" checked={form.consultationDays.includes(day)} onChange={() => updateDays(day)} />{day}</label>)}</div></div>
          <Field label="Start time" name="startTime" value={form.startTime} onChange={update} type="time" /><Field label="End time" name="endTime" value={form.endTime} onChange={update} type="time" />
          <Field label="Slot duration (minutes)" name="slotDuration" value={form.slotDuration} onChange={update} type="number" min="5" step="5" />
          <Field label="Consultation mode" name="consultationMode" value={form.consultationMode} onChange={update} options={["In-person", "Video / teleconsultation", "Hybrid"]} />
          <Field label="Standard OPD fee (INR)" name="opdFee" value={form.opdFee} onChange={update} type="number" min="0" />
          <Field label="Follow-up fee (INR)" name="followUpFee" value={form.followUpFee} onChange={update} type="number" min="0" />
          <Field label="Empanelment / billing preferences" name="billingPreferences" value={form.billingPreferences} onChange={update} />
          <Field label="Languages spoken (comma separated)" name="languages" value={form.languages} onChange={update} placeholder="English, Kannada, Hindi" />
        </Section>
      </>}

      {isOrganisation && <>
        <Section title={accountType === "diagnostic_centre" ? "Diagnostic centre details" : "Pharmacy details"} description="Organisation-specific information. You can add branch-level details after initial registration.">
          <Field label="Organisation / centre name" name="organizationName" value={form.organizationName} onChange={update} required />
          <Field label="Legal entity name" name="legalName" value={form.legalName} onChange={update} />
          <Field label="Organisation type" name="organisationType" value={form.organisationType} onChange={update} options={accountType === "diagnostic_centre" ? ["Diagnostic Centre", "Pathology Laboratory", "Imaging Centre", "Hospital / Multi-specialty"] : ["Retail Pharmacy", "Hospital Pharmacy", "Wholesale Pharmacy", "Online Pharmacy"]} />
          <Field label="Registration / establishment ID" name="registrationId" value={form.registrationId} onChange={update} />
          <Field label="Primary contact person" name="contactPerson" value={form.contactPerson} onChange={update} required />
          <Field label="Official email" name="organisationEmail" value={form.organisationEmail} onChange={update} type="email" />
          <Field label="Contact mobile" name="organisationPhone" value={form.organisationPhone} onChange={update} type="tel" />
          <Field label="Address" name="organisationAddress" value={form.organisationAddress} onChange={update} />
          <Field label="City" name="organisationCity" value={form.organisationCity} onChange={update} /><Field label="State" name="organisationState" value={form.organisationState} onChange={update} />
          <Field label="PIN code" name="organisationPinCode" value={form.organisationPinCode} onChange={update} />
          <Field label={accountType === "pharmacy" ? "Drug licence number" : "Facility / lab licence number"} name="licenceNumber" value={form.licenceNumber} onChange={update} />
          <Field label={accountType === "pharmacy" ? "Registered pharmacist in charge" : "Diagnostic services offered"} name={accountType === "pharmacy" ? "pharmacistInCharge" : "services"} value={accountType === "pharmacy" ? form.pharmacistInCharge : form.services} onChange={update} />
          <Field label="Operating hours" name="operatingHours" value={form.operatingHours} onChange={update} placeholder="e.g. Mon-Sat, 8 AM-8 PM" />
          <Field label="Number of branches" name="branches" value={form.branches} onChange={update} type="number" min="1" />
        </Section>
      </>}

      {accountType === "general_public" && <Section title="Personal details" description="You can add more profile information after creating your account."><Field label="Full name" name="fullName" value={form.fullName} onChange={update} required /><Field label="Mobile number" name="mobile" value={form.mobile} onChange={update} type="tel" /><Field label="Date of birth" name="dob" value={form.dob} onChange={update} type="date" /><Field label="City" name="city" value={form.city} onChange={update} /></Section>}

      {(isDoctor || isOrganisation) && <Section title="4. Document uploads" description="PDF, JPG or PNG files only; maximum 5 MB each. Documents are private and not publicly served."><div className="sm:col-span-2"><label className={labelClass} htmlFor="documents">Select relevant documents</label><input id="documents" name="documents" type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={update} className={inputClass} /><p className="mt-2 text-xs text-slate-500">Selected: {selectedDocs.length ? selectedDocs.map(f => f.name).join(", ") : "No files selected"}</p><ul className="mt-2 list-inside list-disc text-xs text-slate-500">{(isDoctor ? documentOptions.slice(0,8) : documentOptions.slice(8)).map(d => <li key={d}>{d}</li>)}</ul></div></Section>}
      {isDoctor && <Section title="5. Declarations & compliance"><div className="sm:col-span-2 space-y-3"><label className="flex items-start gap-3 text-sm text-slate-700"><input type="checkbox" name="credentialsDeclaration" checked={form.credentialsDeclaration} onChange={update} className="mt-1" /><span>I confirm that the information and documents submitted are authentic, accurate and legally valid.</span></label><label className="flex items-start gap-3 text-sm text-slate-700"><input type="checkbox" name="ethicsDeclaration" checked={form.ethicsDeclaration} onChange={update} className="mt-1" /><span>I declare that I am not under an active suspension and have disclosed any relevant disciplinary proceedings to the platform.</span></label></div></Section>}
      <div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Do not upload actual Aadhaar numbers or unnecessary identity data. This local development version is not an approved identity-verification service. Obtain appropriate consent and implement secure verification, access controls and retention rules before collecting real credentials.</div>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      <button type="submit" disabled={loading} className="w-full rounded-xl bg-emerald-800 px-5 py-3.5 font-bold text-white transition hover:bg-emerald-900 disabled:opacity-60">{loading ? "Creating account..." : "Create account"}</button>
    </form>
    <p className="mt-7 text-center text-sm text-slate-500">Already registered? <button type="button" onClick={onBackToLogin} className="font-bold text-emerald-800 hover:text-emerald-900">Sign in</button></p>
    <p className="mt-5 text-center text-xs text-slate-400">© {new Date().getFullYear()} Medigrids</p>
  </div></main>;
}
