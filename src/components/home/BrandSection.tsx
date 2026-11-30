"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"

interface BrandItem {
  id: string
  name: string
  slug: string
  logo?: string
}

export function BrandSection() {
  const [brands, setBrands] = useState<BrandItem[]>([])

  useEffect(() => {
    fetch("/api/brands")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setBrands(data)
      })
      .catch(() => {})
  }, [])

  if (brands.length === 0) return null

  return (
    <section className="py-12 sm:py-16 border-t">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold sm:text-3xl">Marcas que Confiamos</h2>
          <p className="mt-2 text-muted-foreground">
            Trabajamos con las mejores marcas del mercado
          </p>
        </div>

        <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${brand.slug}`}
              className="group flex items-center gap-3 px-5 py-3 rounded-xl border bg-card hover:border-primary/50 hover:bg-muted/60 transition-all"
            >
              {brand.logo && (
                <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded">
                  <Image
                    src={brand.logo}
                    alt={brand.name}
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
              )}
              <span className="text-base font-semibold text-muted-foreground group-hover:text-foreground transition-colors">
                {brand.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
