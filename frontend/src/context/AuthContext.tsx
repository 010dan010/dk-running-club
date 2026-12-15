import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, type DevUser, isLocalhost, setDevUser } from '../api/client';
import type { AuthPrincipal, RunnerProfile } from '../types';

interface AuthContextValue {
  loading: boolean;
  authenticated: boolean;
  principal: AuthPrincipal | null;
  profile: RunnerProfile | null;
  isApproved: boolean;
  isAdmin: boolean;
  refreshAuth: () => Promise<void>;
  signInWithMicrosoft: (redirectPath?: string) => void;
  signOut: () => void;
  switchDevUser: (user: DevUser | null) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [principal, setPrincipal] = useState<AuthPrincipal | null>(null);
  const [profile, setProfile] = useState<RunnerProfile | null>(null);

  const refreshAuth = useCallback(async () => {
    try {
      const me = await api.getMe();
      setAuthenticated(me.authenticated);
      setPrincipal(me.principal);
      setProfile(me.profile);
    } catch {
      setAuthenticated(false);
      setPrincipal(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const signInWithMicrosoft = useCallback((redirectPath = '/dashboard') => {
    if (isLocalhost()) {
      // In local dev without SWA CLI, sign in as the sample approved runner unless already using DevAuthBar
      setDevUser({ email: 'alex.runner@outlook.com', name: 'Alex Patel' });
      void refreshAuth();
      return;
    }
    const redirect = encodeURIComponent(redirectPath);
    window.location.href = `/.auth/login/aad?post_login_redirect_uri=${redirect}`;
  }, [refreshAuth]);

  const signOut = useCallback(() => {
    if (isLocalhost()) {
      setDevUser(null);
      void refreshAuth();
      return;
    }
    window.location.href = '/.auth/logout?post_logout_redirect_uri=/';
  }, [refreshAuth]);

  const switchDevUser = useCallback(
    async (user: DevUser | null) => {
      setDevUser(user);
      setLoading(true);
      await refreshAuth();
    },
    [refreshAuth]
  );

  const isApproved = authenticated && profile?.status === 'approved';
  const isAdmin = isApproved && profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        loading,
        authenticated,
        principal,
        profile,
        isApproved,
        isAdmin,
        refreshAuth,
        signInWithMicrosoft,
        signOut,
        switchDevUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
