
import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import AdminShell from "@/components/admin/layout/admin-shell";

async function ProtectedAdminContent({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/admin/login");
  }

  if (session.user.disabled) {
    redirect("/admin/login?error=account-disabled");
  }

  const allowedRoles = ["OWNER", "ADMIN", "STAFF"];
  const userRole = session.user.role;

  if (!userRole || !allowedRoles.includes(userRole)) {
    redirect("/admin/login");
  }

  return (
    <AdminShell
      userName={session.user.name || "Administrator"}
      userRole={userRole}
    >
      {children}
    </AdminShell>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f0f1f7] flex items-center justify-center">
          <p className="text-sm text-slate-500">
            Verifying warehouse access...
          </p>
        </div>
      }
    >
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  );
}
