import { cn } from "@/lib/utils";

/**
 * Visuel de remplacement « tissu drapé » en SVG, en attendant les vraies photos.
 * Aucune image externe : poids quasi nul, aucun souci de droits.
 */
export function FabricPlaceholder({
  tone = "#e9dccd",
  className,
  label,
}: {
  tone?: string;
  className?: string;
  /** Texte alternatif (accessibilité). Sans label, l'image est décorative. */
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className={cn("h-full w-full", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={`g-${tone.slice(1)}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tone} />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={tone} />
      <rect width="400" height="500" fill={`url(#g-${tone.slice(1)})`} />
      {/* Plis du tissu */}
      <g fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2">
        <path d="M60 -10 C 120 140, 40 300, 110 520" />
        <path d="M150 -10 C 210 160, 120 320, 200 520" />
        <path d="M250 -10 C 300 150, 220 330, 290 520" />
        <path d="M340 -10 C 390 170, 310 340, 380 520" />
      </g>
      <g fill="none" stroke="#3b302a" strokeOpacity="0.06" strokeWidth="14">
        <path d="M100 -10 C 160 150, 80 310, 150 520" />
        <path d="M300 -10 C 350 160, 270 330, 340 520" />
      </g>
    </svg>
  );
}
