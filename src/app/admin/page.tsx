import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";

export default async function Admin() {
  await requireOwner();
  redirect("/admin/photos");
}
