import { getCurrentUser } from "@/lib/auth";
import { AccountMenu } from "./account-menu";

/** Lit la session côté serveur puis affiche le menu du compte adapté. */
export async function AccountMenuServer() {
  const user = await getCurrentUser();
  return (
    <AccountMenu
      user={user ? { firstName: user.profile?.first_name ?? null, isAdmin: user.profile?.role === "admin" } : null}
    />
  );
}
