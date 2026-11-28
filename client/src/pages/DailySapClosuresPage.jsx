
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";
import { api } from "../lib/api";
import { AREAS, DISCIPLINES } from "../utils/constants";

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

const statusStyle = (status) => {
  switch (status) {
    case "MATCHED":
      return "bg-emerald-50 text-emerald-700";
    case "UNMATCHED_CLOSURE":
      return "bg-red-50 text-red-700";
    case "REVIEW_REQUIRED":
      return "bg-amber-50 text-amber-800";
    default:
      return "bg-slate-100 text-slate-600";
  }
};

export default function DailySapClosuresPage() {
  const [date, setDate] = useState(todayInNigeria());
  const [area, setArea] = useState("ALL");
  const [discipline, setDiscipline] = useState("ALL");
  const [matchStatus, setMatchStatus] = useState("ALL");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: [
      "daily-sap-closures",
      date,
      area,
      discipline,
      matchStatus,
      page,
    ],
    queryFn: async () => {
      const response = await api.get("/permits/sap-closures", {
        params: {
          date,
          area: area === "ALL" ? undefined : area,
          discipline: discipline === "ALL" ? undefined : discipline,
          matchStatus: matchStatus === "ALL" ? undefined : matchStatus,
          page,
          limit: 25,
        },
      });

      return response.data;
    },
    staleTime: 10000,
    refetchInterval: 30000,
  });

  const closures = data?.closures || [];
  const summary = data?.summary || {};

  const updateFilter = (setter, value) => {
    setter(value);
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-[1600px]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-brand-800">
            <ClipboardList size={25} />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">
              Permit Tracker
            </p>

            <h1 className="text-2xl font-black text-brand-950 sm:text-3xl">
              Daily SAP Job Closures
            </h1>
          </div>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isFetching ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-500">
        Monitor every job recorded as closed in SAP. SAFI automatically
        identifies closures that match operator-signed permits and flags
        those without a matching record.
      </p>

      {/* Daily summary */}
      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total SAP closures"
          value={summary.total}
          color="text-brand-950"
        />

        <SummaryCard
          label="Matched"
          value={summary.matched}
          color="text-emerald-700"
        />

        <SummaryCard
          label="Unmatched"
          value={summary.unmatched}
          color="text-red-600"
        />

        <SummaryCard
          label="Review required"
          value={summary.reviewRequired}
          color="text-amber-700"
        />
      </section>

      {/* Filters */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
        <div className="mb-4">
          <h2 className="font-black text-brand-950">Filter closed jobs</h2>
          <p className="mt-1 text-xs text-slate-500">
            Select a date and narrow the records by area, discipline or
            matching status.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Closure date">
            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={date}
                onChange={(e) => updateFilter(setDate, e.target.value)}
                className="filter-input pl-10"
              />
            </div>
          </FilterField>

          <FilterField label="Operational area">
            <select
              value={area}
              onChange={(e) => updateFilter(setArea, e.target.value)}
              className="filter-input"
            >
              <option value="ALL">All areas</option>
              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Discipline">
            <select
              value={discipline}
              onChange={(e) =>
                updateFilter(setDiscipline, e.target.value)
              }
              className="filter-input"
            >
              <option value="ALL">All disciplines</option>
              {DISCIPLINES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FilterField>

          <FilterField label="Matching status">
            <select
              value={matchStatus}
              onChange={(e) =>
                updateFilter(setMatchStatus, e.target.value)
              }
              className="filter-input"
            >
              <option value="ALL">All statuses</option>
              <option value="MATCHED">Matched</option>
              <option value="UNMATCHED_CLOSURE">Unmatched</option>
              <option value="REVIEW_REQUIRED">Review required</option>
            </select>
          </FilterField>
        </div>
      </section>

      {/* Closure records */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-black text-brand-950">
              {area === "ALL" ? "All-area SAP closures" : `${area} SAP closures`}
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
          <table className="w-full min-w-[1250px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Permit number</th>
                <th className="px-5 py-4">Work order</th>
                <th className="px-5 py-4">Notification</th>
                <th className="px-5 py-4">Area</th>
                <th className="px-5 py-4">Discipline</th>
                <th className="px-5 py-4">Job description</th>
                <th className="px-5 py-4">Entered by</th>
                <th className="px-5 py-4">Closed at</th>
                <th className="px-5 py-4">Match status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="9" className="px-5 py-12 text-center text-slate-400">
                    Loading SAP closures...
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan="9" className="px-5 py-12 text-center text-red-600">
                    Unable to load SAP closures. Please try again.
                  </td>
                </tr>
              ) : closures.length > 0 ? (
                closures.map((closure) => (
                  <tr key={closure._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-bold text-brand-950">
                      {closure.permitNumber}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {closure.workOrderNumber || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {closure.notificationNumber || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {closure.area}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {closure.discipline}
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-slate-600">
                      {closure.jobDescription || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-700">
                      {closure.enteredBy
                        ? `${closure.enteredBy.firstName} ${closure.enteredBy.lastName}`
                        : "Unknown"}
                      {closure.enteredBy?.radioNumber && (
                        <span className="mt-1 block text-xs text-slate-400">
                          Radio: {closure.enteredBy.radioNumber}
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                      {formatDateTime(closure.closedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${statusStyle(closure.matchStatus)}`}
                      >
                        {closure.matchStatus?.replaceAll("_", " ") || "UNKNOWN"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-5 py-12 text-center text-slate-400">
                    No SAP closures found for the selected filters.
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

function SummaryCard({ label, value, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-black ${color}`}>
        {value ?? "—"}
      </p>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <label className="block text-xs font-bold text-slate-600">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
