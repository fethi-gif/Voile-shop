import type { Metadata } from "next";
import { Suspense } from "react";
import { Download } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { AccountCard, AccountHeading, AccountSkeleton } from "../ui";
import { DeleteAccountForm, PreferencesForm } from "./forms";

export const metadata: Metadata = { title: "Paramètres du compte", robots: { index: false } };

export default function SettingsPage() {
  return (
    <>
      <AccountHeading title="Paramètres du compte" description="Vos préférences d'emails et vos données personnelles." />
      <Suspense fallback={<AccountSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const user = await requireUser("/compte/parametres");
  return (
    <div className="space-y-6">
      <AccountCard title="Emails & notifications">
        <PreferencesForm profile={user.profile} />
      </AccountCard>

      <AccountCard title="Mes données">
        <p className="mb-4 text-sm leading-6 text-taupe">
          Téléchargez une copie de toutes les données que nous conservons sur vous (profil, adresses, commandes,
          favoris), au format JSON.
        </p>
        {/* Lien classique (pas de navigation Next.js) pour déclencher le téléchargement */}
        <a
          href="/compte/export"
          download
          className="inline-flex h-11 items-center gap-2 rounded-full border border-encre px-6 text-sm font-medium hover:bg-encre hover:text-blanc"
        >
          <Download className="size-4" /> Exporter mes données
        </a>
      </AccountCard>

      <AccountCard title="Supprimer mon compte">
        <DeleteAccountForm />
      </AccountCard>
    </div>
  );
}
