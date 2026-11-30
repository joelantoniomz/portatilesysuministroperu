"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PromoCardData {
  badge?: string
  title: string
  description: string
  cta: string
  href: string
  image: string
}

interface HomePromosData {
  card1: PromoCardData
  card2: PromoCardData
  card3: PromoCardData
  card4: PromoCardData
}

const DEFAULT_CARDS: HomePromosData = {
  card1: {
    badge: "Oferta Limitada",
    title: "Laptops & Ultrabooks",
    description: "Máximo rendimiento para trabajo y estudio.",
    cta: "Ver Laptops",
    href: "/products?category=computadoras",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600",
  },
  card2: {
    badge: "Mega Oferta",
    title: "Hasta 40% OFF en Audio y Gaming",
    description: "En productos seleccionados de tienda.",
    cta: "Ver Ofertas",
    href: "/products?featured=true",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  },
  card3: {
    title: "Sonido que te Mueve",
    description: "Audio premium para cada momento.",
    cta: "Ver Audio",
    href: "/products?category=audifonos",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400",
  },
  card4: {
    title: "Monitores & Setup Pro",
    description: "Alta precisión y fluidez visual.",
    cta: "Ver Monitores",
    href: "/products?category=monitores",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
  },
}

export function PromoBentoGrid() {
  const [promos, setPromos] = useState<HomePromosData>(DEFAULT_CARDS)

  useEffect(() => {
    fetch("/api/store/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.homePromos) {
          setPromos({
            card1: data.homePromos.card1 || DEFAULT_CARDS.card1,
            card2: data.homePromos.card2 || DEFAULT_CARDS.card2,
            card3: data.homePromos.card3 || DEFAULT_CARDS.card3,
            card4: data.homePromos.card4 || DEFAULT_CARDS.card4,
          })
        }
      })
      .catch(() => {})
  }, [])

  return (
    <section className="py-4">
      <div className="container mx-auto px-4">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Card 1: Dark Promo */}
          <div className="relative overflow-hidden rounded-2xl bg-zinc-950 p-6 text-white lg:col-span-4 flex flex-col justify-between min-h-[290px]">
            <div className="relative z-10 space-y-2 max-w-[230px]">
              {promos.card1.badge && (
                <span className="inline-block rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
                  {promos.card1.badge}
                </span>
              )}
              <h3 className="text-2xl font-bold leading-tight">
                {promos.card1.title}
              </h3>
              <p className="text-xs text-zinc-400">{promos.card1.description}</p>
              <div className="pt-2">
                <Button
                  asChild
                  size="sm"
                  className="rounded-full bg-white text-zinc-950 hover:bg-zinc-200"
                >
                  <Link href={promos.card1.href || "/products"}>
                    {promos.card1.cta || "Ver más"}
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative mt-4 h-36 w-full">
              {promos.card1.image && (
                <Image
                  src={promos.card1.image}
                  alt={promos.card1.title}
                  fill
                  className="object-contain object-right-bottom"
                  unoptimized
                />
              )}
            </div>
          </div>

          {/* Card 2: Electric Violet Mega Deal */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-700 to-purple-800 p-6 text-white lg:col-span-4 flex flex-col justify-between min-h-[290px]">
            <div className="relative z-10 space-y-2 max-w-[220px]">
              {promos.card2.badge && (
                <span className="inline-block rounded bg-black/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                  {promos.card2.badge}
                </span>
              )}
              <h3 className="text-2xl font-bold leading-tight">
                {promos.card2.title}
              </h3>
              <p className="text-xs text-violet-100">{promos.card2.description}</p>
              <div className="pt-2">
                <Button
                  asChild
                  size="sm"
                  className="rounded-full bg-white text-violet-900 hover:bg-violet-50"
                >
                  <Link href={promos.card2.href || "/products"}>
                    {promos.card2.cta || "Ver Ofertas"}
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative mt-4 h-36 w-full">
              {promos.card2.image && (
                <Image
                  src={promos.card2.image}
                  alt={promos.card2.title}
                  fill
                  className="object-contain object-right-bottom"
                  unoptimized
                />
              )}
            </div>
          </div>

          {/* Right Column: Two Stacked Pastel Cards */}
          <div className="grid gap-4 lg:col-span-4">
            <div className="relative flex items-center justify-between overflow-hidden rounded-2xl bg-sky-50 dark:bg-sky-950/40 p-5 border">
              <div className="z-10 space-y-2 max-w-[180px]">
                <h3 className="text-lg font-bold leading-snug">
                  {promos.card3.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {promos.card3.description}
                </p>
                <Button asChild variant="outline" size="sm" className="rounded-full h-7 text-xs">
                  <Link href={promos.card3.href || "/products"}>
                    {promos.card3.cta || "Ver más"} <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
              <div className="relative h-24 w-28 shrink-0">
                {promos.card3.image && (
                  <Image
                    src={promos.card3.image}
                    alt={promos.card3.title}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                )}
              </div>
            </div>

            <div className="relative flex items-center justify-between overflow-hidden rounded-2xl bg-lime-100/75 dark:bg-lime-950/30 p-5 border">
              <div className="z-10 space-y-2 max-w-[180px]">
                <h3 className="text-lg font-bold leading-snug">
                  {promos.card4.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {promos.card4.description}
                </p>
                <Button asChild variant="outline" size="sm" className="rounded-full h-7 text-xs">
                  <Link href={promos.card4.href || "/products"}>
                    {promos.card4.cta || "Ver más"} <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
              <div className="relative h-24 w-28 shrink-0">
                {promos.card4.image && (
                  <Image
                    src={promos.card4.image}
                    alt={promos.card4.title}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
