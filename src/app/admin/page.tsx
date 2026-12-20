import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Uphariq Admin Platform",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.accountType !== "STAFF") {
    redirect("/login");
  }

  return (
    <AdminDashboardClient
      user={{
        id: user.id,
        email: user.email,
        name: user.name,
        roleName: user.roleName,
        mfaEnabled: user.mfaEnabled,
      }}
    />
  );
}
