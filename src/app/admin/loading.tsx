// Shown the moment a tab is clicked, while the page's data loads.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading" className="animate-pulse">
      <div className="mb-3 h-12 w-48 rounded-[3px] bg-stone-dark" />
      <div className="mb-8 h-5 w-full max-w-md rounded-[3px] bg-stone-dark" />
      <div className="grid gap-6">
        <div className="h-40 bg-chalk" />
        <div className="h-40 bg-chalk" />
      </div>
    </div>
  );
}
