import { redirect } from "next/navigation";

export default function ProductTemplatesAdminRoute() {
  redirect("/admin?tab=templates");
}
