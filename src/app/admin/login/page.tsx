
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AuthForm from "@/components/admin/auth-layout";

async function LoginContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session && !session.user.disabled) {
    redirect("/admin/dashboard");
  }

  return <AuthForm mode="login" />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-100 flex items-center justify-center">
          <p className="text-gray-500">Loading secure login...</p>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
