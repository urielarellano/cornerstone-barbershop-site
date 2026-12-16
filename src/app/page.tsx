import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookButton } from "@/components/site/book-button";
import { CornerArt } from "@/components/site/corner-art";
import { CornerMark } from "@/components/site/corner-mark";
import { Gallery } from "@/components/site/gallery";
import { InstagramText } from "@/components/site/instagram-text";
import { Prices } from "@/components/site/prices";
import { SectionNav } from "@/components/site/section-nav";
import { SocialLinks } from "@/components/site/social-links";
import { Star, Stars } from "@/components/site/stars";
import { getSite } from "@/lib/data";
import { photoUrl } from "@/lib/env";
import { hoursRows } from "@/lib/hours";
import { ratedBarbers, shopRating } from "@/lib/ratings";

// Saving in the admin refreshes this page right away; this is the fallback.
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { content } = await getSite();
  const title = `${content.shopName} | Barber in ${content.city}`;
  return {
    title,
    description: content.heroText,
    alternates: { canonical: "/" },
    openGraph: { title, description: content.heroText, type: "website", url: "/" },
  };
}

const newTab = { target: "_blank", rel: "noopener noreferrer" };
const NAV = [
  { id: "cuts", label: "Cuts" },
  { id: "barbers", label: "Barbers" },
  { id: "services", label: "Prices" },
  { id: "reviews", label: "Reviews" },
  { id: "visit", label: "Hours" },
];

