import type { AuthError } from "@supabase/supabase-js";

/** Traduit les erreurs de connexion Supabase en messages clairs, en français. */
export function authErrorMessage(error: AuthError | null | undefined): string {
  if (!error) return "Une erreur est survenue. Merci de réessayer.";
  switch (error.code) {
    case "invalid_credentials":
      return "Email ou mot de passe incorrect.";
    case "email_not_confirmed":
      return "Votre email n'est pas encore confirmé : cliquez sur le lien reçu par email (pensez aux courriers indésirables).";
    case "user_already_exists":
    case "email_exists":
      return "Un compte existe déjà avec cet email. Connectez-vous ou réinitialisez votre mot de passe.";
    case "weak_password":
      return "Ce mot de passe est trop simple. Choisissez-en un plus long ou plus varié.";
    case "same_password":
      return "Le nouveau mot de passe doit être différent de l'ancien.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Trop de tentatives en peu de temps. Merci de patienter quelques minutes.";
    case "otp_expired":
      return "Ce lien a expiré ou a déjà été utilisé. Demandez-en un nouveau.";
    case "signup_disabled":
      return "Les inscriptions sont temporairement fermées.";
    case "email_address_not_authorized":
      // Service d'email de test de Supabase : n'envoie qu'aux membres du projet (voir README)
      return "L'envoi d'emails n'est pas encore activé pour cette adresse. Merci de réessayer plus tard.";
    case "email_address_invalid":
      return "Cet email ne semble pas valide.";
    default:
      return "Une erreur est survenue. Merci de réessayer dans un instant.";
  }
}
