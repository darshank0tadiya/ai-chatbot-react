import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);
const API_BASE = process.env.REACT_APP_API_URL || "";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("BOTFLOW_USER");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("BOTFLOW_TOKEN"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token || user) return;
    async function fetchProfile() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/auth/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Unauthorized");
        const data = await res.json();
        setUser(data.user);
        localStorage.setItem("BOTFLOW_USER", JSON.stringify(data.user));
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [token, user]);

  function saveToken(tokenValue) {
    localStorage.setItem("BOTFLOW_TOKEN", tokenValue);
    setToken(tokenValue);
  }

  function saveUser(userValue) {
    localStorage.setItem("BOTFLOW_USER", JSON.stringify(userValue));
    setUser(userValue);
  }

  function logout() {
    localStorage.removeItem("BOTFLOW_TOKEN");
    localStorage.removeItem("BOTFLOW_USER");
    setToken(null);
    setUser(null);
  }

  async function login({ email, password }) {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(body.error || "Login failed");
    }
    const data = await res.json();
    saveToken(data.token);
    saveUser(data.user);
    return data.user;
  }

  async function register({ name, email, password }) {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      const body = await res.json();
      throw new Error(body.error || "Registration failed");
    }
    const data = await res.json();
    saveToken(data.token);
    saveUser(data.user);
    return data.user;
  }

  const value = useMemo(
    () => ({ user, token, loading, login, logout, register }),
    [user, token, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
