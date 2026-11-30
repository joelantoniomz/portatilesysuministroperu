import Link from "next/link"
import { Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from "lucide-react"

const footerLinks = {
  tienda: [
    { name: "Todos los Productos", href: "/products" },
    { name: "Destacados", href: "/products?featured=true" },
    { name: "Nuevos Ingresos", href: "/products?isNew=true" },
    { name: "Computadoras", href: "/products?category=computadoras" },
    { name: "Monitores", href: "/products?category=monitores" },
  ],
  ayuda: [
    { name: "Centro de Ayuda", href: "/help" },
    { name: "Envíos y Entregas", href: "/shipping" },
    { name: "Devoluciones", href: "/returns" },
    { name: "Garantía", href: "/warranty" },
    { name: "Preguntas Frecuentes", href: "/faq" },
  ],
  empresa: [
    { name: "Sobre Nosotros", href: "/about" },
    { name: "Contacto", href: "/contact" },
    { name: "Blog", href: "/blog" },
    { name: "Trabaja con Nosotros", href: "/careers" },
  ],
  legal: [
    { name: "Términos y Condiciones", href: "/terms" },
    { name: "Política de Privacidad", href: "/privacy" },
    { name: "Cookies", href: "/cookies" },
  ],
}

export function Footer() {
  return (
    <footer className="bg-zinc-950 text-zinc-400">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
                <span className="text-sm font-bold text-primary-foreground">BT</span>
              </div>
              <span className="text-xl font-bold text-white">BasicTechShop</span>
            </Link>
            <p className="text-sm text-zinc-400 max-w-xs">
              Tu tienda de tecnología de confianza. Hardware, laptops, impresoras y periféricos originales con garantía.
            </p>
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Av. Tecnología 123, Lima, Perú
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-primary" />
                +51 999 888 777
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-primary" />
                info@basictechshop.com
              </p>
            </div>
            <div className="flex gap-3 pt-1">
              <Link href="/contact" className="rounded-full bg-zinc-900 p-2 hover:bg-primary hover:text-white transition-colors">
                <Facebook className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="rounded-full bg-zinc-900 p-2 hover:bg-primary hover:text-white transition-colors">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="rounded-full bg-zinc-900 p-2 hover:bg-primary hover:text-white transition-colors">
                <Instagram className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="rounded-full bg-zinc-900 p-2 hover:bg-primary hover:text-white transition-colors">
                <Youtube className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Tienda */}
          <div>
            <h3 className="font-semibold text-white">Tienda</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.tienda.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ayuda */}
          <div>
            <h3 className="font-semibold text-white">Servicio al Cliente</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.ayuda.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Empresa */}
          <div>
            <h3 className="font-semibold text-white">Empresa</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.empresa.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="hover:text-white transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Pagos */}
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-white">Legal</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {footerLinks.legal.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="hover:text-white transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Aceptamos
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="rounded bg-zinc-900 px-2 py-1 text-white border border-zinc-800">VISA</span>
                <span className="rounded bg-zinc-900 px-2 py-1 text-white border border-zinc-800">MC</span>
                <span className="rounded bg-zinc-900 px-2 py-1 text-sky-400 border border-zinc-800">MercadoPago</span>
                <span className="rounded bg-zinc-900 px-2 py-1 text-purple-400 border border-zinc-800">Yape</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-zinc-800 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} BasicTechShop. Todos los derechos reservados.</p>
          <p>Envíos con Olva Courier, Shalom y recojo en tienda.</p>
        </div>
      </div>
    </footer>
  )
}
