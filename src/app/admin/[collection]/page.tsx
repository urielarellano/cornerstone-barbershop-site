import { notFound } from "next/navigation";
import { ActionButton } from "@/components/admin/action-button";
import { CollectionEditor, type Row } from "@/components/admin/collection-editor";
import { Heading } from "@/components/admin/heading";
import { COLLECTIONS, type CollectionName } from "@/lib/admin-fields";
import { requireOwner } from "@/lib/auth";
import { sessionClient } from "@/lib/supabase/server";
import { syncRating } from "../actions";

export default async function CollectionPage({ params }: PageProps<"/admin/[collection]">) {
  const { collection } = await params;
  if (!Object.hasOwn(COLLECTIONS, collection)) notFound();
  await requireOwner();
  const name = collection as CollectionName;

  const db = await sessionClient();
  const [rows, barbers, stats] = await Promise.all([
    db.from(name).select("*").order("sort_order"),
    db.from("barbers").select("id, name").order("sort_order"),
    db.from("review_stats").select("*").eq("id", 1).single(),
  ]);
  const error = rows.error ?? barbers.error ?? stats.error;
  if (error) throw new Error(error.message);

  return (
    <>
      <Heading title={COLLECTIONS[name].title} intro={COLLECTIONS[name].intro} />
      {name === "testimonials" && stats.data && (
        <section className="mb-6 grid gap-3 bg-chalk p-5">
          <p>
            <strong>
              {Number(stats.data.rating).toFixed(1)} stars, {stats.data.review_count} reviews
            </strong>{" "}
            on Booksy, checked{" "}
            {new Date(stats.data.synced_at).toLocaleDateString("en-US", {
              dateStyle: "medium",
              timeZone: "America/Chicago",
            })}
            . Once the site is live this updates daily.
          </p>
          <ActionButton action={syncRating} label="Check Booksy now" />
        </section>
      )}
      <CollectionEditor key={name} name={name} rows={rows.data as Row[]} barbers={barbers.data ?? []} />
    </>
  );
}
