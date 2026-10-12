import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { apiRequest } from "../api"

type User = {
  id: number;
  username: string;
  is_superuser: boolean;
  is_regie: boolean;
} | null;

type AuthContextT = { user: User; loading: boolean; reload: () => Promise<void> };

const AuthContext = createContext<AuthContextT | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  async function reload() {
    try {
      const data = await apiRequest("/users/me/");
      setUser(Array.isArray(data) ? data[0] : data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, reload }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthUser() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthUser must be used inside AuthProvider");
  return ctx;
}