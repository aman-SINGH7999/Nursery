import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "@/redux/store/hooks";
import { Spinner } from "@/components/ui/spinner";

interface ProtectedAdminRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedAdminRoute({
  allowedRoles = ["admin", "master_admin"],
}: ProtectedAdminRouteProps) {
  const location = useLocation();
  const { user, isLogin, authChecked } = useAppSelector((state) => state.auth);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7F3]">
        <div className="flex flex-col items-center gap-3">
          <Spinner className="h-8 w-8 text-green-600" />
          <p className="text-sm text-gray-600">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isLogin || !user) {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (!allowedRoles.includes(user.role || "")) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
