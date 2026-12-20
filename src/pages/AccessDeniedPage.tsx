import { ShieldX, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AccessDeniedPage() {
  const { deniedEmail, logout, clearDenied } = useAuth();
  const navigate = useNavigate();

  const handleTryAnother = async () => {
    clearDenied();
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldX className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-xl">Access denied</CardTitle>
              <CardDescription>
                This Google account is not authorized to use DevPath.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {deniedEmail && (
              <div className="rounded-lg bg-muted/50 border px-3 py-2 text-sm text-center">
                <span className="text-muted-foreground">Signed in as </span>
                <span className="font-medium text-foreground break-all">{deniedEmail}</span>
              </div>
            )}
            <p className="text-sm text-muted-foreground text-center leading-relaxed">
              If you think this is a mistake, contact the owner. Otherwise, sign in with an
              authorized account.
            </p>
            <Button onClick={handleTryAnother} variant="outline" className="w-full gap-2">
              <LogOut className="h-4 w-4" />
              Sign out and try another account
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
