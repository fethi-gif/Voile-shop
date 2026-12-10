import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { AccountCard, AccountHeading, AccountSkeleton } from "../ui";
import { EmailForm, PasswordForm, ProfileForm } from "./forms";

export const metadata: Metadata = { title: "Mon profil", robots: { index: false } };

export default function ProfilePage(props: PageProps<"/compte/profil">) {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <ProfileContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function ProfileContent({ searchParams }: Pick<PageProps<"/compte/profil">, "searchParams">) {
  const user = await requireUser("/compte/profil");
  const params = await searchParams;
  const firstName = user.profile?.first_name;

  return (
    <>
      <AccountHeading
        title={firstName ? `Bonjour ${firstName}` : "Mon profil"}
        description="Vos informations personnelles et vos identifiants de connexion."
      />
      {params.bienvenue && (
        <p role="status" className="mb-6 rounded-xl bg-rose-pale px-4 py-3 text-sm">
          Bienvenue ! Votre compte est créé. Vous pouvez compléter vos informations ci-dessous.
        </p>
      )}
      {params.mdp && (
        <p role="status" className="mb-6 rounded-xl bg-succes/10 px-4 py-3 text-sm text-succes">
          Votre nouveau mot de passe est enregistré.
        </p>
      )}
      <div className="space-y-6">
        <AccountCard title="Informations personnelles">
          <ProfileForm profile={user.profile} />
        </AccountCard>
        <AccountCard title="Email">
          <EmailForm email={user.email} />
        </AccountCard>
        <AccountCard title="Mot de passe">
          <PasswordForm />
        </AccountCard>
      </div>
    </>
  );
}
