import { Heading } from "@/components/admin/heading";
import { HoursEditor } from "@/components/admin/hours-editor";
import { requireStaff } from "@/lib/auth";
import { cleanHours } from "@/lib/hours";
import { sessionClient } from "@/lib/supabase/server";

export default async function HoursPage() {
  const staff = await requireStaff();
  const db = await sessionClient();
  let query = db.from("barbers").select("id, name").order("sort_order");
  if (staff.role !== "owner") query = query.eq("id", staff.barber_id);
  const [barbers, hours] = await Promise.all([query, db.from("barber_hours").select("*")]);
  const error = barbers.error ?? hours.error;
  if (error) throw new Error(error.message);

  return (
    <>
      <Heading title="Hours" intro="These show on the site. Booksy keeps its own hours, so update both." />
      <div className="grid gap-6">
        {barbers.data?.map((b) => (
          <HoursEditor
            key={b.id}
            barberId={b.id}
            name={b.name}
            initial={cleanHours(hours.data?.find((h) => h.barber_id === b.id)?.hours)}
          />
        ))}
      </div>
    </>
  );
}
