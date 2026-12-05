
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import api from "../api/axios";

interface User {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    const token = localStorage.getItem("supportflow_token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get<User>("/auth/me");
      setUser(response.data);
      localStorage.setItem("supportflow_user", JSON.stringify(response.data));
    } catch {
      localStorage.removeItem("supportflow_token");
      localStorage.removeItem("supportflow_user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    localStorage.setItem("supportflow_token", response.data.access_token);
    const userResponse = await api.get<User>("/auth/me");

    setUser(userResponse.data);
    localStorage.setItem("supportflow_user", JSON.stringify(userResponse.data));
  };

  const register = async (name: string, email: string, password: string) => {
    await api.post("/auth/register", {
      name,
      email,
      password,
    });

    await login(email, password);
  };

  const logout = () => {
    localStorage.removeItem("supportflow_token");
    localStorage.removeItem("supportflow_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
