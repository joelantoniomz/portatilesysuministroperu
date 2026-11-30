"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"
import Autoplay from "embla-carousel-autoplay"
import { ArrowRight, Truck, ShieldCheck, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

interface Slide {
  id: string | number
  badge: string
  title: string
  subtitle: string
  description: string
  cta: string
  href: string
  gradient: string
  image: string
}

const fallbackSlides: Slide[] = [
  {
    id: 1,
    badge: "NUEVO LANZAMIENTO",
    title: "Tecnología del Futuro",
    subtitle: "Hoy.",
    description:
      "Explora lo último en laptops, componentes de alto rendimiento y periféricos profesionales.",
    cta: "Comprar Ahora",
    href: "/products",
    gradient: "from-violet-950 via-zinc-950 to-black",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800",
  },
]

export function HeroBanner() {
  const [slides, setSlides] = React.useState<Slide[]>(fallbackSlides)
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)

  const plugin = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: true })
  )

  React.useEffect(() => {
    fetch("/api/store/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.slides && data.slides.length > 0) {
          setSlides(data.slides)
        }
      })
      .catch(() => {})
  }, [])

  React.useEffect(() => {
    if (!api) return
    setCurrent(api.selectedScrollSnap())
    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  return (
    <section className="pt-4 pb-2">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-2xl bg-zinc-950 text-white shadow-xl">
          <Carousel
            setApi={setApi}
            plugins={[plugin.current]}
            className="w-full"
            opts={{ loop: true }}
          >
            <CarouselContent>
              {slides.map((slide, index) => (
                <CarouselItem key={slide.id}>
                  <div className="relative px-6 py-10 sm:px-12 sm:py-14 lg:px-16 lg:py-16">
                    {/* Neon Violet Glow */}
                    <div className="pointer-events-none absolute -right-10 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-violet-600/35 blur-3xl" />
                    <div className="pointer-events-none absolute left-1/3 top-0 h-56 w-56 rounded-full bg-purple-700/20 blur-3xl" />

                    <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
                      {/* Left Text */}
                      <div className="space-y-5 text-center lg:text-left">
                        <span className="inline-block rounded-full bg-primary/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
                          {slide.badge}
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
                          {slide.title}
                          {slide.subtitle && (
                            <span className="block text-violet-400">
                              {slide.subtitle}
                            </span>
                          )}
                        </h1>
                        {slide.description && (
                          <p className="mx-auto max-w-md text-sm text-zinc-300 sm:text-base lg:mx-0">
                            {slide.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
                          <Button
                            asChild
                            size="lg"
                            className="rounded-full bg-primary px-7 text-white hover:bg-primary/90"
                          >
                            <Link href={slide.href || "/products"}>
                              {slide.cta || "Comprar Ahora"}
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="rounded-full border-zinc-700 bg-transparent text-white hover:bg-zinc-900"
                          >
                            <Link href="/products">Ver Catálogo</Link>
                          </Button>
                        </div>
                      </div>

                      {/* Right Image */}
                      <div className="relative mx-auto h-56 w-full max-w-md sm:h-72 lg:h-80">
                        <div className="absolute inset-4 rounded-full border border-violet-500/30 shadow-[0_0_50px_rgba(124,58,237,0.35)]" />
                        <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60">
                          <Image
                            src={slide.image}
                            alt={slide.title}
                            fill
                            className="object-cover"
                            priority={index === 0}
                            unoptimized
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-3 hidden sm:flex bg-white/90 text-zinc-900 border-0 hover:bg-white" />
            <CarouselNext className="right-3 hidden sm:flex bg-white/90 text-zinc-900 border-0 hover:bg-white" />
          </Carousel>

          {/* Bottom Trust Bar & Slide Counter */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-black/40 px-6 py-3.5 text-xs text-zinc-300 sm:px-12">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-violet-400" />
                <span>Envío Gratis +S/ 200</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-violet-400" />
                <span>Pago 100% Seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-violet-400" />
                <span>Devolución 30 días</span>
              </div>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
              <span className="text-white font-semibold">
                {String(current + 1).padStart(2, "0")}
              </span>
              <span className="h-[2px] w-8 bg-violet-500 inline-block" />
              <span>{String(slides.length).padStart(2, "0")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
