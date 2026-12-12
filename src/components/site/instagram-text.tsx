/** Text from the admin, where [words in brackets] become a link to Instagram. */
export function InstagramText({ text, href }: { text: string; href?: string | null }) {
  // Splitting on a captured group puts the bracketed words at the odd positions.
  return text.split(/\[([^[\]]+)\]/).map((part, i) =>
    i % 2 && href ? (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${part} on Instagram`}
        className="font-medium underline underline-offset-4"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}
