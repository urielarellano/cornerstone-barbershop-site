import { FieldInput } from "@/components/admin/field-input";
import { Heading } from "@/components/admin/heading";
import { ActionForm } from "@/components/admin/ui";
import { CONTENT_FIELDS, withFallbacks } from "@/lib/admin-fields";
import { requireOwner } from "@/lib/auth";
import { sessionClient } from "@/lib/supabase/server";
import { saveContent } from "../actions";

export default async function SitePage() {
  const db = await sessionClient();
  const [, { data, error }] = await Promise.all([
    requireOwner(),
    db.from("site_content").select("content").eq("id", 1).single(),
  ]);
  if (error) throw new Error(error.message);
  const content = withFallbacks(data.content);
  const groups = [...new Set(CONTENT_FIELDS.map((f) => f.group))];

  return (
    <>
      <Heading title="Contact and text" intro="Headings, contact details and the location." />
      <ActionForm action={saveContent} submit="Save everything">
        {groups.map((g) => (
          <section key={g} className="min-w-0 bg-chalk p-5">
            <h2 className="mb-5 text-xl font-semibold">{g}</h2>
            <div className="grid gap-5">
              {CONTENT_FIELDS.filter((f) => f.group === g).map((f) => (
                <FieldInput key={f.name} field={f} value={content[f.name]} />
              ))}
            </div>
          </section>
        ))}
      </ActionForm>
    </>
  );
}
