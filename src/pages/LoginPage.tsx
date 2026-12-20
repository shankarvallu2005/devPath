import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LogIn } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function LoginPage() {
  const { signInWithGoogle } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/";

  const handleSignIn = async () => {
    setError(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      // If the account was allowed, auth state will update and the public-only
      // route will redirect; navigate as a safe fallback.
      navigate(from, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Sign-in failed. Please try again.";
      // Ignore the common "popup closed" noise.
      if (!/popup-closed-by-user/i.test(message)) {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm mb-4">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">DevPath</h1>
          <p className="text-sm text-muted-foreground mt-1">Learn. Build. Ship.</p>
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>
              Sign in with your Google account to access your learning dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleSignIn}
              disabled={busy}
              className="w-full h-11 gap-2"
              size="lg"
            >
              <LogIn className="h-4 w-4" />
              {busy ? "Signing in…" : "Continue with Google"}
            </Button>

            {error && (
              <p className="text-sm text-destructive text-center" role="alert">
                {error}
              </p>
            )}

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Access is restricted to authorized accounts only.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
