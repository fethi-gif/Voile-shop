import { Container } from "@/components/ui/container";

/** Mise en page des pages de connexion / inscription : une carte centrée. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-creme py-10 sm:py-16">
      <Container className="max-w-lg">
        <div className="rounded-3xl bg-blanc px-5 py-8 shadow-sm shadow-encre/5 sm:px-10 sm:py-10">{children}</div>
      </Container>
    </div>
  );
}
