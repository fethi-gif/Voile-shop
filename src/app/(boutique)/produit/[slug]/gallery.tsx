"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn } from "lucide-react";
import type { ProductImage } from "@/lib/catalog-shared";
import { productImageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * Galerie photos : vignettes + photo principale.
 * Ordinateur : zoom au survol. Téléphone : défilement au doigt.
 * Un clic ouvre la photo en plein écran (zoom possible avec deux doigts).
 */
export function Gallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  // Nouvelle couleur choisie → retour à la première photo
  const key = images.map((i) => i.id).join();
  const [prevKey, setPrevKey] = useState(key);
  if (key !== prevKey) {
    setPrevKey(key);
    setIndex(0);
  }
  useEffect(() => {
    scrollerRef.current?.scrollTo({ left: 0 });
  }, [key]);

  const current = images[index] ?? images[0];
  if (!current) return <div className="aspect-[4/5] rounded-3xl bg-creme" />;

  return (
    <div className="lg:flex lg:gap-4">
      {/* Vignettes (ordinateur) */}
      <ul className="hidden w-20 shrink-0 flex-col gap-3 lg:flex">
        {images.map((img, i) => (
          <li key={img.id}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Voir la photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative block aspect-[4/5] w-full overflow-hidden rounded-xl border-2 transition-colors",
                i === index ? "border-encre" : "border-transparent hover:border-sable-fonce",
              )}
            >
              <Image src={productImageUrl(img.storage_path)} alt="" fill sizes="80px" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>

      {/* Photo principale (ordinateur) avec zoom au survol */}
      <button
        type="button"
        onClick={() => setFullscreen(true)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        aria-label="Agrandir la photo"
        className="relative hidden aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-3xl bg-creme lg:block"
      >
        <Image
          src={productImageUrl(current.storage_path)}
          alt={current.alt || productName}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover transition-transform duration-200"
          style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
      </button>

      {/* Téléphone : défilement horizontal */}
      <div className="lg:hidden">
        <div
          ref={scrollerRef}
          className="-mx-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
        >
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setFullscreen(true)}
              aria-label={`Agrandir la photo ${i + 1}`}
              className="relative aspect-[4/5] w-full shrink-0 snap-center bg-creme"
            >
              <Image
                src={productImageUrl(img.storage_path)}
                alt={img.alt || productName}
                fill
                priority={i === 0}
                sizes="100vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden>
          {images.map((img, i) => (
            <span key={img.id} className={cn("h-1.5 rounded-full transition-all", i === index ? "w-5 bg-encre" : "w-1.5 bg-sable-fonce")} />
          ))}
        </div>
        <p className="mt-2 flex items-center justify-center gap-1 text-xs text-taupe">
          <ZoomIn className="size-3.5" /> Touchez la photo pour l&apos;agrandir
        </p>
      </div>

      {fullscreen && (
        <Lightbox images={images} startIndex={index} productName={productName} onClose={() => setFullscreen(false)} />
      )}
    </div>
  );
}

function Lightbox({
  images,
  startIndex,
  productName,
  onClose,
}: {
  images: ProductImage[];
  startIndex: number;
  productName: string;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    listRef.current?.children[startIndex]?.scrollIntoView({ block: "start" });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, startIndex]);

  return createPortal(
    <div className="fixed inset-0 z-[60] animate-fade-in bg-blanc" role="dialog" aria-modal="true" aria-label={`Photos de ${productName}`}>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Fermer"
        className="fixed top-4 right-4 z-10 grid size-11 place-items-center rounded-full bg-blanc/90 shadow"
      >
        <X className="size-5" />
      </button>
      <div ref={listRef} className="h-full overflow-y-auto" style={{ touchAction: "pan-y pinch-zoom" }}>
        {images.map((img) => (
          // eslint-disable-next-line @next/next/no-img-element -- pleine résolution, zoom natif du navigateur
          <img key={img.id} src={productImageUrl(img.storage_path)} alt={img.alt || productName} className="mx-auto w-full max-w-3xl" />
        ))}
      </div>
    </div>,
    document.body,
  );
}
