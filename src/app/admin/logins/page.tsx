import { ActionButton } from "@/components/admin/action-button";
import { Heading } from "@/components/admin/heading";
import { ActionForm, Input } from "@/components/admin/ui";
import { requireOwner } from "@/lib/auth";
import { sessionClient } from "@/lib/supabase/server";
import { removeLogin, saveLogin } from "../actions";

export default async function LoginsPage() {
  await requireOwner();
  const db = await sessionClient();
  const [barbers, staff] = await Promise.all([
    db.from("barbers").select("id, name").order("sort_order"),
    db.from("staff").select("email, role, barber_id"),
  ]);
  const error = barbers.error ?? staff.error;
  if (error) throw new Error(error.message);
  const owners = staff.data?.filter((s) => s.role === "owner").map((s) => s.email);

  return (
    <>
      <Heading
        title="Logins"
        intro="Give a barber their own sign-in. They can change their own photos, prices, hours and password, and nothing else."
      />
      <p className="mb-6">Full access: {owners?.join(", ")}</p>
      <div className="grid gap-6">
        {barbers.data?.map((b) => {
          const login = staff.data?.find((s) => s.barber_id === b.id);
          return (
            <section key={b.id} className="grid gap-5 bg-chalk p-5">
              <div>
                <h2 className="text-xl font-semibold">{b.name}</h2>
                <p className="text-ink-soft">{login ? `Signs in as ${login.email}` : "No barber login"}</p>
              </div>
              <ActionForm action={saveLogin} submit={login ? "Set new password" : "Create login"}>
                <input type="hidden" name="barber_id" value={b.id} />
                {!login && <Input name="email" label="Email" type="email" autoComplete="off" required />}
                <Input
                  name="password"
                  label={login ? "New password" : "Starting password"}
                  help="At least 10 characters. They can change it after signing in."
                  type="text"
                  autoComplete="off"
                  minLength={10}
                  required
                />
              </ActionForm>
              {login && (
                <ActionButton
                  action={removeLogin.bind(null, b.id)}
                  label="Remove login"
                  confirm={`Remove ${b.name}'s login? Their profile stays on the site.`}
                />
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
