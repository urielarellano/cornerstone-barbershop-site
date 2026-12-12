"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  canEdit,
  COLLECTIONS,
  CONTENT_FIELDS,
  fieldsFor,
  parseField,
  withFallbacks,
  type CollectionName,
} from "@/lib/admin-fields";
import { getStaff } from "@/lib/auth";
import { fetchBooksyRating } from "@/lib/booksy";
import { isConnected } from "@/lib/env";
import { cleanHours } from "@/lib/hours";
import { secretClient, sessionClient } from "@/lib/supabase/server";

export type Result = { ok: boolean; message: string };

/** Turns thrown errors into a message the form can show. */
async function attempt(work: () => Promise<string>): Promise<Result> {
  try {
    const message = await work();
    revalidatePath("/", "layout");
    return { ok: true, message };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Something went wrong." };
  }
}

async function staffOnly() {
  const staff = await getStaff();
  if (!staff) throw new Error("You've been signed out. Sign in again.");
  return staff;
}

async function ownerOnly() {
  const staff = await staffOnly();
  if (staff.role !== "owner") throw new Error("Only the owner can change this.");
  return staff;
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

/** Checks that the list exists and that whoever is signed in may edit it. */
async function editorOf(name: string) {
  const staff = await staffOnly();
  if (!Object.hasOwn(COLLECTIONS, name)) throw new Error("Unknown list.");
  const list = name as CollectionName;
  if (!canEdit(list, staff.role)) throw new Error("Only the owner can change this.");
  return { staff, fields: fieldsFor(list, staff.role) };
}

async function removeFile(path: unknown) {
  if (typeof path !== "string" || !path) return;
  const db = await sessionClient();
  // A leftover file is harmless, so a failure here shouldn't undo the save.
  const { error } = await db.storage.from("photos").remove([path]);
  if (error) console.error("Could not delete photo file", path, error.message);
}

// ------------------------------------------------------------ sign in and out

export async function signIn(_: Result | null, form: FormData): Promise<Result> {
  if (!isConnected) return { ok: false, message: "Supabase isn't connected yet." };
  const db = await sessionClient();
  const { data, error } = await db.auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "invalid_credentials"
          ? "That email and password don't match."
          : `Couldn't sign in: ${error.message}`,
    };
  }

  const { data: staff, error: lookup } = await db
    .from("staff")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!staff) {
    await db.auth.signOut({ scope: "local" });
    return {
      ok: false,
      message: lookup
        ? `Couldn't look up this login: ${lookup.message}`
        : "This login hasn't been given access to the shop.",
    };
  }
  redirect("/admin/photos");
}

export async function signOut() {
  const db = await sessionClient();
  await db.auth.signOut({ scope: "local" });
  redirect("/login");
}

function checkPassword(value: FormDataEntryValue | null) {
  const password = String(value ?? "");
  if (password.length < 10) throw new Error("Use a password with at least 10 characters.");
  return password;
}

export async function changePassword(_: Result | null, form: FormData) {
  return attempt(async () => {
    const { email } = await staffOnly();
    const password = checkPassword(form.get("password"));
    const db = await sessionClient();
    const { error: wrong } = await db.auth.signInWithPassword({
      email,
      password: String(form.get("current") ?? ""),
    });
    if (wrong) throw new Error("Your current password isn't right.");
    fail((await db.auth.updateUser({ password })).error);
    return "Password changed.";
  });
}

// ------------------------------------------------------------ lists

export async function saveItem(name: string, id: string | null, form: FormData) {
  return attempt(async () => {
    const { staff, fields } = await editorOf(name);
    const row: Record<string, unknown> = {};
    for (const f of fields) row[f.name] = parseField(f, form);
    if (staff.role === "barber") row.barber_id = staff.barber_id;

    const db = await sessionClient();
    if (id) {
      const photo = fields.find((f) => f.type === "photo")?.name;
      const before = photo
        ? (await db.from(name).select("*").eq("id", id).single()).data
        : null;
      fail((await db.from(name).update(row).eq("id", id).select("id").single()).error);
      if (photo && before?.[photo] !== row[photo]) await removeFile(before?.[photo]);
      return "Saved.";
    }

    // New photos go to the front of the wall, everything else to the end.
    const first = name === "photos";
    const { data: edge, error } = await db
      .from(name)
      .select("sort_order")
      .order("sort_order", { ascending: first })
      .limit(1)
      .maybeSingle();
    fail(error);
    row.sort_order = (edge?.sort_order ?? 0) + (first ? -1 : 1);
    fail((await db.from(name).insert(row)).error);
    return "Added.";
  });
}

