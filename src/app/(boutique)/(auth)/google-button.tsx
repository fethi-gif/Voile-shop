import { googleSignInAction } from "./actions";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6a5.1 5.1 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.2-4.8 3.2-8.2Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.4-2.7l-3.6-2.8c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.9A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.7 14c-.2-.7-.4-1.4-.4-2s.1-1.4.4-2V7.1H2A11 11 0 0 0 1 12c0 1.8.4 3.5 1.2 4.9L5.7 14Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2 7.1L5.7 10c.9-2.7 3.4-4.6 6.3-4.6Z" />
    </svg>
  );
}

/** Bouton « Continuer avec Google ». */
export function GoogleButton({ next }: { next?: string }) {
  return (
    <form action={googleSignInAction}>
      {next && <input type="hidden" name="suivant" value={next} />}
      <button
        type="submit"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-sable-fonce text-sm font-medium transition-colors hover:bg-creme"
      >
        <GoogleLogo />
        Continuer avec Google
      </button>
    </form>
  );
}

export function Separator() {
  return (
    <div className="my-6 flex items-center gap-4 text-xs uppercase tracking-[0.2em] text-taupe">
      <span className="h-px flex-1 bg-sable" />
      ou
      <span className="h-px flex-1 bg-sable" />
    </div>
  );
}
