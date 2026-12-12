import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/nav";
import { CornerMark } from "@/components/site/corner-mark";
import { requireStaff } from "@/lib/auth";

export const metadata: Metadata = { title: "Shop admin", robots: { index: false } };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();
  return (
    <div className="min-h-dvh">
      <header className="on-dark bg-pine text-chalk">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-5 py-3">
          <span className="flex items-center gap-3 text-lg font-semibold">
            <CornerMark className="h-6 w-8 text-stone" />
            Shop admin
          </span>
          <div className="flex items-center gap-5">
            <Link href="/" target="_blank" className="py-2 underline underline-offset-4">View site</Link>
            <Link href="/admin/account" className="py-2 underline underline-offset-4">Account</Link>
          </div>
        </div>
      </header>
      <AdminNav isOwner={staff.role === "owner"} />
      <main className="mx-auto w-full max-w-3xl px-5 py-8">{children}</main>
    </div>
  );
}
