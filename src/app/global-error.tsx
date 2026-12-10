"use client";

/** Dernier filet de sécurité si même la mise en page principale plante. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="fr">
      <title>Erreur</title>
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#f7f1ea", color: "#3b302a", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0, textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Georgia, serif", fontWeight: 500 }}>Le site rencontre un problème</h1>
          <p>Merci de réessayer dans quelques instants.</p>
          <button onClick={() => retry()} style={{ marginTop: 16, padding: "12px 24px", borderRadius: 999, border: 0, background: "#3b302a", color: "#fffdfa", cursor: "pointer" }}>
            Réessayer
          </button>
        </div>
      </body>
    </html>
  );
}
