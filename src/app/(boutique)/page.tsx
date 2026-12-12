import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { ProductSection } from "@/components/home/product-section";
import { Reassurance } from "@/components/home/reassurance";
import { Social } from "@/components/home/social";
import { Story } from "@/components/home/story";

/**
 * Page d'accueil.
 * À venir : avis clientes et inscription à la newsletter (phase 7).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Reassurance />
      <ProductSection kind="nouveautes" />
      <Categories />
      <ProductSection kind="best-sellers" className="bg-creme py-16 sm:py-24" />
      <Story />
      <Social />
    </>
  );
}
