import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/data/access";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Admin | GESTA",
  description: "Dashboard amministrativa GESTA",
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await getAdminUser();
  if (!admin) redirect("/login");

  return <AdminShell admin={admin}>{children}</AdminShell>;
}
