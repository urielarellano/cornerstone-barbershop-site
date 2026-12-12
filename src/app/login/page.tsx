import type { Metadata } from "next";
import { ActionForm, Input } from "@/components/admin/ui";
import { CornerMark } from "@/components/site/corner-mark";
import { isConnected } from "@/lib/env";
import { signIn } from "../admin/actions";

export const metadata: Metadata = { title: "Staff sign-in", robots: { index: false } };

export default function Login() {
  return (
    <main className="grid min-h-dvh place-items-center bg-pine p-5">
      <div className="w-full max-w-md rounded-md bg-chalk p-7 sm:p-9">
        <CornerMark className="h-9 w-12 text-pine" />
        <h1 className="sign mt-5 mb-6 text-5xl">Staff sign-in</h1>
        {!isConnected && (
          <p className="mb-5 bg-stone p-4">
            Supabase isn&apos;t connected yet. Follow the setup steps in README.md, then restart the site.
          </p>
        )}
        <ActionForm action={signIn} submit="Sign in">
          <Input name="email" label="Email" type="email" autoComplete="email" required />
          <Input name="password" label="Password" type="password" autoComplete="current-password" required />
        </ActionForm>
      </div>
    </main>
  );
}