export default async function Home() {
  const { content: c, barbers, services, photos, testimonials, faqs } =
    await getSite();
  const mapQuery = encodeURIComponent(`${c.shopName}, ${c.address}, ${c.city}`);
  const quotes = [...testimonials].sort((a, b) => +b.is_featured - +a.is_featured);
  const bookable = barbers.map(({ id, name, booking_url, photo_path }) => ({
    id,
    name,
    booking_url,
    photo_path,
    hasPrices: services.some((s) => !s.barber_id || s.barber_id === id),
    // With no photos at all, the gallery shows stand-ins for everyone.
    hasCuts: !photos.length || photos.some((p) => p.barber_id === id),
  }));
  const timed = barbers.filter((b) => Object.keys(b.hours).length);
  const firstName = (id?: string | null) => barbers.find((b) => b.id === id)?.name.split(" ")[0];
  const rated = ratedBarbers(barbers);
  const stats = shopRating(rated);
  const reviewLine = stats && `${stats.rating.toFixed(1)} stars from ${stats.review_count} Booksy reviews`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: c.shopName,
    description: c.heroText,
    url: process.env.NEXT_PUBLIC_SITE_URL || undefined,
    telephone: c.phone || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address || undefined,
      addressLocality: c.city.split(",")[0].trim(),
      addressRegion: c.city.split(",")[1]?.trim(),
      addressCountry: "US",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="on-dark sticky top-0 z-20 bg-pine text-chalk">
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-3">
            <CornerMark className="h-7 w-9 shrink-0 text-stone" />
            <span className="sign text-xl max-sm:sr-only">{c.shopName}</span>
          </a>
          <nav aria-label="Main" className="flex items-center gap-3 md:gap-7">
            <SectionNav links={NAV}>
              <BookButton barbers={bookable} shopUrl={c.bookingUrl} className="btn min-h-11 bg-brick px-5 py-2 hover:bg-brick-dark">
                Book a cut
              </BookButton>
            </SectionNav>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="on-dark relative overflow-hidden bg-pine text-chalk">
          <div className="wrap grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[1.15fr_1fr]">
            <div className="relative z-10 flex flex-col justify-center pt-12 pb-10 lg:py-16 lg:pr-14">
              <h1 className="sign text-[clamp(3.25rem,17.5vw,7rem)] lg:text-[clamp(5.25rem,9vw,9.5rem)]">
                {c.shopName.split(" ").map((word, i) => (
                  <span key={i} className="block">
                    {word}{" "}
                  </span>
                ))}
              </h1>
              <p className="mt-7 max-w-[34ch] text-xl leading-relaxed text-stone">{c.heroText}</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                <BookButton barbers={bookable} shopUrl={c.bookingUrl} className="btn bg-brick text-lg hover:bg-brick-dark">
                Book on Booksy
              </BookButton>
                {reviewLine && (
                  <a
                    href="#reviews"
                    className="flex items-center gap-2 py-2 font-medium underline decoration-brick decoration-2 underline-offset-8"
                  >
                    <Star className="size-5 text-gold" />
                    {reviewLine}
                  </a>
                )}
              </div>
            </div>
            <div className="relative -mx-5 h-[26rem] sm:h-[34rem] lg:mx-0 lg:-mr-[max(3rem,calc((100vw-84rem)/2+3rem))] lg:h-auto">
              {c.heroPhoto ? (
                <Image
                  src={photoUrl(c.heroPhoto)}
                  alt={`Inside ${c.shopName}`}
                  fill
                  preload
                  sizes="(min-width: 64rem) 50vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <CornerArt town={c.city.split(",")[0].toUpperCase()} className="absolute inset-0 h-full w-full" />
              )}
            </div>
          </div>
        </section>

        <section id="cuts" className="wrap py-20 lg:py-28">
          <h2 className="sign mb-8 text-6xl lg:text-8xl">{c.cutsTitle}</h2>
          <Gallery photos={photos} barbers={barbers.map(({ id, name }) => ({ id, name }))} />
        </section>

        {barbers.length > 0 && (
          <section id="barbers" className="bg-chalk py-20 lg:py-28">
            <div className="wrap">
              <h2 className="sign mb-10 text-6xl lg:text-8xl">{c.barbersTitle}</h2>
              <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
                {barbers.map((b) => (
                  <article key={b.id}>
                    <div className="relative aspect-square overflow-hidden bg-stone-dark">
                      {b.photo_path ? (
                        <Image
                          src={photoUrl(b.photo_path)}
                          alt={b.name}
                          fill
                          sizes="(min-width: 48rem) 45vw, 100vw"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-5">
                          <CornerMark className="w-28 text-chalk" />
                          <p>Portrait to come</p>
                        </div>
                      )}
                    </div>
                    <h3 className="sign mt-6 text-4xl lg:text-5xl">{b.name}</h3>
                    {b.title && <p className="mt-2 text-lg text-ink-soft">{b.title}</p>}
                    {b.bio && (
                      <p className="mt-4 max-w-[58ch] text-lg leading-relaxed whitespace-pre-line">{b.bio}</p>
                    )}
                    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                      {b.booking_url && (
                        <a href={b.booking_url} {...newTab} className="btn bg-pine text-chalk hover:bg-pine-light">
                          Book with {b.name.split(" ")[0]}
                        </a>
                      )}
                      {b.instagram_url && (
                        <a href={b.instagram_url} {...newTab} className="py-2 font-medium underline underline-offset-8">
                          Instagram
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {services.length > 0 && (
          <section id="services" className="wrap py-20 lg:py-28">
            <Prices
              title={c.servicesTitle}
              services={services}
              barbers={barbers.map(({ id, name, booking_url, instagram_url }) => ({ id, name, booking_url, instagram_url }))}
              shopBookingUrl={c.bookingUrl}
              shopInstagramUrl={c.instagramUrl}
            />
          </section>
        )}

        <section id="reviews" className="on-dark bg-brick py-20 text-chalk lg:py-28">
          <div className="wrap">
            <h2 className="sign text-6xl lg:text-8xl">{c.reviewsTitle}</h2>
            <div className="mt-12 grid gap-12 lg:grid-cols-[auto_1fr] lg:gap-24">
              {stats && (
                <div>
                  <p className="sign text-[9rem] lg:text-[13rem]" aria-hidden="true">
                    {stats.rating.toFixed(1)}
                  </p>
                  <div className="mt-4">
                    <Stars rating={stats.rating} />
                  </div>
                  <p className="mt-4 text-lg">{reviewLine}</p>
                  {rated.length === 1 ? (
                    <a href={rated[0].booking_url} {...newTab} className="mt-2 inline-block py-2 font-medium underline underline-offset-8">
                      Read them on Booksy
                    </a>
                  ) : (
                    <ul className="mt-2">
                      {rated.map((b) => (
                        <li key={b.id}>
                          <a href={b.booking_url} {...newTab} className="inline-block py-2 font-medium underline underline-offset-8">
                            {firstName(b.id)}: {b.rating.toFixed(1)} from {b.review_count} reviews
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <div className="grid content-start gap-x-12 gap-y-10 sm:grid-cols-2">
                {quotes.map((t) => (
                  <figure key={t.id} className={t.is_featured ? "sm:col-span-2" : ""}>
                    <blockquote
                      className={t.is_featured ? "sign text-5xl leading-none lg:text-7xl" : "text-xl leading-relaxed"}
                    >
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-3">
                      <span className="font-semibold">{t.author}</span>
                      {barbers.length > 1 && firstName(t.barber_id) && `, cut by ${firstName(t.barber_id)}`}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="visit" className="on-dark bg-pine py-20 text-chalk lg:py-28">
          <div className="wrap">
            <h2 className="sign text-6xl lg:text-8xl">{c.visitTitle}</h2>
            <div className="mt-12 grid gap-14 lg:grid-cols-2 lg:gap-20">
              <div>
                <p className="text-2xl font-semibold">
                  {c.address && <span className="block">{c.address}</span>}
                  {c.city}
                </p>
                {c.locationNote && (
                  <p className="mt-3 max-w-[48ch] text-lg leading-relaxed whitespace-pre-line text-stone">{c.locationNote}</p>
                )}
                <div className="mt-5 flex flex-wrap gap-x-7 gap-y-2 font-medium">
                  {c.phone && (
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className="py-2 underline underline-offset-8">
                      Call {c.phone}
                    </a>
                  )}
                  {c.instagramUrl && (
                    <a href={c.instagramUrl} {...newTab} className="py-2 underline underline-offset-8">
                      Instagram
                    </a>
                  )}
                  {c.address && (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} {...newTab} className="py-2 underline underline-offset-8">
                      Get directions
                    </a>
                  )}
                </div>
                {c.address && (
                  <iframe
                    title={`Map to ${c.shopName}`}
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                    loading="lazy"
                    className="mt-8 h-80 w-full border-0"
                  />
                )}
              </div>

              <div className="grid content-start gap-10">
                {timed.map((b) => (
                  <div key={b.id}>
                    <h3 className="mb-3 text-xl font-semibold">{b.name.split(" ")[0]}&apos;s hours</h3>
                    <dl>
                      {hoursRows(b.hours).map((row) => (
                        <div key={row.days} className="flex justify-between gap-6 border-t border-pine-light py-3">
                          <dt>{row.days}</dt>
                          <dd className="text-right">
                            {row.times.map((t) => (
                              <span key={t} className="block tabular-nums">{t}</span>
                            ))}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>

            {faqs.length > 0 && (
              <div className="mt-20 max-w-3xl">
                <h3 className="sign mb-5 text-4xl lg:text-5xl">Frequently asked</h3>
                {faqs.map((f) => (
                  <details key={f.id} className="group border-t border-pine-light">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold">
                      {f.question}
                      <span aria-hidden="true" className="text-2xl transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="max-w-[62ch] pb-6 text-lg leading-relaxed whitespace-pre-line text-stone">
                      <InstagramText text={f.answer} href={c.instagramUrl} />
                    </p>
                  </details>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="on-dark bg-pine-deep text-stone">
        {/* Extra bottom room so Netlify's badge in the corner doesn't cover the sign-in link. */}
        <div className="wrap flex flex-wrap items-center justify-between gap-4 pt-8 pb-24">
          <p>
            {c.shopName}, {c.city}
          </p>
          <SocialLinks shopName={c.shopName} instagram={c.instagramUrl} facebook={c.facebookUrl} />
          {/* The GitHub Pages preview has no admin. */}
          {!process.env.PREVIEW_PATH && (
            <Link href="/admin" prefetch={false} className="py-2 underline-offset-8 hover:underline">
              Staff sign-in
            </Link>
          )}
        </div>
      </footer>
    </>
  );
}
