"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  Award,
  Mail,
  Users,
  Package,
  ThumbsUp,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const TRUST_ITEMS = [
  {
    icon: ShieldCheck,
    title: "Pago 100% Seguro",
    desc: "Transacciones cifradas con Mercado Pago, Stripe y Yape.",
    href: "/help",
  },
  {
    icon: Truck,
    title: "Envío Rápido",
    desc: "Envíos a todo el país con Olva Courier y Shalom.",
    href: "/shipping",
  },
  {
    icon: RotateCcw,
    title: "30 Días Devolución",
    desc: "Cambios y devoluciones simples y transparentes.",
    href: "/returns",
  },
  {
    icon: Headphones,
    title: "Soporte 24/7",
    desc: "Asesoría técnica antes y después de tu compra.",
    href: "/contact",
  },
  {
    icon: Award,
    title: "Garantía Oficial",
    desc: "Productos 100% originales con garantía de fábrica.",
    href: "/warranty",
  },
]

export function TrustAndNewsletter() {
  const [email, setEmail] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [subscribedMsg, setSubscribedMsg] = useState<string | null>(null)

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
      const data = await res.json()
      setSubscribedMsg(
        data.message || "¡Gracias por suscribirte! Pronto recibirás nuestras ofertas."
      )
      setEmail("")
    } catch {
      setSubscribedMsg("No se pudo enviar en este momento. Intenta más tarde.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* 5 Trust Pillars */}
      <section className="py-10">
        <div className="container mx-auto px-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TRUST_ITEMS.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group flex flex-col gap-2 rounded-xl border bg-card p-5 transition-all hover:border-primary/50 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-sm">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials + Join Club + Metrics */}
      <section className="pb-14 pt-4">
        <div className="container mx-auto px-4">
          <div className="grid gap-4 lg:grid-cols-12">
            {/* Testimonial */}
            <div className="rounded-2xl border bg-card p-6 lg:col-span-3 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Lo que dicen nuestros clientes
                </p>
                <p className="text-sm text-muted-foreground italic leading-relaxed">
                  &ldquo;BasicTechShop tiene la mejor selección de laptops y periféricos. Envío rápido por Olva y excelente atención.&rdquo;
                </p>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                  JP
                </div>
                <div>
                  <p className="text-sm font-semibold">Juan Pérez</p>
                  <p className="text-xs text-muted-foreground">Comprador Verificado</p>
                </div>
              </div>
            </div>

            {/* Join Club Dark Card */}
            <div className="relative overflow-hidden rounded-2xl bg-zinc-950 p-6 sm:p-8 text-white lg:col-span-6 flex flex-col justify-between">
              <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-violet-600/30 blur-2xl" />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-2 max-w-md">
                  <h3 className="text-2xl font-bold">Únete al Club BasicTechShop</h3>
                  <p className="text-sm text-zinc-400">
                    Recibe ofertas exclusivas, lanzamientos y novedades directo en tu correo.
                  </p>
                </div>
                <Mail className="hidden sm:block h-10 w-10 text-violet-400 shrink-0" />
              </div>

              <div className="relative z-10 mt-6">
                {subscribedMsg ? (
                  <div className="flex items-center gap-2 rounded-full bg-green-500/20 px-4 py-2.5 text-sm text-green-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{subscribedMsg}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="email"
                      required
                      placeholder="Ingresa tu correo electrónico"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded-full border-zinc-700 bg-zinc-900 text-white placeholder:text-zinc-500"
                    />
                    <Button
                      type="submit"
                      disabled={submitting}
                      className="rounded-full bg-primary px-6 text-white hover:bg-primary/90 shrink-0"
                    >
                      {submitting ? "Enviando..." : "Suscribirme"}
                    </Button>
                  </form>
                )}
              </div>
            </div>

            {/* Metrics */}
            <div className="rounded-2xl border bg-card p-6 lg:col-span-3 flex flex-col justify-center gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold">10K+</p>
                  <p className="text-xs text-muted-foreground">Clientes Felices</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Package className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold">500+</p>
                  <p className="text-xs text-muted-foreground">Productos Tech</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ThumbsUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-lg font-bold">99%</p>
                  <p className="text-xs text-muted-foreground">Tasa de Satisfacción</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
