
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AuthForm from "@/components/admin/auth-layout";

async function SignupContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session && !session.user.disabled) {
    redirect("/admin/dashboard");
  }

  const userCount = await prisma.user.count();

  return (
    <AuthForm
      mode="signup"
      registrationClosed={userCount > 0}
    />
  );
}

export default function AdminSignupPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-gray-100 flex items-center justify-center">
          <p className="text-gray-500">Loading registration...</p>
        </main>
      }
    >
      <SignupContent />
    </Suspense>
  );
}
