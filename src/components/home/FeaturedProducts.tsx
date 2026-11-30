"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, ShoppingCart, Star, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ProductCard } from "@/components/products/ProductCard"
import { useProductsStore } from "@/stores/products-store"
import { useCartStore } from "@/stores/cart-store"

function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="rounded-xl border bg-card p-3">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}

export function FeaturedProducts() {
  const { products, loading, fetchProducts } = useProductsStore()
  const addItem = useCartStore((state) => state.addItem)
  const [secondsLeft, setSecondsLeft] = useState(7 * 3600 + 45 * 60 + 32)
  const [flashMeta, setFlashMeta] = useState({
    title: "Ofertas Flash",
    cta: "Ver Ofertas",
    href: "/products?featured=true",
  })

  useEffect(() => {
    fetchProducts()
    fetch("/api/store/config")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.homePromos) {
          setFlashMeta({
            title: data.homePromos.flashTitle || "Ofertas Flash",
            cta: data.homePromos.flashCta || "Ver Ofertas",
            href: data.homePromos.flashHref || "/products?featured=true",
          })
        }
      })
      .catch(() => {})
  }, [fetchProducts])

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 7 * 3600 + 45 * 60 + 32))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0")
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0")
  const secs = String(secondsLeft % 60).padStart(2, "0")

  const flashProducts = products.slice(0, 5)
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4)
  const fallbackNew = newArrivals.length > 0 ? newArrivals : products.slice(0, 4)
  const spotlightProduct = fallbackNew[0]
  const bestSellers = products.slice(0, 5)

  return (
    <>
      {/* 1. Flash Deals */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary fill-primary" />
                <h2 className="text-2xl font-bold tracking-tight">{flashMeta.title}</h2>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-sm font-bold">
                <span className="rounded-md bg-zinc-950 px-2 py-1 text-white">
                  {hrs}
                </span>
                <span>:</span>
                <span className="rounded-md bg-zinc-950 px-2 py-1 text-white">
                  {mins}
                </span>
                <span>:</span>
                <span className="rounded-md bg-zinc-950 px-2 py-1 text-white">
                  {secs}
                </span>
              </div>
            </div>

            <Link
              href={flashMeta.href}
              className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              {flashMeta.cta} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <ProductsSkeleton />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {flashProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. New Arrivals */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Nuevos Ingresos</h2>
            <Link
              href="/products?isNew=true"
              className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Ver Todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-6">
            {/* Dark Spotlight Card (2 cols) */}
            {spotlightProduct && (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-violet-950 p-6 text-white lg:col-span-2 flex flex-col justify-between min-h-[280px]">
                <div className="space-y-2 z-10">
                  <span className="inline-block rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Recién Llegado
                  </span>
                  <h3 className="text-xl font-bold leading-snug">
                    {spotlightProduct.name}
                  </h3>
                  <p className="text-xs text-zinc-300 line-clamp-2">
                    {spotlightProduct.description}
                  </p>
                </div>

                <div className="relative my-4 h-32 w-full">
                  {spotlightProduct.images?.[0] && (
                    <Image
                      src={spotlightProduct.images[0]}
                      alt={spotlightProduct.name}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  )}
                </div>

                <div className="flex items-center justify-between z-10">
                  <span className="text-xl font-bold">
                    S/ {spotlightProduct.price.toFixed(2)}
                  </span>
                  <Button
                    asChild
                    size="sm"
                    className="rounded-full bg-white text-zinc-950 hover:bg-zinc-200"
                  >
                    <Link href={`/products/${spotlightProduct.slug}`}>
                      Explorar <ArrowRight className="ml-1 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            )}

            {/* 4 Product Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-4">
              {fallbackNew.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Best Sellers (Dark Section) */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="rounded-2xl bg-zinc-950 p-6 sm:p-8 text-white">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold tracking-tight">Más Vendidos</h2>
              <Link
                href="/products"
                className="flex items-center gap-1 text-sm font-medium text-zinc-300 hover:text-white"
              >
                Ver Todos <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {bestSellers.map((product, idx) => (
                <div
                  key={product.id}
                  className="group flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 transition-all hover:border-violet-500/60"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-black text-zinc-700 group-hover:text-violet-400 transition-colors">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="rounded bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300">
                        TOP
                      </span>
                    </div>

                    <Link href={`/products/${product.slug}`}>
                      <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-lg bg-zinc-800/60 p-2">
                        {product.images?.[0] && (
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            className="object-contain transition-transform group-hover:scale-105"
                            unoptimized
                          />
                        )}
                      </div>
                      <h3 className="mt-3 text-sm font-semibold text-white line-clamp-2 hover:text-violet-300">
                        {product.name}
                      </h3>
                    </Link>
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-base font-bold text-white">
                        S/ {product.price.toFixed(2)}
                      </p>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span>{product.rating || 4.9}</span>
                      </div>
                    </div>
                    <Button
                      size="icon"
                      onClick={() => addItem(product)}
                      className="h-8 w-8 rounded-lg bg-primary text-white hover:bg-primary/90"
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
