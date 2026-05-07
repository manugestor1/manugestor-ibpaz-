/**
 * REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
 * Auth context for Manugestor IBPAZ.
 * Stores session_token in AsyncStorage (mobile-friendly Bearer token flow).
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL as string;
const TOKEN_KEY = "manugestor.session_token";

export type AuthUser = {
  user_id: string;
  email: string;
  name: string;
  picture?: string | null;
  session_token: string;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  signInWithSessionId: (sessionId: string) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async (token: string): Promise<AuthUser | null> => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const data = (await res.json()) as AuthUser;
      return data;
    } catch {
      return null;
    }
  }, []);

  const refresh = useCallback(async () => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    const me = await fetchMe(token);
    if (me) setUser(me);
    else {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setUser(null);
    }
    setLoading(false);
  }, [fetchMe]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const signInWithSessionId = useCallback(async (sessionId: string): Promise<AuthUser> => {
    const res = await fetch(`${BACKEND_URL}/api/auth/google/session`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    });
    if (!res.ok) {
      throw new Error(`Auth failed: ${res.status}`);
    }
    const data = (await res.json()) as AuthUser;
    await AsyncStorage.setItem(TOKEN_KEY, data.session_token);
    setUser(data);
    return data;
  }, []);

  const signOut = useCallback(async () => {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      try {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {}
    }
    await AsyncStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signInWithSessionId, signOut, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};

export const getStoredToken = async (): Promise<string | null> => AsyncStorage.getItem(TOKEN_KEY);
