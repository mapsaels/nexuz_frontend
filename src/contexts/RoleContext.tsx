import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import type { UserRole } from "@/components/dashboard/DashboardLayout";
import { useAuth } from "@/contexts/AuthContext";
import { toUiRole } from "@/lib/api";

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
}

const RoleContext = createContext<RoleContextType>({
  role: "Director",
  setRole: () => {},
});

export const useRole = () => useContext(RoleContext);

export const RoleProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [role, setRoleState] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem("nexuz-role");
      if (saved && ["Director", "Transport Manager", "Accountant", "Workshop Staff"].includes(saved)) {
        return saved as UserRole;
      }
    } catch {}

    return "Director";
  });

  useEffect(() => {
    if (!user) return;
    const userRole = toUiRole(user);
    setRoleState(userRole);
    localStorage.setItem("nexuz-role", userRole);
  }, [user]);

  const setRole = useCallback((r: UserRole) => {
    setRoleState(r);
    localStorage.setItem("nexuz-role", r);
  }, []);

  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
};
