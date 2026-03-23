import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, type AuthUser, hasRole } from "@/lib/api";

interface AuthContextType {
  user: AuthUser | null;
  session: { token: string } | null;
  loading: boolean;
  accountStatus: string | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name?: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, email: string, password: string) => Promise<void>;
  updatePassword: (currentPassword: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  accountStatus: null,
  isAdmin: false,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  refreshUser: async () => null,
  requestPasswordReset: async () => {},
  resetPassword: async () => {},
  updatePassword: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [accountStatus, setAccountStatus] = useState<string | null>(null);

  const applyUser = (nextUser: AuthUser | null) => {
    setUser(nextUser);
    setAccountStatus(nextUser?.profile?.account_status ?? null);

    if (nextUser) {
      localStorage.removeItem("nexuz-demo");
    }
  };

  const refreshUser = async (): Promise<AuthUser | null> => {
    const token = api.auth.getToken();

    if (!token) {
      applyUser(null);
      return null;
    }

    try {
      const nextUser = await api.auth.me();
      applyUser(nextUser);
      return nextUser;
    } catch {
      api.auth.clearToken();
      applyUser(null);
      return null;
    }
  };

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, []);

  const signIn = async (email: string, password: string) => {
    const payload = await api.auth.login(email, password);
    applyUser(payload.user);
  };

  const signUp = async (email: string, password: string, name?: string) => {
    const payload = await api.auth.register(email, password, name);
    applyUser(payload.user);
  };

  const signOut = async () => {
    localStorage.removeItem("nexuz-demo");
    await api.auth.logout();
    applyUser(null);
  };

  const requestPasswordReset = async (email: string) => {
    await api.auth.forgotPassword(email);
  };

  const resetPassword = async (token: string, email: string, password: string) => {
    await api.auth.resetPassword(token, email, password);
  };

  const updatePassword = async (currentPassword: string, password: string) => {
    await api.auth.updatePassword(currentPassword, password);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session: api.auth.getToken() ? { token: api.auth.getToken() as string } : null,
        loading,
        accountStatus,
        isAdmin: hasRole(user, "admin"),
        signIn,
        signUp,
        signOut,
        refreshUser,
        requestPasswordReset,
        resetPassword,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
