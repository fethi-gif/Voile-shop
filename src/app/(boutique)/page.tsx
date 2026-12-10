import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { Reassurance } from "@/components/home/reassurance";
import { Social } from "@/components/home/social";
import { Story } from "@/components/home/story";

/**
 * Page d'accueil.
 * Seront ajoutés au fil des phases : Nouveautés et Best-sellers (phase 3),
 * Avis clientes et inscription à la newsletter (phase 7).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Reassurance />
      <Categories />
      <Story />
      <Social />
    </>
  );
}
