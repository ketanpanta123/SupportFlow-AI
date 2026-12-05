
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getMyMembership } from "../api/organizations";

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const orgId = localStorage.getItem("supportflow_org_id");
  const [role, setRole] = useState<string | null>(null);
  const [roleLoading, setRoleLoading] = useState(!!allowedRoles);

  useEffect(() => {
    if (!allowedRoles || !user) {
      setRoleLoading(false);
      setRole(null);
      return;
    }

    

    if (!orgId) {
      setRole(null);
      setRoleLoading(false);
      return;
    }

    let active = true;

    setRoleLoading(true);
    setRole(null);

    getMyMembership(orgId)
      .then((membership) => {
        if (active) setRole(membership.role);
      })
      .catch(() => {
        if (active) setRole(null);
      })
      .finally(() => {
        if (active) setRoleLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, allowedRoles,orgId]);

  if (loading || (allowedRoles && roleLoading)) {
    return (
      <div className="min-h-screen bg-[#0b0e12] flex items-center justify-center">
        <div className="h-9 w-9 rounded-full border-2 border-[#c5f467] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && (!role || !allowedRoles.includes(role))) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
