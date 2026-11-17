// components/global/ProtectedRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuthUser } from "../../api/context/AuthContext";

type Role = "superuser" | "regie" | "player";

export default function ProtectedRoute({ allow }: { allow: Role[] }) {
  const { user, loading } = useAuthUser();

  if (loading)
    return (
      <div className="page-content">
        <p>Chargement...</p>
      </div>
    );
  if (!user) return <Navigate to="/login" replace />;

  const roles: Role[] = [];
  if (user.is_superuser) roles.push("superuser");
  if (user.is_regie) roles.push("regie");
  if (!user.is_superuser && !user.is_regie) roles.push("player");

  if (!allow.some((r) => roles.includes(r))) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
