import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isConnected } from "./env";
import { sessionClient } from "./supabase/server";
import type { Staff } from "./types";

export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!isConnected) return null;
  const supabase = await sessionClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims) return null;
  const { data, error } = await supabase
    .from("staff")
    .select("user_id, email, role, barber_id")
    .eq("user_id", auth.claims.sub)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as Staff | null;
});

export async function requireStaff() {
  const staff = await getStaff();
  if (!staff) redirect("/login");
  return staff;
}

export async function requireOwner() {
  const staff = await requireStaff();
  if (staff.role !== "owner") redirect("/admin/photos");
  return staff;
}
