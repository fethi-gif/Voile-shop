/**
 * Variables d'environnement publiques, vérifiées au démarrage.
 * Si une valeur manque, le message d'erreur indique quoi faire.
 */
function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `La variable ${name} est manquante. Copiez .env.example en .env.local et remplissez-la (voir README).`,
    );
  }
  return value;
}

export const env = {
  supabaseUrl: required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabasePublishableKey: required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ),
};
