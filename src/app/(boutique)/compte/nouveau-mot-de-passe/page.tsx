import type { Metadata } from "next";
import { AccountHeading } from "../ui";
import { NewPasswordForm } from "./form";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

/** Page atteinte depuis l'email « mot de passe oublié » (la session est déjà ouverte). */
export default function NewPasswordPage() {
  return (
    <>
      <AccountHeading title="Choisissez un nouveau mot de passe" />
      <NewPasswordForm />
    </>
  );
}