export async function deleteItem(name: string, id: string) {
  return attempt(async () => {
    const { fields } = await editorOf(name);
    const photo = fields.find((f) => f.type === "photo")?.name;
    const db = await sessionClient();

    // A barber's login goes with their profile.
    if (name === "barbers") {
      const { data: login, error } = await db
        .from("staff")
        .select("user_id, role")
        .eq("barber_id", id)
        .maybeSingle();
      fail(error);
      if (login?.role === "owner") throw new Error("This profile belongs to the owner's login.");
      if (login) fail((await secretClient().auth.admin.deleteUser(login.user_id)).error);
    }

    const { data, error } = await db.from(name).delete().eq("id", id).select("*").single();
    fail(error);
    if (photo) await removeFile(data?.[photo]);
    return "Deleted.";
  });
}

export async function reorder(name: string, ids: string[]) {
  return attempt(async () => {
    await editorOf(name);
    const db = await sessionClient();
    fail((await db.rpc("reorder_items", { p_table: name, p_ids: ids })).error);
    return "Order saved.";
  });
}

// ------------------------------------------------------------ site text and rating

export async function saveContent(_: Result | null, form: FormData) {
  return attempt(async () => {
    await ownerOnly();
    const content: Record<string, unknown> = {};
    for (const f of CONTENT_FIELDS) content[f.name] = parseField(f, form) ?? "";
    const db = await sessionClient();
    const { data: before } = await db.from("site_content").select("content").eq("id", 1).single();
    fail((await db.from("site_content").update({ content }).eq("id", 1).select("id").single()).error);
    const oldPhoto = before?.content?.heroPhoto;
    if (oldPhoto !== content.heroPhoto) await removeFile(oldPhoto);
    return "Saved.";
  });
}

export async function syncRating() {
  return attempt(async () => {
    await ownerOnly();
    const db = await sessionClient();
    const { data, error } = await db.from("site_content").select("content").eq("id", 1).single();
    fail(error);
    const stats = await fetchBooksyRating(withFallbacks(data?.content).bookingUrl);
    const saved = await db
      .from("review_stats")
      .update({ ...stats, synced_at: new Date().toISOString() })
      .eq("id", 1)
      .select("id")
      .single();
    fail(saved.error);
    return `Updated: ${stats.rating.toFixed(1)} stars, ${stats.review_count} reviews.`;
  });
}

// ------------------------------------------------------------ hours

export async function saveHours(barberId: string, hours: unknown) {
  return attempt(async () => {
    const staff = await staffOnly();
    if (staff.role !== "owner" && staff.barber_id !== barberId) {
      throw new Error("You can only change your own hours.");
    }
    const clean = cleanHours(hours);
    const count = (h: unknown) =>
      Object.values((h ?? {}) as Record<string, unknown[]>).flat().length;
    if (count(clean) !== count(hours)) {
      throw new Error("Check the times: each one has to end after it starts, without overlaps.");
    }
    const db = await sessionClient();
    fail((await db.from("barber_hours").upsert({ barber_id: barberId, hours: clean })).error);
    return "Hours saved.";
  });
}

// ------------------------------------------------------------ barber logins

export async function saveLogin(_: Result | null, form: FormData) {
  return attempt(async () => {
    await ownerOnly();
    const barber_id = String(form.get("barber_id") ?? "");
    const password = checkPassword(form.get("password"));
    const admin = secretClient();

    const { data: existing, error } = await admin
      .from("staff")
      .select("user_id, role")
      .eq("barber_id", barber_id)
      .maybeSingle();
    fail(error);
    if (existing) {
      if (existing.role !== "barber") throw new Error("Change the owner's password under Account.");
      fail((await admin.auth.admin.updateUserById(existing.user_id, { password })).error);
      return "New password set.";
    }

    const email = String(form.get("email") ?? "").trim().toLowerCase();
    const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    fail(created.error);
    const user_id = created.data.user!.id;
    const { error: link } = await admin
      .from("staff")
      .insert({ user_id, email, role: "barber", barber_id });
    if (link) {
      await admin.auth.admin.deleteUser(user_id);
      throw new Error(link.message);
    }
    return "Login created. Share the email and password with them.";
  });
}

export async function removeLogin(barberId: string) {
  return attempt(async () => {
    await ownerOnly();
    const admin = secretClient();
    const { data, error } = await admin
      .from("staff")
      .select("user_id")
      .eq("barber_id", barberId)
      .eq("role", "barber")
      .single();
    fail(error);
    fail((await admin.auth.admin.deleteUser(data!.user_id)).error);
    return "Login removed.";
  });
}
