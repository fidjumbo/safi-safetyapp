import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ClipboardList,
  Users,
  LogOut,
  Activity,
  FileCheck2,
  AlertTriangle,
  Building2,
  UserCircle,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
    isActive
      ? "bg-white/12 text-white"
      : "text-slate-300 hover:bg-white/8 hover:text-white"
  }`;

function UserAvatar({ user, size = "h-10 w-10" }) {
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`;

  return user?.profileImageUrl ? (
    <img
      src={user.profileImageUrl}
      alt="Profile"
      className={`${size} rounded-full border-2 border-white/20 object-cover`}
    />
  ) : (
    <div
      className={`${size} grid place-items-center rounded-full bg-safety-500 font-bold text-brand-950`}
    >
      {initials || <UserCircle size={20} />}
    </div>
  );
}

export default function AppShell() {
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const navigate = useNavigate();

  const { data: profileData } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: async () => {
      const response = await api.get("/profiles/me");
      return response.data.profile;
    },
  });

  const avatarUser = profileData || user;

  const isSafety = user?.role === "SAFETY_PERSONNEL";
  const isOperator = user?.role === "OPERATOR";
  const isSapPersonnel = user?.role === "SAP_PERSONNEL";
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="min-h-screen bg-surface lg:flex">
      <aside className="w-full bg-brand-950 text-white lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex items-center gap-3 border-b border-white/10 px-6 py-5">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-safety-500 text-brand-950">
            <ShieldCheck size={25} />
          </div>

          <div>
            <p className="text-xl font-black tracking-[0.16em]">SAFI</p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Safety first. Every time.
            </p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto p-4 lg:flex-1 lg:flex-col">
          <p className="hidden px-4 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 lg:block">
            Workspace
          </p>

          <NavLink to="/profile" className={linkClass}>
            <UserCircle size={18} />
            My Profile
          </NavLink>

          {isSafety && (
            <NavLink to="/safety" className={linkClass}>
              <Activity size={18} />
              Safety Check
            </NavLink>
          )}

          {isSafety && (
            <NavLink to="/safety/kiosk" className={linkClass}>
              <ShieldCheck size={18} />
              Entrance kiosk
            </NavLink>
          )}

          {/* Operator Navigation */}
          {isOperator && (
            <NavLink to="/permits" end className={linkClass}>
              <ClipboardList size={18} />
              Daily SAP Job Closures
            </NavLink>
          )}

          {isOperator && (
            <NavLink to="/permits/record" className={linkClass}>
              <ClipboardList size={18} />
              Record Signed Permit
            </NavLink>
          )}

          {isOperator && (
            <NavLink to="/permits/unmatched" className={linkClass}>
              <AlertTriangle size={18} />
              Unmatched Closures
            </NavLink>
          )}

          {isOperator && (
            <NavLink to="/permits/pending" className={linkClass}>
              <FileCheck2 size={18} />
              Pending Permits
            </NavLink>
          )}

          {isOperator && (
            <NavLink to="/permits/daily-register" className={linkClass}>
              <ClipboardList size={18} />
              Daily Permit Register
            </NavLink>
          )}

          {/* SAP Personnel Navigation */}
          {isSapPersonnel && (
            <NavLink to="/permits/record" className={linkClass}>
              <ClipboardList size={18} />
              Input Closed Job
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin/approvals" className={linkClass}>
              <ShieldCheck size={18} />
              User Approvals
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin/users" className={linkClass}>
              <Users size={18} />
              All Users
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin/companies" className={linkClass}>
              <Building2 size={18} />
              Company Management
            </NavLink>
          )}
        </div>

        <div className="border-t border-white/10 p-5">
          <NavLink
            to="/profile"
            className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-white/10"
          >
            <UserAvatar user={avatarUser} size="h-11 w-11" />

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {user?.role?.replaceAll("_", " ")}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-safety-400">
                View profile
              </p>
            </div>
          </NavLink>

          <button
            onClick={() => {
              clearSession();
              navigate("/login");
            }}
            className="mt-4 flex w-full items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-red-300 transition hover:bg-white/10 hover:text-red-200"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-72">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 md:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              SAFI Operations
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Protecting people. Supporting safe operations.
            </p>
          </div>

          <NavLink
            to="/profile"
            className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-slate-50"
            title="View your profile"
          >
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-brand-950">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-slate-500">View profile</p>
            </div>

            <UserAvatar user={avatarUser} size="h-10 w-10" />
          </NavLink>
        </header>

        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
