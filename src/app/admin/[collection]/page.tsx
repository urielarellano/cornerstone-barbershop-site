import { notFound, redirect } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { CollectionEditor, type Row } from "@/components/admin/collection-editor";
import { Heading } from "@/components/admin/heading";
import { canEdit, COLLECTIONS, type CollectionName } from "@/lib/admin-fields";
import { requireStaff } from "@/lib/auth";
import { sessionClient } from "@/lib/supabase/server";
import type { Barber } from "@/lib/types";
import { syncRatings } from "../actions";

export default async function CollectionPage({ params }: PageProps<"/admin/[collection]">) {
  const { collection } = await params;
  if (!Object.hasOwn(COLLECTIONS, collection)) notFound();
  const name = collection as CollectionName;

  // The sign-in check and the data load run at once: each is a trip to Supabase.
  const db = await sessionClient();
  const [staff, rows, barbers] = await Promise.all([
    requireStaff(),
    db.from(name).select("*").order("sort_order"),
    db.from("barbers").select("*").order("sort_order"),
  ]);
  if (!canEdit(name, staff.role)) redirect("/admin/photos");
  const error = rows.error ?? barbers.error;
  if (error) throw new Error(error.message);

  let items = rows.data as Row[];
  if (staff.role === "barber") items = items.filter((r) => r.barber_id === staff.barber_id);
  const people = barbers.data as Barber[];

  return (
    <>
      <Heading title={COLLECTIONS[name].title} intro={COLLECTIONS[name].intro} />
      {name === "testimonials" && (
        <section className="mb-6 grid gap-3 bg-chalk p-5">
          <h2 className="font-semibold">Booksy ratings</h2>
          <ul className="grid gap-1">
            {people.map((b) => (
              <li key={b.id}>
                {b.name}:{" "}
                {!b.booking_url
                  ? "no booking link yet"
                  : b.rating && b.synced_at
                    ? `${Number(b.rating).toFixed(1)} stars, ${b.review_count} reviews, checked ${new Date(
                        b.synced_at,
                      ).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "America/Chicago" })}`
                    : "not checked yet"}
              </li>
            ))}
          </ul>
          <p className="text-ink-soft">
            These come from each barber&apos;s booking link. Once the site is live they update daily.
          </p>
          <ActionButton action={syncRatings} label="Check Booksy now" />
        </section>
      )}
      <CollectionEditor key={name} name={name} role={staff.role} rows={items} barbers={people.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
