import { Heading } from "@/components/admin/heading";
import { ActionForm, Input } from "@/components/admin/ui";
import { requireStaff } from "@/lib/auth";
import { changePassword, signOut } from "../actions";

export default async function AccountPage() {
  const staff = await requireStaff();
  return (
    <>
      <Heading title="Account" intro={`Signed in as ${staff.email}`} />
      <form action={signOut} className="mb-6">
        <button className="btn bg-stone-dark">Sign out</button>
      </form>
      <section className="bg-chalk p-5">
        <h2 className="mb-5 text-xl font-semibold">Change your password</h2>
        <ActionForm action={changePassword} submit="Change password">
          <Input name="current" label="Current password" type="password" autoComplete="current-password" required />
          <Input
            name="password"
            label="New password"
            help="At least 10 characters."
            type="password"
            autoComplete="new-password"
            minLength={10}
            required
          />
        </ActionForm>
      </section>
    </>
  );
}
