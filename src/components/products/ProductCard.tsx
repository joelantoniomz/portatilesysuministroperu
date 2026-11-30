"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Heart, ShoppingCart, Star, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Product } from "@/types"
import { useCartStore } from "@/stores/cart-store"

interface ProductCardProps {
  product: Product
}

const PLACEHOLDER_IMAGE =
  "https://images.unsplash.com/photo-1629429408209-1f912961dbd8?w=400&h=400&fit=crop"

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem)
  const [added, setAdded] = useState(false)

  const hasDiscount =
    product.originalPrice && product.originalPrice > product.price
  const discountPercent = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) * 100
      )
    : 0

  const productImage = product.images?.[0] || PLACEHOLDER_IMAGE

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <Card className="group flex flex-col justify-between overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted/30 p-3">
        {/* Badges */}
        <div className="absolute left-2.5 top-2.5 z-10 flex flex-col gap-1">
          {hasDiscount && (
            <Badge className="rounded-md bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-500">
              -{discountPercent}%
            </Badge>
          )}
          {product.isNew && (
            <Badge className="rounded-md bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
              NEW
            </Badge>
          )}
        </div>

        {/* Favorite Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 z-10 h-8 w-8 rounded-full bg-background/80 opacity-0 transition-opacity group-hover:opacity-100"
        >
          <Heart className="h-4 w-4" />
          <span className="sr-only">Favoritos</span>
        </Button>

        {/* Image */}
        <Link href={`/products/${product.slug}`} className="block h-full w-full">
          <div className="relative h-full w-full">
            <Image
              src={productImage}
              alt={product.name}
              fill
              className="object-contain transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
              unoptimized
            />
          </div>
        </Link>
      </div>

      <CardContent className="flex flex-1 flex-col justify-between p-3.5 pt-2">
        <div>
          <p className="text-[11px] font-medium text-muted-foreground">
            {product.brand}
          </p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-0.5 text-sm font-semibold leading-snug line-clamp-2 hover:text-primary transition-colors">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-foreground">
                S/ {product.price.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  S/ {product.originalPrice!.toFixed(2)}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center gap-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3 w-3 ${
                      s <= Math.round(product.rating || 4.5)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground">
                ({product.rating || 4.8})
              </span>
            </div>
          </div>

          <Button
            size="icon"
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className={`h-9 w-9 shrink-0 rounded-lg ${
              added
                ? "bg-green-600 hover:bg-green-600 text-white"
                : "bg-primary hover:bg-primary/90 text-primary-foreground"
            }`}
            title="Agregar al carrito"
          >
            {added ? (
              <Check className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
