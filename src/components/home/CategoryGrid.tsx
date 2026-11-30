"use client"

import { useEffect } from "react"
import Link from "next/link"
import {
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  HardDrive,
  Cpu,
  Gamepad2,
  Package,
  Laptop,
  Printer,
  LayoutGrid,
} from "lucide-react"
import { useProductsStore } from "@/stores/products-store"
import { Skeleton } from "@/components/ui/skeleton"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
  HardDrive,
  Cpu,
  Gamepad2,
  Package,
  Laptop,
  Printer,
}

export function CategoryGrid() {
  const { categories, fetchCategories } = useProductsStore()

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return (
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.length === 0
            ? Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-xl" />
              ))
            : categories.slice(0, 7).map((category) => {
                const Icon = iconMap[category.icon] || Package
                return (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border bg-card p-4 text-center transition-all hover:border-primary hover:shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted/70 text-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold line-clamp-1">
                      {category.name}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {category.productCount} items
                    </span>
                  </Link>
                )
              })}

          <Link
            href="/products"
            className="flex flex-col items-center justify-center gap-2 rounded-xl bg-zinc-950 p-4 text-center text-white transition-all hover:bg-primary"
          >
            <LayoutGrid className="h-6 w-6" />
            <span className="text-xs font-semibold leading-tight">
              Ver Todas las Categorías
            </span>
          </Link>
        </div>
      </div>
    </section>
  )
}
