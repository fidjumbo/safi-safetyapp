import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect } from "react";
import { api } from "../lib/api";
import { AREAS } from "../utils/constants";
import { ShieldCheck, Upload } from "lucide-react";

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const section =
    searchParams.get("section") === "safety" ? "safety" : "permits";
  const isSafety = section === "safety";
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: isSafety ? "SAFETY_PERSONNEL" : "OPERATOR",
    company: "",
    area: "Area A",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const update = (key, value) => setForm((s) => ({ ...s, [key]: value }));
  const [companies, setCompanies] = useState([]);
  const [officialIdFile, setOfficialIdFile] = useState(null);
  const [officialIdPreview, setOfficialIdPreview] = useState("");

  const availableCompanies =
    !isSafety && form.role === "OPERATOR"
      ? companies.filter((company) =>
          ["NLNG", "AMAIDEN"].includes(company.name?.trim().toUpperCase()),
        )
      : companies;

  useEffect(() => {
    api
      .get("/reference/registration-options")
      .then(({ data }) => setCompanies(data.companies || []))
      .catch(() => setError("Unable to load companies. Please refresh."));
  }, []);

  useEffect(() => {
    return () => {
      if (officialIdPreview) {
        URL.revokeObjectURL(officialIdPreview);
      }
    };
  }, [officialIdPreview]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!officialIdFile) {
      setError("Please upload your official ID card image.");
      return;
    }

    if (officialIdFile.size > 5 * 1024 * 1024) {
      setError("Your ID image must not exceed 5 MB.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(officialIdFile.type)) {
      setError("Only JPG, PNG, and WebP images are allowed.");
      return;
    }

    setBusy(true);

    try {
      const registrationData = { ...form, section };

      if (registrationData.role === "SAFETY_PERSONNEL") {
        delete registrationData.area;
      }

      const payload = new FormData();

      Object.entries(registrationData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      payload.append("officialId", officialIdFile);

      const { data } = await api.post("/auth/register", payload);

      if (!data.onboardingToken) {
        throw new Error(
          "Onboarding session was not created. Please try again.",
        );
      }

      sessionStorage.setItem("safiOnboardingToken", data.onboardingToken);
      navigate("/onboarding", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration could not be completed.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-10 ${isSafety ? "[--accent:#1677ff] [--accent-dark:#0754c7] [--accent-soft:#eaf2ff]" : "[--accent:#079b91] [--accent-dark:#08766f] [--accent-soft:#e5f8f5]"}`}
    >
      <div className="mx-auto max-w-5xl">
        <div
          className={`relative overflow-hidden rounded-3xl p-7 text-white shadow-xl sm:p-10 ${isSafety ? "bg-[#071d3a]" : "bg-[#062d35]"}`}
        >
          <div className="absolute -right-20 -top-36 h-80 w-80 rounded-full border-[55px] border-white/[0.05]" />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-[var(--accent)]">
                <ShieldCheck size={27} />
              </span>
              <div>
                <p className="text-2xl font-black tracking-widest">SAFI</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                  Safety & Permit Operations
                </p>
              </div>
            </div>
            <Link
              to={`/login?section=${section}`}
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Sign in
            </Link>
          </div>

          <div className="relative mt-10 max-w-2xl">
            <span className="inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-black uppercase tracking-wider text-white">
              New account registration
            </span>
            <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
              {isSafety ? "Join Safety Check." : "Join Permit Tracker."}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Submit your details and official identification to request secure
              access to SAFI.
            </p>
          </div>
        </div>

        <div className="mt-7 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
          <div className="border-b border-slate-100 px-6 py-6 sm:px-9">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent-dark)]">
              Access request
            </p>
            <h2 className="mt-2 text-2xl font-black text-[#071d3a] sm:text-3xl">
              Registration details
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Enter your details exactly as they appear on your official
              identification.
            </p>
          </div>

          <form
            onSubmit={submit}
            className="grid gap-6 p-6 sm:grid-cols-2 sm:p-9"
          >
            <Field label="First name">
              <input
                required
                value={form.firstName}
                onChange={(e) => update("firstName", e.target.value)}
                className={input}
                placeholder="Enter first name"
              />
            </Field>

            <Field label="Last name">
              <input
                required
                value={form.lastName}
                onChange={(e) => update("lastName", e.target.value)}
                className={input}
                placeholder="Enter last name"
              />
            </Field>

            <Field label="Email address">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className={input}
                placeholder="name@company.com"
              />
            </Field>

            <Field label="Phone number">
              <input
                required
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className={input}
                placeholder="Enter phone number"
              />
            </Field>

            {!isSafety && (
              <Field label="Account category">
                <select
                  value={form.role}
                  onChange={(e) => {
                    setForm((current) => ({
                      ...current,
                      role: e.target.value,
                      company: "",
                    }));
                  }}
                  className={input}
                >
                  <option value="OPERATOR">Operator — Permit Tracker</option>
                  <option value="SAP_PERSONNEL">
                    SAP Personnel — Permit Tracker
                  </option>
                </select>
              </Field>
            )}

            {isSafety && (
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                <p className="text-xs font-black uppercase tracking-wider text-blue-700">
                  Safety Check registration
                </p>
                <p className="mt-2 text-lg font-black text-[#071d3a]">
                  Safety Personnel
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  Registration is restricted to Safety Personnel.
                </p>
              </div>
            )}

            {!isSafety && (
              <Field label="Assigned area">
                <select
                  value={form.area}
                  onChange={(e) => update("area", e.target.value)}
                  className={input}
                >
                  {AREAS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </Field>
            )}

            <Field label="Company">
              <select
                required
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
                className={input}
              >
                <option value="">Select your company</option>
                {availableCompanies.map((company) => (
                  <option key={company._id} value={company._id}>
                    {company.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Password (minimum 10 characters)">
              <input
                required
                minLength="10"
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                className={input}
                placeholder="Create a secure password"
              />
            </Field>

            <div className="sm:col-span-2">
              <label className="block text-sm font-black text-slate-800">
                Official ID card <span className="text-red-600">*</span>
              </label>

              <div className="mt-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 transition hover:border-[var(--accent)] sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-dark)]">
                    <Upload size={27} />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">
                      Upload your official identification
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG or WebP · Maximum 5 MB
                    </p>
                  </div>
                  <label className="cursor-pointer rounded-xl bg-[var(--accent)] px-5 py-3 text-center text-sm font-black text-white transition hover:brightness-90">
                    Choose image
                    <input
                      required
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setOfficialIdFile(file);
                        setOfficialIdPreview(URL.createObjectURL(file));
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {officialIdPreview && (
                  <div className="mt-6 border-t border-slate-200 pt-5">
                    <p className="mb-3 text-xs font-black uppercase tracking-wider text-slate-500">
                      Selected ID preview
                    </p>
                    <img
                      src={officialIdPreview}
                      alt="Official ID preview"
                      className="max-h-56 rounded-xl border border-slate-200 bg-white object-contain shadow-sm"
                    />
                  </div>
                )}
              </div>
            </div>

            {error && (
              <p className="sm:col-span-2 rounded-xl border border-red-100 bg-red-50 p-4 text-sm font-semibold text-red-700">
                {error}
              </p>
            )}

            <button
              disabled={busy}
              className="sm:col-span-2 flex w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-4 text-sm font-black text-white shadow-lg shadow-[var(--accent)]/20 transition hover:brightness-90 disabled:opacity-60"
            >
              {busy ? "Submitting…" : "Submit registration request"}
            </button>

            <p className="sm:col-span-2 text-center text-xs leading-6 text-slate-400">
              Your official identification will be securely stored and reviewed
              by a SAFI administrator.
            </p>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          SAFI · Safety first. Every time.
        </p>
      </div>
    </div>
  );
}
const input =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10";
function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {children}
    </label>
  );
}
