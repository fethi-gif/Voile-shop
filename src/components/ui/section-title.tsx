import { cn } from "@/lib/utils";

/** Titre de section : petit sur-titre doré + grand titre serif. */
export function SectionTitle({
  eyebrow,
  title,
  description,
  align = "center",
  as: Tag = "h2",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "", "max-w-2xl", className)}>
      {eyebrow && (
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-or">{eyebrow}</p>
      )}
      <Tag className={cn(Tag === "h1" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl")}>
        {title}
      </Tag>
      {description && <p className="mt-4 text-[15px] leading-7 text-taupe">{description}</p>}
    </div>
  );
}
