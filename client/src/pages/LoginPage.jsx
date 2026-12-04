import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ShieldCheck, LockKeyhole } from "lucide-react";
import { api } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const section = searchParams.get("section") || "permits";
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { data } = await api.post("/auth/login", { ...form, section });
      setSession(data);

     if (data.user.role === "SAFETY_PERSONNEL") {
  navigate("/safety");
} else if (data.user.role === "OPERATOR") {
  navigate("/permits");
} else if (data.user.role === "SAP_PERSONNEL") {
  navigate("/permits/record");
} else if (data.user.role === "ADMIN") {
  navigate("/admin/approvals");
} else {
  navigate("/unauthorized");
}

    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to sign in. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 lg:grid lg:grid-cols-[1.05fr_0.95fr] ${section === "safety" ? " [--accent:#1677ff] [--accent-dark:#0754c7] [--accent-soft:#eaf2ff]" : "[--accent:#079b91] [--accent-dark:#08766f] [--accent-soft:#e5f8f5]"}`}
    >
      <section
        className={`relative hidden min-h-screen overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16 ${section === "safety" ? "bg-[#071d3a]" : "bg-[#062d35]"}`}
      >
        <div className="absolute -right-36 -top-36 h-[580px] w-[580px] rounded-full border-[90px] border-white/[0.035]" />
        <div className="absolute -bottom-48 -left-40 h-[540px] w-[540px] rounded-full border-[80px] border-white/[0.035]" />
        <div className="absolute right-12 top-1/3 h-72 w-72 rounded-full bg-[var(--accent)] opacity-10 blur-[100px]" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[var(--accent)] text-white shadow-xl">
            <ShieldCheck size={31} strokeWidth={2.5} />
          </span>
          <div>
            <span className="text-3xl font-black tracking-[0.2em]">SAFI</span>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/50">
              Safety & Permit Operations
            </p>
          </div>
        </div>

        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            {section === "safety" ? "Safety Check" : "Permit Tracker"}
          </span>

          <h1 className="mt-8 text-5xl font-black leading-[1.12] tracking-tight xl:text-6xl">
            {section === "safety" ? (
              <>
                Safety is not a priority.{" "}
                <span className="text-[var(--accent)]">It's a standard.</span>
              </>
            ) : (
              <>
                Every permit. Every job.{" "}
                <span className="text-[var(--accent)]">Fully traceable.</span>
              </>
            )}
          </h1>

          <p className="mt-7 max-w-lg text-lg leading-8 text-slate-300">
            {section === "safety"
              ? "Strengthening workplace safety through awareness, accountability and responsible action."
              : "Supporting permit-to-work operations with reliable records, clear visibility and operational accountability."}
          </p>

          <div className="mt-12 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
              <ShieldCheck className="mb-3 text-[var(--accent)]" size={25} />
              <p className="font-bold">Secure access</p>
              <p className="mt-1 text-xs text-slate-400">
                Controlled personnel access
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
              <LockKeyhole className="mb-3 text-[var(--accent)]" size={25} />
              <p className="font-bold">Operational trust</p>
              <p className="mt-1 text-xs text-slate-400">
                Responsible digital workflows
              </p>
            </div>
          </div>
        </div>

        <p className="relative text-xs font-medium tracking-wide text-slate-400">
          SAFI · Safety first. Every time.
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
        <form onSubmit={submit} className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--accent)] text-white">
              <ShieldCheck size={27} />
            </span>
            <div>
              <p className="text-2xl font-black tracking-widest text-[#071d3a]">
                SAFI
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Safety & Permit Operations
              </p>
            </div>
          </div>

          <div className="mb-8">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-4 py-2 text-xs font-black uppercase tracking-wider text-[var(--accent-dark)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              {section === "safety"
                ? "Safety Check Access"
                : "Permit Tracker Access"}
            </span>

            <h2 className="mt-6 text-4xl font-black tracking-tight text-[#071d3a] sm:text-5xl">
              Welcome back<span className="text-[var(--accent)]">.</span>
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              Sign in with your approved SAFI account to continue.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-bold text-slate-800">
                Email address
              </label>
              <input
                required
                type="email"
                autoComplete="username"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                placeholder="name@company.com"
              />
            </div>

            <div>
              <label className="text-sm font-bold text-slate-800">
                Password
              </label>
              <input
                required
                type="password"
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && (
            <p className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <button
            disabled={busy}
            className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[var(--accent)] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[var(--accent)]/20 transition hover:brightness-90 disabled:opacity-60"
          >
            <LockKeyhole size={18} />
            {busy ? "Signing in…" : "Sign in securely"}
          </button>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-semibold text-slate-400">
              NEW TO SAFI?
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <Link
            to={`/register?section=${section}`}
            className="flex w-full items-center justify-center rounded-xl border-2 border-[var(--accent)] bg-[var(--accent-soft)] px-5 py-4 text-sm font-black text-[var(--accent-dark)] transition hover:bg-[var(--accent)] hover:text-white"
          >
            Request account access
          </Link>

          <p className="mt-8 text-center text-xs leading-6 text-slate-400">
            Access is restricted to approved personnel. SAFI supports existing
            safety and permit-to-work processes.
          </p>
        </form>
      </section>
    </div>
  );
}
