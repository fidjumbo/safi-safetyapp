import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { AlertTriangle, Clock3 } from "lucide-react";

export default function PermitRecordsPage({ kind }) {
  const pending = kind === "pending";
  const { data, isLoading, error } = useQuery({
    queryKey: [pending ? "pending-permits" : "unmatched-closures"],
    queryFn: async () =>
      (
        await api.get(
          pending
            ? "/permits/operator?status=PENDING_CLOSURE&limit=100"
            : "/permits/sap-closures?matchStatus=UNMATCHED_CLOSURE&limit=100",
        )
      ).data,
    refetchInterval: 30000,
    staleTime: 10000,
  });
  const records = pending ? data?.permits : data?.closures;
  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex items-center gap-3">
        <span
          className={`grid h-12 w-12 place-items-center rounded-2xl ${pending ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700"}`}
        >
          {pending ? <Clock3 /> : <AlertTriangle />}
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
            Permit Tracker review
          </p>
          <h1 className="text-3xl font-black text-brand-950">
            {pending ? "Pending operator permits" : "Unmatched SAP closures"}
          </h1>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
        {pending
          ? "These operator-submitted permits are waiting for SAP closure. They remain in SAFI across day boundaries until a matching closure is entered."
          : "These SAP-closed jobs do not currently have a matching operator-submitted permit. Review the record; a mismatch is not by itself proof of a safety violation."}
      </p>
      <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-black text-brand-950">
            Records requiring attention
          </h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
            {records?.length || 0} records
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Permit</th>
                <th className="px-5 py-3">Area</th>
                <th className="px-5 py-3">Discipline</th>
                <th className="px-5 py-3">
                  {pending ? "Submitted by" : "Entered by"}
                </th>
                <th className="px-5 py-3">
                  {pending ? "Submitted" : "SAP closed"}
                </th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Loading records…
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-red-600"
                  >
                    Unable to load records.
                  </td>
                </tr>
              ) : records?.length ? (
                records.map((r) => (
                  <tr key={r._id}>
                    <td className="px-5 py-4 font-bold text-brand-950">
                      {r.permitNumber}
                    </td>
                    <td className="px-5 py-4">{r.area}</td>
                    <td className="px-5 py-4">{r.discipline}</td>
                    <td className="px-5 py-4">
                      {pending
                        ? `${r.submittedBy?.firstName || ""} ${r.submittedBy?.lastName || ""}`
                        : `${r.enteredBy?.firstName || ""} ${r.enteredBy?.lastName || ""}`}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {new Date(
                        pending ? r.submittedAt : r.closedAt,
                      ).toLocaleString()}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                        {pending ? "PENDING CLOSURE" : "UNMATCHED"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    No records in this list.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
