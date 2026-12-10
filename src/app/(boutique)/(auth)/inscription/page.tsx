import type { Metadata } from "next";
import Link from "next/link";
import { GoogleButton, Separator } from "../google-button";
import { SignUpForm } from "./signup-form";

export const metadata: Metadata = { title: "Créer un compte", robots: { index: false } };

export default function SignUpPage() {
  return (
    <>
      <h1 className="text-center text-3xl sm:text-4xl">Créer un compte</h1>
      <p className="mt-2 mb-8 text-center text-sm text-taupe">
        Suivez vos commandes, enregistrez vos adresses et vos voiles préférés.
      </p>
      <GoogleButton next="/compte/profil?bienvenue=1" />
      <Separator />
      <SignUpForm />
      <p className="mt-8 text-center text-sm text-taupe">
        Déjà un compte ?{" "}
        <Link href="/connexion" className="font-medium text-rose-fonce underline underline-offset-4">
          Se connecter
        </Link>
      </p>
    </>
  );
}
