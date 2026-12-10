import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "./form";

export const metadata: Metadata = { title: "Mot de passe oublié", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-center text-3xl sm:text-4xl">Mot de passe oublié</h1>
      <p className="mt-2 mb-8 text-center text-sm text-taupe">
        Indiquez votre email : nous vous enverrons un lien pour en choisir un nouveau.
      </p>
      <ForgotPasswordForm />
      <p className="mt-8 text-center text-sm">
        <Link href="/connexion" className="text-rose-fonce underline underline-offset-4">
          Retour à la connexion
        </Link>
      </p>
    </>
  );
}
