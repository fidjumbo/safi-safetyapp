import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus, Search, Pencil, Power, X } from "lucide-react";
import { api } from "../lib/api";

const emptyForm = {
  name: "",
  code: "",
  description: "",
};

export default function CompaniesPage() {
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-companies"],
    queryFn: async () => (await api.get("/companies")).data,
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingId) {
        return api.patch(`/companies/${editingId}`, form);
      }
      return api.post("/companies", form);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-companies"] });
      qc.invalidateQueries({ queryKey: ["registration-options"] });
      setForm(emptyForm);
      setEditingId(null);
      setShowForm(false);
      setError("");
      setSuccess(
        editingId
          ? "Company updated successfully."
          : "Company added successfully.",
      );
    },
    onError: (err) => {
      setError(err.response?.data?.message || "Unable to save company.");
      setSuccess("");
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }) =>
      api.patch(`/companies/${id}`, { isActive }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-companies"] });
      qc.invalidateQueries({ queryKey: ["registration-options"] });
      setSuccess("Company status updated.");
      setError("");
    },
    onError: (err) => {
      setError(
        err.response?.data?.message || "Unable to update company status.",
      );
      setSuccess("");
    },
  });

  const companies = (data?.companies || []).filter((company) =>
    company.name.toLowerCase().includes(search.toLowerCase()),
  );

  const startEdit = (company) => {
    setEditingId(company._id);
    setForm({
      name: company.name || "",
      code: company.code || "",
      description: company.description || "",
    });
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    saveMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-[1500px]">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-black text-brand-950">
            Company Management
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Manage the companies available during personnel registration.
          </p>
        </div>

        <button
          onClick={openNewForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-brand-900 px-5 py-3 font-bold text-white shadow-lg transition hover:bg-brand-800"
        >
          <Plus size={18} />
          Add company
        </button>
      </div>

      {success && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={submit}
          className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-panel md:p-7"
        >
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-black text-brand-950">
              {editingId ? "Edit company" : "Add a new company"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Company name">
              <input
                required
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputClass}
                placeholder="Enter company name"
              />
            </Field>

            <Field label="Company code (optional)">
              <input
                maxLength={30}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                className={inputClass}
                placeholder="e.g. ABC"
              />
            </Field>

            <div className="md:col-span-2">
              <Field label="Description (optional)">
                <textarea
                  maxLength={300}
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className={inputClass}
                  placeholder="Brief company description"
                />
              </Field>
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded-xl bg-brand-900 px-6 py-3 font-bold text-white hover:bg-brand-800 disabled:opacity-60"
            >
              {saveMutation.isPending
                ? "Saving..."
                : editingId
                  ? "Save changes"
                  : "Add company"}
            </button>

            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-300 px-6 py-3 font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-7 rounded-2xl border border-slate-200 bg-white shadow-panel">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-black text-brand-950">Registered companies</h2>
            <p className="mt-1 text-xs text-slate-500">
              {data?.companies?.length || 0} companies in your database
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-slate-400">
            Loading companies...
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-red-600">
            Unable to load companies. Please refresh and try again.
          </div>
        ) : companies.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Code</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr key={company._id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-blue-700">
                          <Building2 size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-brand-950">
                            {company.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {company.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {company.code || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                          company.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {company.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(company)}
                          className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          disabled={toggleMutation.isPending}
                          onClick={() =>
                            toggleMutation.mutate({
                              id: company._id,
                              isActive: !company.isActive,
                            })
                          }
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-50 ${
                            company.isActive
                              ? "bg-red-50 text-red-700 hover:bg-red-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          <Power size={14} />
                          {company.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Building2 className="mx-auto text-slate-300" size={38} />
            <h3 className="mt-4 font-bold text-brand-950">
              No companies found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Add a company to make it available for eligible personnel during
              registration.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100";

function Field({ label, children }) {
  return (
    <label className="block text-sm font-semibold text-slate-700">
      {label}
      {children}
    </label>
  );
}
