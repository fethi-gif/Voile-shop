"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { productImageUrl } from "@/lib/images";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { addImageAction, deleteImageAction, saveImagesAction } from "./actions";

export type ManagedImage = { id: string; storage_path: string; alt: string; variant_id: string | null; position: number };

const MAX_SIZE = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/**
 * Photos du produit : glisser-déposer pour ajouter, glisser pour réordonner
 * (ou flèches sur téléphone), coloris associé et texte alternatif.
 */
export function ImagesManager({ productId, initial, variants }: { productId: string; initial: ManagedImage[]; variants: { id: string; color_name: string }[] }) {
  const [images, setImages] = useState(initial);
  const [uploading, setUploading] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const [saving, startSaving] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | File[]) => {
    setMessage(null);
    const supabase = createClient();
    for (const file of Array.from(files)) {
      if (!TYPES.includes(file.type)) { setMessage(`« ${file.name} » : format non accepté (JPG, PNG, WebP).`); continue; }
      if (file.size > MAX_SIZE) { setMessage(`« ${file.name} » dépasse 5 Mo : réduisez la photo.`); continue; }
      setUploading((n) => n + 1);
      const ext = file.type.split("/")[1].replace("jpeg", "jpg");
      const path = `${productId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("produits").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
      if (error) {
        setMessage("L'envoi d'une photo a échoué. Vérifiez votre connexion et réessayez.");
      } else {
        const res = await addImageAction(productId, path);
        if (res.ok && res.image) setImages((imgs) => [...imgs, res.image as ManagedImage]);
      }
      setUploading((n) => n - 1);
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    setImages((imgs) => {
      const next = [...imgs];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirty(true);
  };

  const save = () =>
    startSaving(async () => {
      const res = await saveImagesAction(productId, images.map((i) => ({ id: i.id, alt: i.alt, variant_id: i.variant_id })));
      setMessage(res.ok ? "Photos enregistrées." : "L'enregistrement a échoué.");
      if (res.ok) setDirty(false);
    });

  return (
    <section className="space-y-4 rounded-2xl border border-sable bg-blanc p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl">Photos</h2>
        {dirty && (
          <button type="button" onClick={save} disabled={saving} className="inline-flex h-9 items-center gap-2 rounded-full bg-encre px-4 text-sm text-blanc">
            {saving && <Loader2 className="size-4 animate-spin" />} Enregistrer l&apos;ordre et les infos
          </button>
        )}
      </div>
      <p className="text-sm text-taupe">La première photo est la photo principale. Glissez les photos pour changer l&apos;ordre.</p>
      {message && <p role="status" className="rounded-xl bg-creme px-4 py-2 text-sm">{message}</p>}

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
        {images.map((img, i) => (
          <li
            key={img.id}
            draggable
            onDragStart={() => setDragIndex(i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); if (dragIndex != null) move(dragIndex, i); setDragIndex(null); }}
            className={cn("rounded-xl border p-2", dragIndex === i ? "border-encre opacity-50" : "border-sable")}
          >
            <div className="relative aspect-[4/5] cursor-grab overflow-hidden rounded-lg bg-creme active:cursor-grabbing">
              <Image src={productImageUrl(img.storage_path)} alt={img.alt} fill sizes="200px" className="object-cover" />
              {i === 0 && <span className="absolute top-1.5 left-1.5 rounded-full bg-blanc/90 px-2 py-0.5 text-[11px]">Principale</span>}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex">
                <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Avancer la photo" className="grid size-8 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowLeft className="size-4" /></button>
                <button type="button" onClick={() => move(i, i + 1)} disabled={i === images.length - 1} aria-label="Reculer la photo" className="grid size-8 place-items-center rounded-full hover:bg-creme disabled:opacity-30"><ArrowRight className="size-4" /></button>
              </div>
              <button
                type="button"
                aria-label="Supprimer la photo"
                onClick={async () => {
                  if (!window.confirm("Supprimer cette photo ?")) return;
                  const res = await deleteImageAction(img.id);
                  if (res.ok) setImages((imgs) => imgs.filter((x) => x.id !== img.id));
                }}
                className="grid size-8 place-items-center rounded-full text-erreur hover:bg-erreur/10"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
            <label className="mt-1 block text-xs">
              <span className="sr-only">Coloris associé</span>
              <select
                value={img.variant_id ?? ""}
                onChange={(e) => { setImages((imgs) => imgs.map((x) => (x.id === img.id ? { ...x, variant_id: e.target.value || null } : x))); setDirty(true); }}
                className="h-8 w-full rounded-lg border border-sable-fonce bg-blanc px-2"
              >
                <option value="">Tous les coloris</option>
                {variants.map((v) => <option key={v.id} value={v.id}>{v.color_name}</option>)}
              </select>
            </label>
            <label className="mt-1 block text-xs">
              <span className="sr-only">Description de la photo</span>
              <input
                value={img.alt}
                onChange={(e) => { setImages((imgs) => imgs.map((x) => (x.id === img.id ? { ...x, alt: e.target.value } : x))); setDirty(true); }}
                placeholder="Description (accessibilité)"
                className="h-8 w-full rounded-lg border border-sable-fonce bg-blanc px-2"
              />
            </label>
          </li>
        ))}
      </ul>

      {/* Zone de dépôt */}
      <div
        onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); void upload(e.dataTransfer.files); } }}
        className={cn("flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm transition-colors", over ? "border-encre bg-creme" : "border-sable-fonce")}
      >
        {uploading > 0 ? <Loader2 className="size-6 animate-spin text-taupe" /> : <ImagePlus className="size-6 text-taupe" strokeWidth={1.5} />}
        <p>{uploading > 0 ? `Envoi en cours (${uploading})…` : "Glissez vos photos ici"}</p>
        <button type="button" onClick={() => inputRef.current?.click()} className="rounded-full border border-encre px-4 py-2 hover:bg-encre hover:text-blanc">
          ou choisissez des fichiers
        </button>
        <p className="text-xs text-taupe">JPG, PNG ou WebP, 5 Mo maximum. Format portrait (4:5) conseillé.</p>
        <input ref={inputRef} type="file" accept={TYPES.join(",")} multiple className="hidden" onChange={(e) => e.target.files && upload(e.target.files)} />
      </div>
    </section>
  );
}
