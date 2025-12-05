import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("ss_user")) || null);
  const [token, setToken] = useState(() => localStorage.getItem("ss_token") || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("ss_user", JSON.stringify(data.user));
      localStorage.setItem("ss_token", data.token);
      api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "Login failed" };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", payload);
      setUser(data.user);
      setToken(data.token);
      localStorage.setItem("ss_user", JSON.stringify(data.user));
      localStorage.setItem("ss_token", data.token);
      api.defaults.headers.common.Authorization = `Bearer ${data.token}`;
      return { success: true };
    } catch (error) {
      return { success: false, message: error.response?.data?.message || "Register failed" };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("ss_user");
    localStorage.removeItem("ss_token");
    delete api.defaults.headers.common.Authorization;
  };

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const { data } = await api.get("/users/me");
      setUser(data);
      localStorage.setItem("ss_user", JSON.stringify(data));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

