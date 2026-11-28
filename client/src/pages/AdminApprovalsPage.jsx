
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

function UserAvatar({ user }) {
  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`;

  return user.profileImageUrl ? (
    <a href={user.profileImageUrl} target="_blank" rel="noopener noreferrer">
      <img
        src={user.profileImageUrl}
        alt="Profile photo"
        className="h-12 w-12 rounded-full border border-slate-200 object-cover"
      />
    </a>
  ) : (
    <div className="grid h-12 w-12 place-items-center rounded-full bg-brand-100 text-sm font-bold text-brand-900">
      {initials}
    </div>
  );
}

function DocumentImage({ url, label }) {
  return url ? (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      title={`View full ${label}`}
    >
      <img
        src={url}
        alt={label}
        className="h-20 w-32 rounded-lg border border-slate-200 object-cover transition hover:scale-105"
      />
      <span className="mt-1 block text-xs font-medium text-blue-600">
        View full image
      </span>
    </a>
  ) : (
    <span className="text-xs font-medium text-red-500">
      Image unavailable
    </span>
  );
}

export default function AdminApprovalsPage() {
  const qc = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-approvals"],
    queryFn: async () =>
      (
        await api.get("/admin/users", {
          params: { status: "PENDING", limit: 100 },
        })
      ).data,
  });

  const mutation = useMutation({
    mutationFn: ({ id, status }) =>
      api.patch(`/admin/users/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-approvals"] });
      qc.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });

  return (
    <div className="mx-auto max-w-[1500px]">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
        Administration
      </p>

      <h1 className="mt-2 text-3xl font-black text-brand-950">
        User Approvals
      </h1>

      <p className="mt-2 text-slate-500">
        Review registration details and verify both identification images
        before granting users access to SAFI.
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
        <p className="text-sm font-semibold text-slate-600">
          Pending registration requests
        </p>
        <p className="mt-1 text-3xl font-black text-brand-950">
          {isLoading ? "—" : data?.total ?? 0}
        </p>
      </div>

      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-panel">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Applicant</th>
              <th className="px-5 py-4">Official ID Card</th>
              <th className="px-5 py-4">Profile Photo</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Area</th>
              <th className="px-5 py-4">Contact</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-slate-400">
                  Loading pending applications…
                </td>
              </tr>
            ) : isError ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-red-500">
                  Unable to load applications. Please try again.
                </td>
              </tr>
            ) : data?.users?.length ? (
              data.users.map((u) => (
                <tr key={u._id}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} />
                      <div>
                        <p className="font-bold text-brand-950">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Pending approval
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <DocumentImage
                      url={u.officialIdImageUrl}
                      label="Official ID card"
                    />
                  </td>

                  <td className="px-5 py-4">
                    <DocumentImage
                      url={u.profileImageUrl}
                      label="Profile photo"
                    />
                  </td>

                  <td className="px-5 py-4">
                    {u.role?.replaceAll("_", " ")}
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
                    <button
                      disabled={mutation.isPending}
                      onClick={() =>
                        mutation.mutate({
                          id: u._id,
                          status: "APPROVED",
                        })
                      }
                      className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 disabled:opacity-50"
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="p-8 text-center text-slate-400">
                  There are no pending user approvals.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
