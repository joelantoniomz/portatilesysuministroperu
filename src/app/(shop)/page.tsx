import { HeroBanner } from "@/components/home/HeroBanner"
import { CategoryGrid } from "@/components/home/CategoryGrid"
import { PromoBentoGrid } from "@/components/home/PromoBentoGrid"
import { FeaturedProducts } from "@/components/home/FeaturedProducts"
import { BrandSection } from "@/components/home/BrandSection"
import { TrustAndNewsletter } from "@/components/home/TrustAndNewsletter"

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <CategoryGrid />
      <PromoBentoGrid />
      <FeaturedProducts />
      <BrandSection />
      <TrustAndNewsletter />
    </>
  )
}
