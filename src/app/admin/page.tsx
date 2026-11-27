
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

async function AdminRedirect(): Promise<React.ReactNode> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session && !session.user.disabled) {
    redirect("/admin/dashboard");
  }

  redirect("/admin/login");
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-sm text-slate-500">
            Checking authentication...
          </p>
        </div>
      }
    >
      <AdminRedirect />
    </Suspense>
  );
}
