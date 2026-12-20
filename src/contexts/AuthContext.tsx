/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { isAllowedEmail } from "@/config/allowedUsers";

export type AuthContextValue = {
  user: User | null;
  loading: boolean;
  /** Set when a signed-in Google account is not on the allowlist. */
  deniedEmail: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  clearDenied: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [deniedEmail, setDeniedEmail] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (isAllowedEmail(firebaseUser.email)) {
          setDeniedEmail(null);
          setUser(firebaseUser);
        } else {
          // Not allowed: sign out immediately and surface the denied screen.
          const email = firebaseUser.email;
          setUser(null);
          setDeniedEmail(email);
          try {
            await signOut(auth);
          } catch {
            // ignore sign-out errors; user is already cleared locally
          }
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    setDeniedEmail(null);
    const result = await signInWithPopup(auth, googleProvider);
    const email = result.user.email;
    if (!isAllowedEmail(email)) {
      setUser(null);
      setDeniedEmail(email ?? "unknown");
      await signOut(auth);
      return;
    }
    // onAuthStateChanged will set the user; set eagerly for snappy UI.
    setUser(result.user);
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setDeniedEmail(null);
  };

  const clearDenied = () => setDeniedEmail(null);

  const value = useMemo(
    () => ({ user, loading, deniedEmail, signInWithGoogle, logout, clearDenied }),
    [user, loading, deniedEmail]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
