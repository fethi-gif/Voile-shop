import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";

/** Affiche un texte Markdown avec le style de la boutique. */
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-boutique">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Liens internes → navigation Next.js ; liens externes → nouvel onglet
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
