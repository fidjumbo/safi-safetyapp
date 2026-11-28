import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Clock3 } from "lucide-react";

export default function RegistrationPendingPage() {
  useEffect(() => {
  sessionStorage.removeItem("safiOnboardingToken");
}, []);
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-10">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-panel md:p-10">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-amber-50 text-amber-600">
          <Clock3 size={38} />
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
          Registration completed
        </p>

        <h1 className="mt-3 text-3xl font-black text-brand-950">
          Awaiting approval
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-600">
          Your profile has been completed successfully. Your registration is
          now awaiting administrator approval.
        </p>

        <div className="mt-7 rounded-2xl bg-slate-50 p-5 text-left">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-600" size={22} />
            <span className="text-sm font-semibold text-slate-800">
              Profile submitted successfully
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            You will be able to sign in and access your assigned SAFI section
            once an administrator approves your account.
          </p>
        </div>

        <Link
          to="/"
          className="mt-8 inline-flex w-full justify-center rounded-xl bg-brand-900 px-5 py-4 font-bold text-white hover:bg-brand-800"
        >
          Return to home
        </Link>
      </div>
    </main>
  );
}
