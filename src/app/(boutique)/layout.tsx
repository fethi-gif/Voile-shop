import { CartDrawer } from "@/components/cart/cart-drawer";
import { CookieBanner } from "@/components/layout/cookie-banner";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

/** Mise en page de toute la partie publique (clientes). */
export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-full focus:bg-encre focus:px-4 focus:py-2 focus:text-blanc"
      >
        Aller au contenu
      </a>
      <Header />
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer />
      <CookieBanner />
      <CartDrawer />
    </>
  );
}
