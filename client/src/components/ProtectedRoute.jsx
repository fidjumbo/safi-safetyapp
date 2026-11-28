import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function ProtectedRoute({ roles }) {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role))
    return <Navigate to="/unauthorized" replace />;
  return <Outlet />;
}
