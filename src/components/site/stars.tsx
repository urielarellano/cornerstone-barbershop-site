const PATH = "M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9z";

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden="true">
      <path d={PATH} />
    </svg>
  );
}

/** Five stars filled to match the rating, so 4.8 leaves a sliver empty. */
export function Stars({ rating }: { rating: number }) {
  const row = (color: string) => (
    <div className={`flex w-max ${color}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className="size-7 lg:size-10" />
      ))}
    </div>
  );
  return (
    <div className="relative w-max" aria-hidden="true">
      {row("text-brick-dark")}
      <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>
        {row("text-gold-light")}
      </div>
    </div>
  );
}
