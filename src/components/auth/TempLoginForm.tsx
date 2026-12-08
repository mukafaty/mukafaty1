import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Lock, User } from "lucide-react";
const logoAsset = { url: "/images/mukafaty-logo.png" } as const;
import { signIn, signOut, verifyAdminCredentials, verifyCredentials } from "@/lib/temp-auth";
import { signInMajed, signOutMajed, verifyMajedCredentials } from "@/lib/internal-marketer-auth";
import { verifyAdminAccount } from "@/lib/admin-auth.functions";

/** The existing temporary login screen, shared by /protect and the /admin entry (where the 666 code is not accepted). */
export function TempLoginForm({ adminEntry = false }: { adminEntry?: boolean }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function isAdminAccount() {
    if (username.trim() !== "admin") return false;
    try {
      return (await verifyAdminAccount({ data: { username, password } })).ok;
    } catch {
      return false;
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (verifyMajedCredentials(username, password)) {
      // Switching to Majed must never leave an admin account session active.
      signOut();
      signInMajed();
      void navigate({ to: "/internal-marketer/clients", replace: true });
    } else if ((!adminEntry && verifyAdminCredentials(username, password)) || (await isAdminAccount())) {
      signOutMajed();
      signIn();
      void navigate({ to: "/admin", replace: true });
    } else if (verifyCredentials(username, password)) {
      signOutMajed();
      signIn();
      void navigate({ to: "/dashboard", replace: true });
    } else {
      setError(true);
    }
  }

  return (
    <div dir="rtl" lang="ar" className="flex min-h-screen items-center justify-center bg-brand-soft/50 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-border bg-background p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          <img src={logoAsset.url} alt="شعار منصة مكافآتي" width={190} height={60} className="h-11 w-auto" />
          <h1 className="mt-6 text-2xl font-bold text-navy">تسجيل الدخول</h1>
        </div>

        <form onSubmit={(e) => void onSubmit(e)} className="mt-7 space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-bold text-navy">اسم المستخدم</label>
            <div className="relative">
              <User size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setError(false); }}
                className="h-12 w-full rounded-xl border border-border bg-background pr-10 pl-3 text-sm text-navy outline-none transition-colors focus:border-brand"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-navy">كلمة المرور</label>
            <div className="relative">
              <Lock size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(false); }}
                className="h-12 w-full rounded-xl border border-border bg-background pr-10 pl-11 text-sm text-navy outline-none transition-colors focus:border-brand"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                aria-pressed={showPassword}
                className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-navy"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p role="alert" className="text-sm font-semibold text-destructive">اسم المستخدم أو كلمة المرور غير صحيحة.</p>}

          <button type="submit" className="h-12 w-full rounded-xl bg-brand text-sm font-bold text-primary-foreground transition-colors hover:bg-brand/90">
            تسجيل الدخول
          </button>
        </form>
      </div>
    </div>
  );
}
