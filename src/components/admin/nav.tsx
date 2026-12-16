"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Group = { label: string; pages: { href: string; label: string }[] };

const OWNER: Group[] = [
  { label: "Photos", pages: [{ href: "/admin/photos", label: "Photos" }] },
  { label: "Reviews", pages: [{ href: "/admin/testimonials", label: "Reviews" }] },
  {
    label: "Barbers",
    pages: [
      { href: "/admin/barbers", label: "Profiles" },
      { href: "/admin/hours", label: "Hours" },
      { href: "/admin/logins", label: "Logins" },
    ],
  },
  {
    label: "Shop info",
    pages: [
      { href: "/admin/services", label: "Prices" },
      { href: "/admin/site", label: "Contact and text" },
      { href: "/admin/faqs", label: "FAQ" },
    ],
  },
];

const BARBER: Group[] = [
  { label: "My photos", pages: [{ href: "/admin/photos", label: "My photos" }] },
  { label: "My prices", pages: [{ href: "/admin/services", label: "My prices" }] },
  { label: "My hours", pages: [{ href: "/admin/hours", label: "My hours" }] },
];

// prefetch loads each tab's data in the background as soon as the nav shows,
// so clicking a tab is near instant. Saving anything clears these copies.
export function AdminNav({ isOwner }: { isOwner: boolean }) {
  const path = usePathname();
  const groups = isOwner ? OWNER : BARBER;
  const current = groups.find((g) => g.pages.some((p) => p.href === path));

  return (
    <>
      <nav aria-label="Admin" className="on-dark bg-pine text-chalk">
        <div className="mx-auto flex max-w-3xl gap-1 px-5 pb-2">
          {groups.map((g) => (
            <Link
              key={g.label}
              href={g.pages[0].href}
              prefetch
              aria-current={g === current ? "true" : undefined}
              className="flex min-h-12 flex-1 items-center justify-center rounded-[3px] px-2 font-semibold hover:bg-pine-light aria-[current]:bg-chalk aria-[current]:text-ink"
            >
              {g.label}
            </Link>
          ))}
        </div>
      </nav>
      {current && current.pages.length > 1 && (
        <nav aria-label={current.label} className="border-b border-stone-dark bg-chalk">
          <div className="mx-auto flex max-w-3xl gap-6 px-5">
            {current.pages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                prefetch
                aria-current={p.href === path ? "page" : undefined}
                className="flex min-h-12 items-center border-b-3 border-transparent font-medium text-ink-soft hover:text-ink aria-[current=page]:border-brick aria-[current=page]:text-ink"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
