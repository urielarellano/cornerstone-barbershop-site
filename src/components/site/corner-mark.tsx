/** The logo: two faces of a stone block meeting at the corner. */
export function CornerMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="6 16 52 40" className={className} aria-hidden="true">
      <path d="M8 18l22 8v28L8 46z" fill="currentColor" />
      <path d="M56 18l-22 8v28l22-8z" fill="var(--color-brick)" />
    </svg>
  );
}
