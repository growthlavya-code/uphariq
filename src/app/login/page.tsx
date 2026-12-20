"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, totpCode: totpCode || undefined }),
      });
      const data = await res.json();
      if (data.mfaRequired) {
        setMfaRequired(true);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }
      if (data.user.accountType === "STAFF") {
        router.push("/admin");
      } else {
        router.push("/account");
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#e5ddd3] p-8 max-w-md w-full space-y-6 shadow-sm">
          <div className="text-center space-y-1">
            <Lock className="w-7 h-7 text-[#8c6239] mx-auto mb-2" />
            <h1 className="font-editorial text-3xl font-semibold text-[#23211f]">Sign In to Uphariq</h1>
            <p className="text-xs text-[#797068]">Access your orders, saved addresses, or admin dashboard</p>
          </div>

          {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            {mfaRequired && (
              <input
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="6-digit Authenticator MFA Code"
                className="w-full text-sm px-4 py-3 border border-[#23211f] rounded-xl"
              />
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530]"
            >
              {loading ? "Signing in..." : mfaRequired ? "Verify MFA & Sign In" : "Sign In"}
            </button>
          </form>

          <div className="bg-[#faf8f5] border border-[#e5ddd3] rounded-xl p-3.5 text-[11px] text-[#5b534b] space-y-1">
            <p className="font-semibold text-[#23211f]">Development Test Accounts:</p>
            <p>Admin: <code className="font-mono">admin@uphariq.com</code> / <code className="font-mono">UphariqAdmin@2026</code></p>
            <p>Customer: <code className="font-mono">priya.shah@example.com</code> / <code className="font-mono">UphariqUser@2026</code></p>
          </div>

          <p className="text-center text-xs text-[#797068] space-x-3">
            <Link href="/forgot-password" className="underline hover:text-[#23211f]">
              Forgot Password?
            </Link>
            <span>·</span>
            <span>
              New to Uphariq?{" "}
              <Link href="/register" className="font-semibold text-[#23211f] underline">
                Create an Account
              </Link>
            </span>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
