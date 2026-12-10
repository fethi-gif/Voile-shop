import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <>
      <h1 className="text-center text-3xl sm:text-4xl">Bon retour parmi nous</h1>
      <p className="mt-2 mb-8 text-center text-sm text-taupe">
        Connectez-vous pour suivre vos commandes et retrouver vos favoris.
      </p>
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-8 text-center text-sm text-taupe">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-medium text-rose-fonce underline underline-offset-4">
          Créer un compte
        </Link>
      </p>
    </>
  );
}
