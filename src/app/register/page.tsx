"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", acceptsMarketing: true });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      router.push("/account");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <div className="bg-white rounded-3xl border border-[#e5ddd3] p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-editorial text-3xl font-semibold text-[#23211f]">Create Your Account</h1>
            <p className="text-xs text-[#797068]">Save addresses, track orders, and manage gifting wishlists</p>
          </div>

          {error && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{error}</p>}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full Name *"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email Address *"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone (+91)"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Password (8+ characters) *"
              className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
            />
            <label className="flex items-center gap-2 text-xs text-[#5b534b]">
              <input
                type="checkbox"
                checked={form.acceptsMarketing}
                onChange={(e) => setForm({ ...form, acceptsMarketing: e.target.checked })}
              />
              I agree to receive occasional festive gift offers from Uphariq (opt out anytime)
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#23211f] text-white text-sm font-semibold hover:bg-[#3b3530]"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-xs text-[#797068]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#23211f] underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
