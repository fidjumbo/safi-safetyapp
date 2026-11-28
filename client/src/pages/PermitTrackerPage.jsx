import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { AREAS, DISCIPLINES } from "../utils/constants";
import { useAuthStore } from "../store/authStore";

const field =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100";
export default function PermitTrackerPage() {
  const user = useAuthStore((s) => s.user);
  const qc = useQueryClient();
  const [notice, setNotice] = useState("");
  const [operator, setOperator] = useState({
    permitNumber: "",
    equipmentTag: "",
    area: user?.area || "Area A",
    discipline: "Mechanical",
    jobDescription: "",
  });
  const [closure, setClosure] = useState({
    permitNumber: "",
    workOrderNumber: "",
    notificationNumber: "",
    area: "Area A",
    discipline: "Mechanical",
    jobDescription: "",
    closedAt: new Date().toISOString().slice(0, 16),
  });
const permitsQuery = useQuery({
  queryKey: ["operator-permits"],
  queryFn: async () => (await api.get("/permits/operator?limit=8")).data,
  enabled: ["OPERATOR", "ADMIN"].includes(user?.role),
  staleTime: 10000,
});
 const closureQuery = useQuery({
  queryKey: ["sap-closures"],
  queryFn: async () => (await api.get("/permits/sap-closures?limit=8")).data,
  enabled: user?.role === "ADMIN",
  staleTime: 10000,
});
  const operatorMutation = useMutation({
    mutationFn: () => api.post("/permits/operator", operator),
    onSuccess: () => {
      setNotice(
        "Operator permit recorded. It will remain pending until a matching SAP closure is entered.",
      );
      setOperator((s) => ({
        ...s,
        permitNumber: "",
        equipmentTag: "",
        jobDescription: "",
      }));
      qc.invalidateQueries();
    },
    onError: (e) =>
      setNotice(e.response?.data?.message || "Could not submit permit."),
  });
  const closureMutation = useMutation({
    mutationFn: () =>
      api.post("/permits/sap-closures", {
        ...closure,
        closedAt: new Date(closure.closedAt).toISOString(),
      }),
    onSuccess: (r) => {
      setNotice(
        r.data.closure.matchStatus === "MATCHED"
          ? "SAP closure matched an operator permit."
          : "No matching operator permit found. This closure has been flagged for review.",
      );
      setClosure((s) => ({
        ...s,
        permitNumber: "",
        workOrderNumber: "",
        notificationNumber: "",
        jobDescription: "",
      }));
      qc.invalidateQueries();
    },
    onError: (e) =>
      setNotice(e.response?.data?.message || "Could not submit SAP closure."),
  });
  const isOperator = user?.role === "OPERATOR";
  const canSubmitOperator = user?.role === "OPERATOR";
  const canSubmitClosure = user?.role === "SAP_PERSONNEL";
  return (
    <div className="mx-auto max-w-[1500px]">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
        Permit operations
      </p>
      <h1 className="mt-2 text-3xl font-black text-brand-950">
        Permit Tracker
      </h1>
      <p className="mt-2 text-slate-500">
        Keep permit records traceable from operator submission through SAP job
        closure.
      </p>
      {notice && (
        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          {notice}
          <button
            onClick={() => setNotice("")}
            className="float-right font-bold"
          >
            Dismiss
          </button>
        </div>
      )}
      <div className="mt-7 grid gap-5 2xl:grid-cols-2">
        {canSubmitOperator && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              operatorMutation.mutate();
            }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel"
          >
            <h2 className="text-lg font-black text-brand-950">
              Record signed operator permit
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Submit the permit handled by the operator. It stays pending across
              day changes until a matching closure is entered.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Permit number">
                <input
                  required
                  className={field}
                  value={operator.permitNumber}
                  onChange={(e) =>
                    setOperator({ ...operator, permitNumber: e.target.value })
                  }
                />
              </Field>
              <Field label="Equipment tag (optional)">
                <input
                  className={field}
                  value={operator.equipmentTag}
                  onChange={(e) =>
                    setOperator({ ...operator, equipmentTag: e.target.value })
                  }
                />
              </Field>
              <SelectField
                label="Area"
                value={operator.area}
                onChange={(v) => setOperator({ ...operator, area: v })}
                options={AREAS}
              />
              <SelectField
                label="Discipline"
                value={operator.discipline}
                onChange={(v) => setOperator({ ...operator, discipline: v })}
                options={DISCIPLINES}
              />
              <Field label="Job description (optional)">
                <input
                  className={field}
                  value={operator.jobDescription}
                  onChange={(e) =>
                    setOperator({ ...operator, jobDescription: e.target.value })
                  }
                />
              </Field>
            </div>
            <button
              disabled={operatorMutation.isPending}
              className="mt-5 w-full rounded-xl bg-brand-900 px-4 py-3.5 font-bold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {operatorMutation.isPending
                ? "Saving…"
                : "Record operator permit"}
            </button>
          </form>
        )}
        {canSubmitClosure && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              closureMutation.mutate();
            }}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel"
          >
            <h2 className="text-lg font-black text-brand-950">
              Record SAP-closed job
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the reference details after the job has been closed in SAP.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Permit number">
                <input
                  required
                  className={field}
                  value={closure.permitNumber}
                  onChange={(e) =>
                    setClosure({ ...closure, permitNumber: e.target.value })
                  }
                />
              </Field>
              <Field label="Work order number (optional)">
                <input
                  className={field}
                  value={closure.workOrderNumber}
                  onChange={(e) =>
                    setClosure({ ...closure, workOrderNumber: e.target.value })
                  }
                />
              </Field>
              <Field label="Notification number (optional)">
                <input
                  className={field}
                  value={closure.notificationNumber}
                  onChange={(e) =>
                    setClosure({
                      ...closure,
                      notificationNumber: e.target.value,
                    })
                  }
                />
              </Field>
              <Field label="Closure date/time">
                <input
                  required
                  type="datetime-local"
                  className={field}
                  value={closure.closedAt}
                  onChange={(e) =>
                    setClosure({ ...closure, closedAt: e.target.value })
                  }
                />
              </Field>
              <SelectField
                label="Area"
                value={closure.area}
                onChange={(v) => setClosure({ ...closure, area: v })}
                options={AREAS}
              />
              <SelectField
                label="Discipline"
                value={closure.discipline}
                onChange={(v) => setClosure({ ...closure, discipline: v })}
                options={DISCIPLINES}
              />
              <Field label="Job description (optional)">
                <input
                  className={field}
                  value={closure.jobDescription}
                  onChange={(e) =>
                    setClosure({ ...closure, jobDescription: e.target.value })
                  }
                />
              </Field>
            </div>
            <button
              disabled={closureMutation.isPending}
              className="mt-5 w-full rounded-xl bg-brand-900 px-4 py-3.5 font-bold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {closureMutation.isPending
                ? "Checking match…"
                : "Submit SAP closure & match"}
            </button>
          </form>
        )}
      </div>
      {user?.role !== "SAP_PERSONNEL" && (
  <div className="mt-7 grid gap-5 2xl:grid-cols-2">
    <RecordTable
      title={
        isOperator
          ? "My recent permit records"
          : "Recent operator permit records"
      }
      records={permitsQuery.data?.permits || []}
      loading={permitsQuery.isLoading}
      type="permit"
    />

    {user?.role === "ADMIN" && (
      <RecordTable
        title="Recent SAP closure records"
        records={closureQuery.data?.closures || []}
        loading={closureQuery.isLoading}
        type="closure"
      />
    )}
  </div>
)}
      {user?.role === "ADMIN" && (
        <p className="mt-5 text-sm text-slate-500">
          Use the dedicated pending and unmatched views to investigate
          discrepancies and follow up.
        </p>
      )}
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label className="block text-xs font-bold text-slate-600">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}
function SelectField({ label, value, onChange, options }) {
  return (
    <Field label={label}>
      <select
        className={field}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Field>
  );
}
function RecordTable({ title, records, loading, type }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-panel">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="font-black text-brand-950">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Permit</th>
              <th className="px-5 py-3">Area</th>
              <th className="px-5 py-3">Discipline</th>
              <th className="px-5 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td
                  colSpan="4"
                  className="px-5 py-8 text-center text-slate-400"
                >
                  Loading records…
                </td>
              </tr>
            ) : records.length ? (
              records.map((r) => (
                <tr key={r._id}>
                  <td className="px-5 py-4 font-bold text-brand-950">
                    {r.permitNumber}
                  </td>
                  <td className="px-5 py-4 text-slate-600">{r.area}</td>
                  <td className="px-5 py-4 text-slate-600">{r.discipline}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${(type === "permit" ? r.status : r.matchStatus) === "MATCHED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}
                    >
                      {(type === "permit"
                        ? r.status
                        : r.matchStatus
                      ).replaceAll("_", " ")}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="px-5 py-8 text-center text-slate-400"
                >
                  No records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
