"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, Send } from "lucide-react";
import { Navbar } from "@/components/storefront/Navbar";
import { Footer } from "@/components/storefront/Footer";
import { useStore } from "@/components/storefront/StoreProvider";

export default function ContactPage() {
  const { showToast } = useStore();
  const [sent, setSent] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 border-b border-[#e5ddd3] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8c6239]">Get In Touch</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#23211f] mt-1">
            Contact Uphariq
          </h1>
          <p className="text-sm text-[#5b534b] mt-2">
            Questions about custom photo frames, bulk corporate/wedding gifting, or an existing order? Reach our Jodhpur studio directly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 bg-white rounded-3xl border border-[#e5ddd3] p-6 space-y-5 text-sm text-[#443e38]">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#23211f]">Studio & Dispatch Address</p>
                <p>Uphariq Enterprises, Jodhpur, Rajasthan 342005, India</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#23211f]">Phone / WhatsApp Support</p>
                <p>+91 9166279396</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#23211f]">Email</p>
                <p>Uphariq@gmail.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#8c6239] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#23211f]">Support Hours</p>
                <p>Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              showToast("Message sent to Uphariq support!");
            }}
            className="md:col-span-7 bg-white rounded-3xl border border-[#e5ddd3] p-6 sm:p-8 space-y-4"
          >
            <h2 className="font-heading text-lg font-semibold text-[#23211f]">Send Us a Message</h2>
            {sent ? (
              <p className="text-sm text-[#2c5e3b] bg-[#eef6f0] p-4 rounded-xl">
                Thank you for writing to Uphariq. Our team in Jodhpur will respond within 1 business day.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="Your Name *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
                  <input required type="email" placeholder="Email Address *" className="text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
                </div>
                <input placeholder="Order Number or Inquiry Subject" className="w-full text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
                <textarea required rows={4} placeholder="Tell us about your customisation or order question..." className="w-full text-sm px-3.5 py-2.5 border border-[#dcd2c6] rounded-xl" />
                <button type="submit" className="inline-flex items-center gap-2 bg-[#23211f] text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-[#3b3530]">
                  <Send className="w-4 h-4" /> Send Inquiry
                </button>
              </>
            )}
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
