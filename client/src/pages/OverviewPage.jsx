import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  ClipboardList,
  AlertTriangle,
  Clock3,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { api } from "../lib/api";
import StatCard from "../components/StatCard";
import { useAuthStore } from "../store/authStore";

export default function OverviewPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading } = useQuery({
    queryKey: ["permit-summary"],
    queryFn: async () => (await api.get("/permits/summary")).data,
    enabled: ["ADMIN", "OPERATOR", "SAP_PERSONNEL"].includes(user?.role),
    staleTime: 15000,
    refetchInterval: 30000,
  });
  const safety = ["ADMIN", "SAFETY_PERSONNEL"].includes(user?.role);
  const permits = ["ADMIN", "OPERATOR", "SAP_PERSONNEL"].includes(user?.role);
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Operations overview
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-brand-950 md:text-4xl">
            Good day, {user?.firstName}
          </h1>
          <p className="mt-2 text-slate-500">
            A clear operational picture helps people make safer decisions.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
          <ShieldCheck size={16} /> Safety is everyone's responsibility
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {permits && (
          <StatCard
            label="Pending operator permits"
            value={isLoading ? "…" : data?.pendingPermits}
            hint="Awaiting SAP closure match"
            icon={Clock3}
            tone="amber"
          />
        )}
        {permits && (
          <StatCard
            label="Unmatched SAP closures"
            value={isLoading ? "…" : data?.unmatchedClosures}
            hint="Requires review and follow-up"
            icon={AlertTriangle}
            tone="red"
          />
        )}
        {permits && (
          <StatCard
            label="Matched permits"
            value={isLoading ? "…" : data?.matchedPermits}
            hint="Operator and SAP records aligned"
            icon={ClipboardList}
            tone="green"
          />
        )}
        {safety && (
          <StatCard
            label="Safety Check"
            value="Live"
            hint="Active high-risk work visibility"
            icon={Activity}
            tone="blue"
          />
        )}
      </div>
      <div className="mt-8 grid gap-5 xl:grid-cols-2">
        {safety && (
          <Link
            to="/safety"
            className="group rounded-3xl bg-brand-950 p-7 text-white shadow-panel transition hover:-translate-y-1 hover:bg-brand-900"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-safety-500 text-brand-950">
                <Activity size={25} />
              </span>
              <ArrowUpRight className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
            <h2 className="mt-8 text-2xl font-black">Safety Check</h2>
            <p className="mt-3 max-w-md leading-7 text-slate-300">
              Maintain visibility of active high-risk jobs and support timely
              attention from authorized Safety Personnel.
            </p>
            <p className="mt-7 text-sm font-bold text-safety-500">
              Open Safety Check →
            </p>
          </Link>
        )}
        {permits && (
          <Link
            to="/permits"
            className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-panel transition hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-brand-700">
                <ClipboardList size={25} />
              </span>
              <ArrowUpRight className="text-slate-400 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
            </div>
            <h2 className="mt-8 text-2xl font-black text-brand-950">
              Permit Tracker
            </h2>
            <p className="mt-3 max-w-md leading-7 text-slate-500">
              Trace operator-submitted permits against SAP job closures, retain
              pending records across days, and review unmatched closures.
            </p>
            <p className="mt-7 text-sm font-bold text-brand-700">
              Open Permit Tracker →
            </p>
          </Link>
        )}
      </div>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-6 text-slate-500 shadow-panel">
        <strong className="text-brand-950">Operational principle:</strong> SAFI
        is designed to support existing safety personnel, permit-to-work
        controls and approved operating procedures. An unmatched record is a
        prompt for investigation, not an automatic conclusion of wrongdoing.
      </div>
    </div>
  );
}
