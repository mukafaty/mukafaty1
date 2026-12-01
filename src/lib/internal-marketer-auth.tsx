import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { grantSiteAccess } from "./temp-auth";

const EVENT = "mukafaty:internal-marketer-auth-change";
let majedAuthed = false;

/** Majed's isolated demo identity; it never creates an admin or Supabase session. */
export function verifyMajedCredentials(username: string, password: string) {
  return username === "majed" && password === "majed";
}

export function isMajedAuthenticated() {
  return majedAuthed;
}

export function signInMajed() {
  majedAuthed = true;
  if (typeof window !== "undefined") {
    grantSiteAccess();
    window.dispatchEvent(new Event(EVENT));
  }
}

export function signOutMajed() {
  majedAuthed = false;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
}

export function useMajedAuth() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const sync = () => setAuthed(isMajedAuthenticated());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);

  return { authed };
}

export function RequireMajedAuth({ children }: { children: ReactNode }) {
  const { authed } = useMajedAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authed === false) void navigate({ to: "/admin", replace: true });
  }, [authed, navigate]);

  if (authed !== true) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-brand" role="status" aria-label="جارٍ التحقق" />
      </div>
    );
  }

  return <>{children}</>;
}
