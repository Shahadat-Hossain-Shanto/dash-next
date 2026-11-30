"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  authApi,
  AuthApiError,
  clearAuthToken,
  hasAuthToken,
  type AuthUser,
} from "@/lib/auth-api";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  sessionError: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadProfile() {
  if (!hasAuthToken()) return null;
  return authApi.me();
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const restoreSession = useCallback(async () => {
    setIsLoading(true);
    setSessionError(null);
    try {
      const profile = await loadProfile();
      setUser(profile);
    } catch (error) {
      setUser(null);
      if (error instanceof AuthApiError && error.status === 401) {
        clearAuthToken();
      } else {
        setSessionError(
          error instanceof Error
            ? error.message
            : "Unable to verify your session.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void loadProfile()
      .then((profile) => {
        if (!active) return;
        setUser(profile);
        setSessionError(null);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setUser(null);
        if (error instanceof AuthApiError && error.status === 401) {
          clearAuthToken();
        } else {
          setSessionError(
            error instanceof Error
              ? error.message
              : "Unable to verify your session.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setSessionError(null);
    try {
      await authApi.login(email, password);
      const profile = await authApi.me();
      setUser(profile);
    } catch (error) {
      clearAuthToken();
      setUser(null);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setSessionError(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isLoading, sessionError, login, logout, restoreSession }),
    [user, isLoading, sessionError, login, logout, restoreSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
