
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { AREAS } from "../utils/constants";
import { CalendarDays, ClipboardList, ChevronLeft, ChevronRight } from "lucide-react";

const todayInNigeria = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-NG", {
    timeZone: "Africa/Lagos",
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function PermitDailyRegisterPage() {
  const [date, setDate] = useState(todayInNigeria());
  const [area, setArea] = useState("ALL");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["daily-permit-register", date, area, page],
    queryFn: async () => {
      const response = await api.get("/permits/operator", {
        params: {
          date,
          area: area === "ALL" ? undefined : area,
          page,
          limit: 100,
        },
      });

      return response.data;
    },
    staleTime: 10000,
    refetchInterval: 30000,
  });

  const permits = data?.permits || [];

  const statusStyle = (status) => {
    if (status === "MATCHED") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "REVIEW_REQUIRED") {
      return "bg-red-50 text-red-700";
    }

    return "bg-amber-50 text-amber-800";
  };

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-800">
          <ClipboardList size={25} />
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
            Permit Tracker
          </p>

          <h1 className="text-3xl font-black text-brand-950">
            Daily Permit Register
          </h1>
        </div>
      </div>

      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
        View all operator-signed permits recorded on a selected day.
        Filter by operational area or view the entire facility register.
      </p>

      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-xs font-bold text-slate-600">
            Register date

            <div className="relative mt-2">
              <CalendarDays
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              />
            </div>
          </label>

          <label className="block text-xs font-bold text-slate-600">
            Operational area

            <select
              value={area}
              onChange={(e) => {
                setArea(e.target.value);
                setPage(1);
              }}
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
            >
              <option value="ALL">All Areas</option>

              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-black text-brand-950">
              {area === "ALL" ? "All-area register" : `${area} register`}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {date} · Nigeria time (WAT)
            </p>
          </div>

          <span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800">
            {data?.total ?? 0} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Permit Number</th>
                <th className="px-5 py-4">Equipment Tag</th>
                <th className="px-5 py-4">Area</th>
                <th className="px-5 py-4">Discipline</th>
                <th className="px-5 py-4">Job Description</th>
                <th className="px-5 py-4">Operator</th>
                <th className="px-5 py-4">Submitted</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-slate-400">
                    Loading daily register...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-red-600">
                    Unable to load the daily register. Please try again.
                  </td>
                </tr>
              ) : permits.length > 0 ? (
                permits.map((permit) => (
                  <tr key={permit._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-brand-950">
                      {permit.permitNumber}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {permit.equipmentTag || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {permit.area}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {permit.discipline}
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-slate-600">
                      {permit.jobDescription || "—"}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {permit.submittedBy
                        ? `${permit.submittedBy.firstName} ${permit.submittedBy.lastName}`
                        : "Unknown"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDateTime(permit.submittedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(permit.status)}`}
                      >
                        {permit.status.replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-slate-400">
                    No operator permits were recorded for this date and area.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
          <p className="text-xs text-slate-500">
            Page {data?.page || 1} of {data?.pages || 1}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= (data?.pages || 1)}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
