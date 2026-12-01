
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ClipboardCheck,
  ArrowUpRight,
  Activity,
  LockKeyhole,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#F4F7FC]">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-emerald-200/30 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 h-16 shrink-0 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 md:px-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#102849] text-white shadow-lg shadow-blue-950/20">
              <ShieldCheck size={25} strokeWidth={2.4} />
            </div>

            <div>
              <p className="text-xl font-black tracking-[0.17em] text-[#102849]">
                SAFI
              </p>
              <p className="text-[9px] font-bold uppercase tracking-[0.19em] text-slate-500">
                Safety Operations
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold text-emerald-800 sm:text-xs">
              Safety is our priority
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-start px-5 py-7 md:justify-center md:px-10 md:py-4">
        {/* Introduction */}
        <div className="mx-auto w-full max-w-3xl shrink-0 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-3 py-1.5 shadow-sm">
            <Activity size={13} className="text-blue-700" />
            <span className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-blue-900 sm:text-[15px]">
              One platform. Two operational functions.
            </span>
          </div>

          <h1 className="text-3xl font-black leading-[1.08] tracking-tight text-[#102849] sm:text-4xl md:text-5xl">
            Welcome to <span className="text-blue-700">SAFI.</span>
            <br />
            <span className="text-slate-700">Choose your workspace.</span>
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-xs leading-5 text-slate-600 sm:text-sm md:text-base">
            A unified platform supporting high-risk work visibility, permit
            traceability and safer industrial operations.
          </p>
        </div>

        {/* Two operational sections */}
        <div className="mx-auto mt-6 grid w-full max-w-5xl grid-cols-1 gap-5 sm:mt-8 sm:grid-cols-2 sm:gap-5 md:gap-6">

          {/* Safety Check */}
          <Link
            to="/login?section=safety"
             className="group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br 
             from-[#174D91] via-[#123C73] to-[#0B2850] p-5 text-white shadow-xl shadow-blue-950/15 
             transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 
             focus:ring-blue-300 sm:min-h-[320px] sm:rounded-3xl sm:p-6 md:min-h-[340px] md:p-7"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[30px] border-white/[0.06] transition duration-500 group-hover:scale-110" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur-sm transition group-hover:scale-105 sm:h-16 sm:w-16 sm:rounded-3xl">
                <ShieldCheck size={32} strokeWidth={1.8} />
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[8px] font-extrabold uppercase text-blue-100 sm:px-3 sm:text-[9px]">
                Workspace 01
              </span>
            </div>

            <div className="relative mt-auto pt-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-200 sm:text-[10px]">
                Workplace safety
              </p>

              <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl md:text-3xl">
                SAFETY CHECK
              </h2>

              <p className="mt-2 max-w-sm text-xs leading-5 text-blue-100 sm:text-xs md:text-sm">
                Monitor active high-risk jobs and help authorized safety
                personnel maintain visibility of ongoing work.
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/20 pt-3 sm:mt-4 sm:pt-4">
                <span className="text-[9px] font-extrabold uppercase tracking-wider sm:text-[10px]">
                  Enter Safety Check
                </span>

                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-blue-900 transition duration-300 group-hover:translate-x-1 sm:h-10 sm:w-10">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </div>
          </Link>

          {/* Permit Tracker */}
          <Link
            to="/login?section=permits"
            className="group relative flex min-h-[290px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br
             from-[#078779] via-[#07685F] to-[#064B48] p-5 text-white shadow-xl shadow-emerald-950/15
              transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 
              focus:ring-emerald-300 sm:min-h-[320px] sm:rounded-3xl sm:p-6 md:min-h-[340px] md:p-7"
          >
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[30px] border-white/[0.06] transition duration-500 group-hover:scale-110" />

            <div className="relative flex items-start justify-between gap-2">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/20 bg-white/15 shadow-lg backdrop-blur-sm transition group-hover:scale-105 sm:h-16 sm:w-16 sm:rounded-3xl">
                <ClipboardCheck size={32} strokeWidth={1.8} />
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-2 py-1 text-[8px] font-extrabold uppercase text-emerald-100 sm:px-3 sm:text-[9px]">
                Workspace 02
              </span>
            </div>

            <div className="relative mt-auto pt-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-emerald-200 sm:text-[10px]">
                Permit accountability
              </p>

              <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl md:text-3xl">
                PERMIT TRACKER
              </h2>

              <p className="mt-2 max-w-sm text-xs leading-5 text-emerald-100 sm:text-xs md:text-sm">
                Record operator permits, track SAP job closures and identify
                records that require review.
              </p>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/20 pt-3 sm:mt-4 sm:pt-4">
                <span className="text-[9px] font-extrabold uppercase tracking-wider sm:text-[10px]">
                  Enter Permit Tracker
                </span>

                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-emerald-900 transition duration-300 group-hover:translate-x-1 sm:h-10 sm:w-10">
                  <ArrowUpRight size={20} />
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <footer className="mx-auto mt-5 flex w-full max-w-5xl shrink-0 items-center justify-between gap-3 border-t border-slate-200 pt-3">
          <p className="text-[9px] font-semibold text-slate-500 sm:text-[15px]">
            SAFI — Safety first. Every time.
          </p>

          <div className="flex items-center gap-1.5 text-right text-[9px] text-slate-500 sm:text-[15px]">
            <LockKeyhole size={17} />
            <span>Restricted access for authorized personnel</span>
          </div>
        </footer>
      </section>
    </main>
  );
}
