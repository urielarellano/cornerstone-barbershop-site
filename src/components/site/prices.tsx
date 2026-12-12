"use client";

import { useState } from "react";
import type { Service } from "@/lib/types";
import { BookButton } from "./book-button";
import { Choice } from "./choice";
import { InstagramText } from "./instagram-text";
import { useShowBarber } from "./show-barber";

type Props = {
  title: string;
  services: Service[];
  barbers: { id: string; name: string; booking_url: string | null; instagram_url: string | null }[];
  shopBookingUrl: string;
  shopInstagramUrl: string;
};

export function Prices({ title, services, barbers, shopBookingUrl, shopInstagramUrl }: Props) {
  const [picked, setPicked] = useState(barbers[0]?.id);
  useShowBarber("services", setPicked);
  const barber = barbers.find((b) => b.id === picked);
  const firstName = barber?.name.split(" ")[0];
  // Until someone has their own prices there's nothing to switch between.
  const perBarber = barbers.length > 1 && services.some((s) => s.barber_id);
  const list = services.filter((s) => !s.barber_id || s.barber_id === picked);

  // Shown beside the list on a computer and below it on a phone.
  const bookButton = (place: string) => {
    const className = `btn bg-brick text-chalk hover:bg-brick-dark ${place}`;
    if (!perBarber) {
      return (
        <BookButton barbers={barbers} shopUrl={shopBookingUrl} className={className}>
          Pick a time
        </BookButton>
      );
    }
    return (
      barber?.booking_url && (
        <a href={barber.booking_url} target="_blank" rel="noopener noreferrer" className={className}>
          Book with {firstName}
        </a>
      )
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <div>
        <div className="lg:sticky lg:top-28">
          <h2 className="sign text-6xl lg:text-8xl">{title}</h2>
          {perBarber && (
            <div className="mt-8">
              <Choice
                label="Barber"
                value={picked}
                onChange={setPicked}
                options={barbers.map((b) => [b.id, b.name])}
              />
            </div>
          )}
          {bookButton("mt-8 max-lg:hidden")}
        </div>
      </div>
      <div>
        {/* On a phone the barber buttons are right above the list, so this would repeat them. */}
        {perBarber && (
          <p className="mb-4 text-2xl font-semibold max-lg:hidden">{firstName}&apos;s prices</p>
        )}
        {list.length > 0 ? (
          <ul className="grid gap-1.5">
            {list.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-6 bg-chalk px-5 py-5 lg:px-8 lg:py-6">
                <div>
                  <h3 className="text-xl font-semibold lg:text-2xl">{s.name}</h3>
                  <p className="mt-1 text-ink-soft">
                    <InstagramText
                      text={[s.duration_min && `${s.duration_min} min`, s.description].filter(Boolean).join(". ")}
                      href={barbers.find((b) => b.id === s.barber_id)?.instagram_url || shopInstagramUrl}
                    />
                  </p>
                </div>
                <p className="sign text-5xl lg:text-6xl">
                  ${s.price_cents % 100 ? (s.price_cents / 100).toFixed(2) : s.price_cents / 100}
                  {s.price_is_from && "+"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="bg-chalk px-5 py-8 text-lg lg:px-8">Prices to come.</p>
        )}
        {bookButton("mt-5 w-full text-lg lg:hidden")}
      </div>
    </div>
  );
}
