/** Types des tables de la base de données (voir supabase/migrations). */

export type Profile = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  role: "client" | "admin";
  newsletter_opt_in: boolean;
  cart_reminder_opt_in: boolean;
  review_request_opt_in: boolean;
  created_at: string;
  updated_at: string;
};

export type Address = {
  id: string;
  user_id: string;
  label: string | null;
  first_name: string;
  last_name: string;
  line1: string;
  line2: string | null;
  postal_code: string;
  city: string;
  country: "FR";
  phone: string | null;
  is_default: boolean;
  created_at: string;
};

export type OrderStatus =
  | "en_attente_paiement"
  | "payee"
  | "en_preparation"
  | "expediee"
  | "livree"
  | "annulee"
  | "remboursee"
  | "partiellement_remboursee";

export type Order = {
  id: string;
  order_number: string;
  status: OrderStatus;
  total_cents: number;
  tracking_number: string | null;
  tracking_url: string | null;
  created_at: string;
};

/** Résultat standard d'un formulaire traité par une Server Action. */
export type FormState = {
  ok?: boolean;
  message?: string;
  /** Erreurs par champ, affichées sous chaque champ. */
  errors?: Record<string, string>;
  /** Valeurs saisies, renvoyées pour ne pas vider le formulaire en cas d'erreur. */
  values?: Record<string, string>;
} | null;
