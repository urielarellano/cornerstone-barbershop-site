import { Heading } from "@/components/admin/heading";
import { HoursEditor } from "@/components/admin/hours-editor";
import { requireStaff } from "@/lib/auth";
import { cleanHours } from "@/lib/hours";
import { sessionClient } from "@/lib/supabase/server";

export default async function HoursPage() {
  // The sign-in check and the data load run at once: each is a trip to Supabase.
  const db = await sessionClient();
  const [staff, barbers, hours] = await Promise.all([
    requireStaff(),
    db.from("barbers").select("id, name").order("sort_order"),
    db.from("barber_hours").select("*"),
  ]);
  const error = barbers.error ?? hours.error;
  if (error) throw new Error(error.message);
  const shown = staff.role === "owner" ? barbers.data : barbers.data?.filter((b) => b.id === staff.barber_id);

  return (
    <>
      <Heading title="Hours" intro="These show on the site. Booksy keeps its own hours, so update both." />
      <div className="grid gap-6">
        {shown?.map((b) => (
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
