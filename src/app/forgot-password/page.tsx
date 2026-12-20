"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#e5ddd3] p-8 max-w-md w-full space-y-5">
          <h1 className="font-editorial text-3xl font-semibold text-[#23211f]">Reset Your Password</h1>
          {submitted ? (
            <div className="space-y-4">
              <p className="text-xs text-[#2c5e3b] bg-[#eef6f0] p-4 rounded-xl leading-relaxed">
                If an Uphariq account exists for <strong>{email}</strong>, password recovery instructions will be sent once transactional email (SMTP/Resend) is connected in Admin → Integration Manager.
              </p>
              <Link href="/login" className="block text-center text-xs font-semibold underline">
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="space-y-4"
            >
              <p className="text-xs text-[#5b534b]">
                Enter the email address associated with your Uphariq account.
              </p>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full text-sm px-4 py-3 border border-[#dcd2c6] rounded-xl"
              />
              <button type="submit" className="w-full py-3 rounded-xl bg-[#23211f] text-white text-sm font-semibold">
                Request Recovery Link
              </button>
              <Link href="/login" className="block text-center text-xs text-[#797068] underline">
                Back to Sign In
              </Link>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
