import React, { useState } from "react";
import SignUp from "./SignUp";
import {
  Activity, ArrowRight, Eye, EyeOff, HeartPulse, LockKeyhole,
  Mail, ShieldCheck, Stethoscope, UserRound, CalendarDays,
  ClipboardList, LogOut, CheckCircle2, Menu
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-care-700 text-xl font-black text-white">M</div>
      <div><div className="text-xl font-extrabold tracking-tight text-slate-900">Medigrids</div><div className="text-[10px] font-semibold uppercase tracking-[.18em] text-care-700">Connected healthcare</div></div>
    </div>
  );
}

function LoginPage({ onLogin, onSignUp }) {
  const [role, setRole] = useState("general_public");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Email address is required.");
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address, e.g. name@example.com.");
      return;
    }

    setEmail(trimmedEmail);
    if (password.length < 6) {
      setError("Your password must contain at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password, role, remember })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to sign in. Please try again.");
      onLogin(data.user);
    } catch (err) {
      setError(err.message || "Could not reach the server. Make sure the Node.js server is running.");
    } finally {
      setLoading(false);
    }
  }

  function handleForgot() {
    setNotice("Password reset is a demo-only feature and has not been connected yet.");
    setError("");
  }

  return (
    <main className="min-h-screen bg-[#f5faf8] px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-7xl flex-col">
        <header className="flex items-center justify-between">
          <Brand />
          <div className="hidden items-center gap-2 rounded-full border border-care-100 bg-white px-4 py-2 text-xs font-semibold text-slate-600 sm:flex">
            <ShieldCheck size={16} className="text-care-600" /> Private & secure experience
          </div>
        </header>

        <section className="my-auto grid flex-1 items-center gap-10 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-12">
          <div className="relative hidden min-h-[620px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#10463d] via-[#126b59] to-[#19a78a] p-10 text-white shadow-soft lg:flex lg:flex-col lg:justify-between xl:p-14">
            <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border-[1px] border-white/10" />
            <div className="absolute -right-8 -top-4 h-48 w-48 rounded-full border-[1px] border-white/10" />
            <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-white/[0.06]" />
            <div className="relative z-10">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white/90">
                <Activity size={15} /> Scans and diagnostics, made simpler
              </div>
              <h1 className="max-w-lg text-5xl font-bold leading-[1.12] tracking-tight xl:text-[3.5rem]">
                Better care starts with <span className="text-[#9ef0d6]">being connected.</span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-7 text-white/75">
                One secure place to manage appointments, keep track of care, and stay connected with the people who matter to your health.
              </p>
            </div>

            <div className="relative z-10 space-y-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-white/15 p-3"><HeartPulse size={22} /></div>
                  <div>
                    <div className="font-semibold">Care that feels personal</div>
                    <div className="mt-1 text-sm leading-6 text-white/70">A simpler healthcare experience for every step of your journey.</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-white/70">
                <div className="flex -space-x-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#146b59] bg-[#d3f4e8] text-xs font-bold text-care-800">D</div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#146b59] bg-[#fbe5c7] text-xs font-bold text-amber-800">C</div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#146b59] bg-[#dbeafe] text-xs font-bold text-blue-800">+</div>
                </div>
                Designed for doctors, healthcare providers and the public
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[470px]">
            <div className="mb-8 lg:hidden">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-care-50 px-3 py-1.5 text-xs font-semibold text-care-700">
                <Activity size={14} /> Scans and diagnostics, made simpler
              </div>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                Welcome to better care.
              </h1>
              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">One place to stay connected to your healthcare journey.</p>
            </div>

            <div className="rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-[0_20px_65px_rgba(15,68,57,0.08)] sm:p-9">
              <div className="mb-7">
                <p className="text-sm font-bold text-care-700">WELCOME BACK</p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[2rem]">Sign in to Medigrids</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">Choose your account type to continue securely.</p>
              </div>

              <div className="mb-6">
                <label htmlFor="accountType" className="mb-2 block text-sm font-semibold text-slate-700">Account category</label>
                <select id="accountType" value={role} onChange={e => setRole(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-care-600 focus:ring-1 focus:ring-care-600">
                  <option value="general_public">General Public</option>
                  <option value="doctor">Doctor</option>
                  <option value="diagnostic_centre">Diagnostic Centre</option>
                  <option value="pharmacy">Pharmacy</option>
                </select>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-700">Email address</label>
                  <div className="field-wrap">
                    <Mail size={18} className="shrink-0 text-slate-400" />
                    <input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        setError("");
                      }}
                      className="field-input"
                      required
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor="password" className="block text-sm font-semibold text-slate-700">Password</label>
                    <button type="button" onClick={handleForgot} className="text-xs font-bold text-care-700 hover:text-care-900">Forgot password?</button>
                  </div>
                  <div className="field-wrap">
                    <LockKeyhole size={18} className="shrink-0 text-slate-400" />
                    <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password"
                      placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)}
                      className="field-input" required minLength={6} />
                    <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
                      onClick={() => setShowPassword(v => !v)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-500">
                  <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-care-600" />
                  Keep me signed in
                </label>

                {error && <div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm leading-5 text-rose-700">{error}</div>}
                {notice && <div role="status" className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-800">{notice}</div>}

                <button type="submit" disabled={loading}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-care-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-care-600/20 transition hover:bg-care-700 focus:outline-none focus:ring-4 focus:ring-care-100 disabled:cursor-wait disabled:opacity-70">
                  {loading ? "Signing you in..." : `Sign in as ${{doctor: "Doctor", diagnostic_centre: "Diagnostic Centre", pharmacy: "Pharmacy", general_public: "General Public"}[role]}`}
                  {!loading && <ArrowRight size={17} />}
                </button>
              </form>
              
              <div className="mt-5 text-center">
                <p className="text-sm text-slate-500">
                  Don't have an account?
                </p>
                <button
                  type="button"
                  onClick={onSignUp}
                  className="mt-2 font-bold text-care-700 hover:text-care-900"
                >
                  Create an account
                </button>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={15} className="text-care-600" /> Your health journey deserves thoughtful care.
              </div>
            </div>
            <p className="mt-5 text-center text-xs leading-5 text-slate-400">Medigrids portal · Local development environment.</p>
          </div>
        </section>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200/70 py-5 text-xs text-slate-400 sm:flex-row">
          <span>© {new Date().getFullYear()} Medigrids. Healthcare, connected.</span>
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-care-500" /> Built for care, on every screen</span>
        </footer>
      </div>
    </main>
  );
}

function Dashboard({ user, onLogout }) {
  const doctor = user.role === "doctor";
  const accountLabel = { doctor: "Doctor", diagnostic_centre: "Diagnostic Centre", pharmacy: "Pharmacy", general_public: "General Public" }[user.role] || "Account";
  const cards = doctor
    ? [
        { icon: CalendarDays, title: "Appointments", value: "08", note: "Today's schedule" },
        { icon: UserRound, title: "My patients", value: "124", note: "Patient directory" },
        { icon: ClipboardList, title: "Care notes", value: "12", note: "Pending review" }
      ]
    : [
        { icon: CalendarDays, title: "Appointments", value: "02", note: "Upcoming visits" },
        { icon: ClipboardList, title: "Health records", value: "04", note: "Your saved records" },
        { icon: HeartPulse, title: "Care overview", value: "Good", note: "Your health space" }
      ];
  return (
    <main className="min-h-screen bg-[#f5faf8]">
      <header className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Brand />
          <button onClick={onLogout} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700">
            <LogOut size={16} /><span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="mb-9 rounded-3xl bg-gradient-to-r from-care-900 to-care-600 p-7 text-white sm:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold"><CheckCircle2 size={14} /> Demo sign-in successful</div>
          <p className="text-sm font-medium text-white/70">{`${accountLabel.toUpperCase()} WORKSPACE`}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{doctor ? "Welcome to your care dashboard." : `Welcome to your ${accountLabel.toLowerCase()} space.`}</h1>
          <p className="mt-3 max-w-2xl break-words text-sm leading-6 text-white/75">Signed in as {user.email}. This is a placeholder page for the {accountLabel} experience. Account status: {user.accountStatus || "unknown"}.</p>
        </div>
        <div className="mb-6 flex items-end justify-between">
          <div><h2 className="text-xl font-extrabold text-slate-900">Your overview</h2><p className="mt-1 text-sm text-slate-500">Sample content to help shape the next stage.</p></div>
          <span className="rounded-full bg-care-50 px-3 py-1.5 text-xs font-bold capitalize text-care-700">{accountLabel} portal</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ icon: Icon, title, value, note }) => (
            <div key={title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between"><div className="rounded-xl bg-care-50 p-3 text-care-700"><Icon size={21} /></div><span className="text-xs font-medium text-slate-400">Placeholder</span></div>
              <p className="mt-6 text-sm font-semibold text-slate-500">{title}</p>
              <p className="mt-1 text-3xl font-extrabold text-slate-900">{value}</p>
              <p className="mt-2 text-sm text-slate-400">{note}</p>
            </div>
          ))}
        </div>
        <div className="mt-7 rounded-2xl border border-dashed border-care-200 bg-white/70 p-6">
          <h3 className="font-bold text-slate-800">Next step</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">This page is intentionally a dummy dashboard. You can now replace these sample cards with real {doctor ? "appointments, patient workflows, and care tools" : "appointments, health records, and profile features"}.</p>
        </div>
      </div>
    </main>
  );
}


export default function App() {
  const [user, setUser] = useState(null);
  const [showSignUp, setShowSignUp] = useState(false);

  if (user) {
    return (
      <Dashboard
        user={user}
        onLogout={() => setUser(null)}
      />
    );
  }

  if (showSignUp) {
    return (
      <SignUp
        onBackToLogin={() => setShowSignUp(false)}
      />
    );
  }

  return (
    <LoginPage
      onLogin={setUser}
      onSignUp={() => setShowSignUp(true)}
    />
  );
}
