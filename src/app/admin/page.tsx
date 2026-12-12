import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth";

export default async function Admin() {
  await requireStaff();
  redirect("/admin/photos");
}
