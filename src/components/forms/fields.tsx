"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import type { FormState } from "@/lib/types";
import { cn } from "@/lib/utils";

const inputClass =
  "h-12 w-full rounded-xl border border-sable-fonce bg-blanc px-4 text-[15px] text-encre placeholder:text-taupe-clair transition-colors focus:border-encre focus:outline-none aria-[invalid=true]:border-erreur";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
};

/** Champ de formulaire avec libellé, aide et message d'erreur accessibles. */
export function Field({ label, error, hint, className, id, type, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium">
        {label}
        {!props.required && <span className="font-normal text-taupe"> (facultatif)</span>}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(inputClass, isPassword && "pr-12")}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center text-taupe hover:text-encre"
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p id={`${inputId}-hint`} className="mt-1.5 text-xs text-taupe">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-xs text-erreur">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextArea({
  label,
  error,
  className,
  ...props
}: ComponentProps<"textarea"> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClass, "h-auto min-h-36 py-3")}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-erreur">
          {error}
        </p>
      )}
    </div>
  );
}

export function Checkbox({
  label,
  error,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & { label: ReactNode; error?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-6">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          className="mt-1 size-4 shrink-0 accent-rose-fonce"
          {...props}
        />
        <span>{label}</span>
      </label>
      {error && <p className="mt-1 pl-7 text-xs text-erreur">{error}</p>}
    </div>
  );
}

/** Bouton d'envoi qui affiche un indicateur pendant le traitement. */
export function SubmitButton({
  children,
  variant = "primary",
  className,
  pendingLabel = "Un instant…",
}: {
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn(buttonClasses({ variant }), className)}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {pending ? pendingLabel : children}
    </button>
  );
}

/** Message global du formulaire (succès ou erreur), annoncé aux lecteurs d'écran. */
export function FormMessage({ state }: { state: FormState }) {
  if (!state?.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={cn(
        "rounded-xl px-4 py-3 text-sm",
        state.ok ? "bg-succes/10 text-succes" : "bg-erreur/10 text-erreur",
      )}
    >
      {state.message}
    </p>
  );
}
