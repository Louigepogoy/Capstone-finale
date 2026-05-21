"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, User } from "./api";

type Ctx = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: "customer" | "owner";
    licenseNumber: string;
    licenseFrontUrl: string;
    licenseBackUrl: string;
    selfieUrl: string;
  }) => Promise<User>;
  logout: () => void;
};

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const stored = localStorage.getItem("token");

    if (!stored) {
      void Promise.resolve().then(() => {
        if (!cancelled) setLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }

    void api
      .me(stored)
      .then((u) => {
        if (!cancelled) {
          setToken(stored);
          setUser(u);
        }
      })
      .catch(() => localStorage.removeItem("token"))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const save = (t: string, u: User) => {
    localStorage.setItem("token", t);
    setToken(t);
    setUser(u);
  };

  const login = async (email: string, password: string) => {
    const { token: t, user: u } = await api.login({ email, password });
    save(t, u);
    return u;
  };

  const register = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: "customer" | "owner";
    licenseNumber: string;
    licenseFrontUrl: string;
    licenseBackUrl: string;
    selfieUrl: string;
  }) => {
    const { token: t, user: u } = await api.register(data);
    save(t, u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("useAuth outside provider");
  return c;
}
