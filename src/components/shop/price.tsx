import { cn, formatPrice } from "@/lib/utils";

/** Prix (avec prix barré si promotion). Montants en centimes. */
export function Price({
  cents,
  compareCents,
  className,
}: {
  cents: number;
  compareCents?: number | null;
  className?: string;
}) {
  const onSale = compareCents != null && compareCents > cents;
  return (
    <p className={cn("flex items-baseline gap-2", className)}>
      <span className={cn(onSale && "text-rose-fonce")}>{formatPrice(cents / 100)}</span>
      {onSale && (
        <>
          <s className="text-[0.85em] text-taupe" aria-label={`Prix initial ${formatPrice(compareCents / 100)}`}>
            {formatPrice(compareCents / 100)}
          </s>
          <span className="rounded-full bg-rose-pale px-2 py-0.5 text-[11px] font-medium text-rose-fonce">
            −{Math.round((1 - cents / compareCents) * 100)} %
          </span>
        </>
      )}
    </p>
  );
}
