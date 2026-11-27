"use client"
import Image from "next/image";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import nexlogo from "@/assets/nex logo.png";
type AuthFormProps = {
  mode: "login" | "signup";
  registrationClosed?: boolean;
};

export default function AuthForm({
  mode,
  registrationClosed = false,
}: AuthFormProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") ?? "");

    const name = String(formData.get("name") ?? "").trim();

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!isLogin) {
      const confirmPassword = String(formData.get("confirmPassword") ?? "");

      if (!name) {
        setError("Please enter your full name.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }
    }

    setLoading(true);

    try {
      const result = isLogin
        ? await authClient.signIn.email({
            email,
            password,
            rememberMe: true,
          })
        : await authClient.signUp.email({
            name,
            email,
            password,
          });

      if (result.error) {
        setError(
          result.error.message || "Authentication failed. Please try again.",
        );
        return;
      }

      router.replace("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-900 text-gray-900 flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-6xl bg-white shadow-xl rounded-2xl overflow-hidden flex min-h-[680px]">
        {/* FORM SECTION */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center p-7 sm:p-12 lg:p-14">
          <Link href="/" className="inline-flex items-center gap-3 mb-10">
            <div className=" rounded-xl flex items-center justify-center font-bold text-xl">
              <Image
              src={nexlogo}
              alt="NEXLITE Wires & Cables"
              priority
              className="h-auto w-24 sm:w-28 md:w-32 lg:w-30 xl:w-32 object-contain"
            />
            </div>

            <div>
              <h1 className="font-bold text-xl tracking-wider">NEXLITE</h1>
              <p className="text-xs text-gray-500 tracking-widest">
                WAREHOUSE MANAGEMENT
              </p>
            </div>
          </Link>

          <div className="max-w-md w-full mx-auto">
            <div className="mb-8">
              <p className="text-sm font-semibold text-green-700 mb-3">
                SECURE WAREHOUSE PORTAL
              </p>

              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                {isLogin ? "Welcome back." : "Create your account."}
              </h2>

              <p className="text-gray-500 mt-3">
                {isLogin
                  ? "Sign in to manage your warehouse operations."
                  : "Set up your initial warehouse owner account."}
              </p>
            </div>

            {registrationClosed && !isLogin ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                <h3 className="font-semibold text-amber-900">
                  Registration is closed
                </h3>
                <p className="text-sm text-amber-800 mt-2">
                  The initial owner account has already been created. Contact
                  the warehouse owner to request an account.
                </p>
                <Link
                  href="/admin/login"
                  className="inline-block mt-4 text-sm font-semibold text-green-700 hover:underline"
                >
                  Go to login
                </Link>
              </div>
            ) : (
              <>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {!isLogin && (
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Full Name
                      </label>
                      <input
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        required
                        className="w-full px-5 py-4 rounded-xl bg-gray-100 border border-gray-200 outline-none focus:bg-white focus:border-green-500 transition"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Email Address
                    </label>
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email"
                      required
                      className="w-full px-5 py-4 rounded-xl bg-gray-100 border border-gray-200 outline-none focus:bg-white focus:border-green-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          isLogin ? "current-password" : "new-password"
                        }
                        placeholder="Enter your password"
                        minLength={8}
                        required
                        className="w-full px-5 py-4 pr-20 rounded-xl bg-gray-100 border border-gray-200 outline-none focus:bg-white focus:border-green-500 transition"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {!isLogin && (
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Confirm Password
                      </label>
                      <input
                        name="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Confirm your password"
                        minLength={8}
                        required
                        className="w-full px-5 py-4 rounded-xl bg-gray-100 border border-gray-200 outline-none focus:bg-white focus:border-green-500 transition"
                      />
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-green-500 hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-4 rounded-xl shadow-sm transition flex items-center justify-center gap-2"
                  >
                    {loading
                      ? "Please wait..."
                      : isLogin
                        ? "Sign In"
                        : "Create Owner Account"}
                  </button>
                </form>

                <p className="text-sm text-center text-gray-500 mt-7">
                  {isLogin
                    ? "Don't have an account?"
                    : "Already have an account?"}{" "}
                  <Link
                    href={isLogin ? "/admin/signup" : "/admin/login"}
                    className="font-semibold text-green-700 hover:underline"
                  >
                    {isLogin ? "Create account" : "Sign in"}
                  </Link>
                </p>
              </>
            )}
          </div>

          <p className="text-xs text-gray-400 text-center mt-10">
             Nexlite Warehouse. Secure access only.
          </p>
        </div>

        {/* GREEN VISUAL SECTION */}
        <div className="hidden lg:flex lg:w-1/2 bg-green-100 relative overflow-hidden items-center justify-center p-12">
          <div className="absolute w-[500px] h-[500px] rounded-full border border-green-300/60" />
          <div className="absolute w-[370px] h-[370px] rounded-full border border-green-300/60" />
          <div className="absolute w-[240px] h-[240px] rounded-full border border-green-300/60" />

          <div className="relative z-10 max-w-md">
            <div className="w-20 h-20 rounded-3xl bg-green-600 text-white flex items-center justify-center shadow-xl mb-10">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                className="w-11 h-11"
              >
                <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
              </svg>
            </div>

            <h2 className="text-4xl font-bold text-green-950 leading-tight">
              Manage your warehouse with confidence.
            </h2>

            <p className="mt-6 text-green-800 leading-7">
              Manage products, monitor stock levels, track inventory movements
              and keep your warehouse operations organised in one secure place.
            </p>

            <div className="mt-10 space-y-4 text-sm text-green-900">
              <p>✓ Centralised product management</p>
              <p>✓ Accurate inventory tracking</p>
              <p>✓ Secure owner and staff access</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
