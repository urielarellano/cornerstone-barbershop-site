/** A row of buttons where one is always picked. `options` are [value, text] pairs. */
export function Choice(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[][];
}) {
  return (
    <div role="group" aria-label={props.label} className="flex flex-wrap gap-1.5">
      {props.options.map(([value, text]) => (
        <button
          key={value}
          type="button"
          aria-pressed={props.value === value}
          onClick={() => props.onChange(value)}
          className="min-h-11 cursor-pointer rounded-[3px] bg-stone-dark px-4 font-medium hover:bg-chalk aria-pressed:bg-pine aria-pressed:text-chalk"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
