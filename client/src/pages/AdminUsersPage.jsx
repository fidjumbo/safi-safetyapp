
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

function UserAvatar({ user }) {
  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`;

  return user.profileImageUrl ? (
    <img
      src={user.profileImageUrl}
      alt="Profile"
      className="h-12 w-12 rounded-full border border-slate-200 object-cover"
    />
  ) : (
    <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-900">
      {initials}
    </div>
  );
}

export default function AdminUsersPage() {
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-users", role, status],
    queryFn: async () =>
      (
        await api.get("/admin/users", {
          params: { role, status, limit: 100 },
        })
      ).data,
  });

  const mutation = useMutation({
    mutationFn: ({ id, next }) =>
      api.patch(`/admin/users/${id}/status`, { status: next }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  return (
    <div className="mx-auto max-w-[1500px]">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
        Administration
      </p>

      <h1 className="mt-2 text-3xl font-black text-brand-950">
        All Users
      </h1>

      <p className="mt-2 text-slate-500">
        View and manage all Operators, SAP Personnel and Safety Personnel
        registered on SAFI.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
        >
          <option value="">All roles</option>
          {["OPERATOR", "SAP_PERSONNEL", "SAFETY_PERSONNEL"].map((r) => (
            <option key={r} value={r}>
              {r.replaceAll("_", " ")}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="APPROVED">Approved</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-panel">
        <table className="w-full min-w-[1000px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Person</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Area</th>
              <th className="px-5 py-4">Contact</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400">
                  Loading users…
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan="6" className="p-8 text-center text-red-500">
                  Unable to load users. Please try again.
                </td>
              </tr>
            ) : data?.users?.length ? (
              data.users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} />

                      <div>
                        {u.status === "APPROVED" ? (
                          <Link
                            to={`/users/${u._id}`}
                            className="font-bold text-brand-950 hover:text-blue-600 hover:underline"
                          >
                            {u.firstName} {u.lastName}
                          </Link>
                        ) : (
                          <p className="font-bold text-brand-950">
                            {u.firstName} {u.lastName}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-slate-400">
                          {u.status === "APPROVED"
                            ? "View profile"
                            : "Account suspended"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    {u.role.replaceAll("_", " ")}
                  </td>

                  <td className="px-5 py-4">{u.area || "—"}</td>

                  <td className="px-5 py-4">
                    {u.email}
                    <br />
                    <span className="text-xs text-slate-400">
                      {u.phone}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        u.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {u.status === "APPROVED" ? (
                      <button
                        disabled={mutation.isPending}
                        onClick={() =>
                          mutation.mutate({
                            id: u._id,
                            next: "SUSPENDED",
                          })
                        }
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50"
                      >
                        Suspend
                      </button>
                    ) : (
                      <button
                        disabled={mutation.isPending}
                        onClick={() =>
                          mutation.mutate({
                            id: u._id,
                            next: "APPROVED",
                          })
                        }
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 disabled:opacity-50"
                      >
                        Reactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-400">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
