import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { TempLoginForm } from "@/components/auth/TempLoginForm";
import { RequireAuth, useTempAuth } from "@/lib/temp-auth";

export const Route = createFileRoute("/admin")({
  component: AdminEntry,
});

function AdminEntry() {
  const { authed } = useTempAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isAdminEntry = pathname === "/admin" || pathname === "/admin/";

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-brand" role="status" aria-label="جارٍ التحقق" />
      </div>
    );
  }

  if (authed === false && isAdminEntry) return <TempLoginForm adminEntry />;

  return (
    <RequireAuth>
      <AdminLayout>
        <Outlet />
      </AdminLayout>
    </RequireAuth>
  );
}
