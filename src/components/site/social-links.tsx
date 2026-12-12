const ICONS = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
    </g>
  ),
  Facebook: (
    <path
      fill="currentColor"
      d="M13.6 22v-8.2h2.8l.5-3.4h-3.3V8.2c0-1 .4-1.8 1.9-1.8h1.6V3.4c-.6-.1-1.4-.2-2.3-.2-2.7 0-4.5 1.6-4.5 4.6v2.6H7.3v3.4h3V22z"
    />
  ),
};

export function SocialLinks(props: { shopName: string; instagram: string; facebook: string }) {
  const links = [
    ["Instagram", props.instagram],
    ["Facebook", props.facebook],
  ] as const;
  return (
    <div className="flex gap-1">
      {links.map(
        ([name, href]) =>
          href && (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${props.shopName} on ${name}`}
              className="flex size-11 items-center justify-center rounded-[3px] hover:bg-pine-light hover:text-chalk"
            >
              <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
                {ICONS[name]}
              </svg>
            </a>
          ),
      )}
    </div>
  );
}
