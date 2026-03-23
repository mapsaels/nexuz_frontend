import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCompany } from "@/contexts/CompanyContext";
import { Loader2 } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowDemo?: boolean;
}

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading, accountStatus, isAdmin } = useAuth();
  const { config } = useCompany();

  const isDemoSession =
    !user && !loading && config.isOnboarded && localStorage.getItem("nexuz-demo") === "true";

  if (loading) {
    return (
      <div className="dark min-h-screen flex items-center justify-center" style={{ background: "hsl(222 47% 6%)" }}>
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (user) {
    if (accountStatus === "pending") {
      return <Navigate to="/pending" replace />;
    }

    return <>{children}</>;
  }

  if (isDemoSession) {
    return <>{children}</>;
  }

  return <Navigate to="/auth" replace />;
};

export default ProtectedRoute;
