import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getSessionState } from "@/lib/auth/admin";
import { getSiteSettings } from "@/lib/data/settings";

async function AdminUser() {
  const state = await getSessionState();
  if (state.kind !== "admin") return null;
  return (
    <p className="truncate px-1 text-xs text-muted-foreground" title={state.user.email}>
      {state.user.email}
    </p>
  );
}

/**
 * The shell renders immediately; each page checks admin rights itself
 * (requireAdmin) before reading any data, so nothing leaks while it streams.
 */
export default async function CmsLayout({ children }: LayoutProps<"/[locale]/admin">) {
  const settings = await getSiteSettings();
  return (
    <AdminShell
      siteName={settings.general.siteName}
      userSlot={
        <Suspense fallback={null}>
          <AdminUser />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
  );
}
