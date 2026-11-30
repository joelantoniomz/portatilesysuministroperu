import Link from "next/link"
import { ArrowLeft, Mail, Phone, MapPin, ShieldCheck, Truck, RotateCcw, HelpCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type InfoSlug =
  | "about"
  | "contact"
  | "blog"
  | "careers"
  | "help"
  | "shipping"
  | "returns"
  | "warranty"
  | "faq"
  | "terms"
  | "privacy"
  | "cookies"

interface InfoSection {
  heading: string
  body: string[]
}

interface InfoEntry {
  title: string
  subtitle: string
  sections: InfoSection[]
}

const INFO_PAGES: Record<InfoSlug, InfoEntry> = {
  about: {
    title: "Sobre Nosotros",
    subtitle: "Especialistas en hardware, laptops, impresoras y periféricos de computación",
    sections: [
      {
        heading: "Nuestra Historia",
        body: [
          "BasicTechShop nació con el objetivo de acercar tecnología de alto rendimiento y componentes originales a estudiantes, profesionales, empresas y gamers en todo el Perú.",
        ],
      },
      {
        heading: "Nuestro Compromiso",
        body: [
          "Trabajamos directamente con marcas líderes como ASUS, Lenovo, HP, Epson, NVIDIA, AMD, Logitech y Corsair, ofreciendo garantía oficial y asesoría técnica personalizada.",
        ],
      },
    ],
  },
  contact: {
    title: "Contacto",
    subtitle: "Estamos listos para ayudarte con tus compras, cotizaciones o soporte técnico",
    sections: [
      {
        heading: "Canales de Atención",
        body: [
          "Dirección: Av. Tecnología 123, Lima, Perú.",
          "Teléfono / WhatsApp: +51 999 888 777.",
          "Correo electrónico: info@basictechshop.com.",
          "Horario de atención: Lunes a Sábado de 9:00 am a 7:00 pm.",
        ],
      },
    ],
  },
  blog: {
    title: "Blog de Tecnología",
    subtitle: "Guías de compra, comparativas y novedades de hardware",
    sections: [
      {
        heading: "Cómo elegir tu laptop ideal para trabajo o gaming",
        body: [
          "Antes de elegir un equipo, define tu prioridad: para oficina y estudios basta un procesador Core i5 / Ryzen 5 con 16GB de RAM y SSD NVMe; para edición de video o gaming, busca tarjetas dedicadas RTX y pantallas de 144Hz o más.",
        ],
      },
      {
        heading: "Impresoras de tinta continua vs. láser",
        body: [
          "Si imprimes documentos a color o fotografías con frecuencia, los sistemas de tinta continua ofrecen el menor costo por página. Para alto volumen en blanco y negro, la tecnología láser destaca por su velocidad.",
        ],
      },
    ],
  },
  careers: {
    title: "Trabaja con Nosotros",
    subtitle: "Únete al equipo de BasicTechShop",
    sections: [
      {
        heading: "Oportunidades",
        body: [
          "Buscamos personas apasionadas por la tecnología en áreas de asesoría comercial, soporte técnico, logística y desarrollo web.",
          "Envíanos tu CV a info@basictechshop.com indicando el área de tu interés.",
        ],
      },
    ],
  },
  help: {
    title: "Centro de Ayuda",
    subtitle: "Resuelve tus dudas sobre pedidos, pagos y entregas",
    sections: [
      {
        heading: "¿Cómo realizar una compra?",
        body: [
          "1. Agrega los productos que necesites al carrito.",
          "2. En el checkout elige Envío a domicilio o Recojo en tienda.",
          "3. Selecciona tu método de pago (Mercado Pago, Stripe, Yape/Plin, Transferencia, PagoEfectivo o Pago en tienda) y confirma tu pedido.",
        ],
      },
      {
        heading: "Seguimiento de pedidos",
        body: [
          "Puedes ver el estado de todos tus pedidos en tiempo real desde la sección Mi Perfil → Mis Pedidos.",
        ],
      },
    ],
  },
  shipping: {
    title: "Envíos y Entregas",
    subtitle: "Cobertura a nivel nacional y recojo gratuito en tienda",
    sections: [
      {
        heading: "Tarifas y Tiempos",
        body: [
          "Envío gratis en pedidos mayores a S/ 200.00. Para compras menores, el costo estándar es de S/ 15.00.",
          "Lima Metropolitana: entrega estimada de 1 a 2 días hábiles. Provincias: 3 a 5 días hábiles mediante courier certificado.",
        ],
      },
      {
        heading: "Recojo en Tienda",
        body: [
          "Si estás en la misma ciudad, puedes elegir Recojo en Tienda sin costo adicional durante el checkout.",
        ],
      },
    ],
  },
  returns: {
    title: "Cambios y Devoluciones",
    subtitle: "Política transparente de devoluciones dentro de los 30 días",
    sections: [
      {
        heading: "Condiciones",
        body: [
          "Puedes solicitar el cambio o devolución de un producto dentro de los 30 días calendario posteriores a la entrega, siempre que conserve su empaque original, accesorios completos y comprobante de compra.",
          "Para iniciar una devolución, contáctanos indicando tu número de pedido.",
        ],
      },
    ],
  },
  warranty: {
    title: "Garantía",
    subtitle: "Respaldo oficial de marca en todos nuestros productos",
    sections: [
      {
        heading: "Cobertura",
        body: [
          "Todos los productos cuentan con 1 año de garantía por defectos de fábrica (o la garantía extendida oficial del fabricante según el modelo).",
          "La garantía no cubre daños ocasionados por golpes, humedad, sobrecargas eléctricas o manipulación indebida.",
        ],
      },
    ],
  },
  faq: {
    title: "Preguntas Frecuentes",
    subtitle: "Respuestas rápidas a las consultas más comunes",
    sections: [
      {
        heading: "¿Los precios incluyen IGV?",
        body: ["Sí, todos los precios publicados en BasicTechShop están expresados en soles (S/) e incluyen impuestos."],
      },
      {
        heading: "¿Qué métodos de pago aceptan?",
        body: [
          "Aceptamos tarjetas de crédito/débito vía Mercado Pago y Stripe, transferencias bancarias, billeteras digitales (Yape/Plin), PagoEfectivo y pago al recoger en tienda.",
        ],
      },
      {
        heading: "¿Cómo verifico mi pago por Yape o Transferencia?",
        body: [
          "Al finalizar el checkout ingresas el número de operación, la fecha/hora y opcionalmente adjuntas la captura del comprobante. Nuestro equipo valida el pago y actualiza el estado de tu pedido.",
        ],
      },
    ],
  },
  terms: {
    title: "Términos y Condiciones",
    subtitle: "Condiciones generales de uso y compra en BasicTechShop",
    sections: [
      {
        heading: "Uso del Sitio y Compras",
        body: [
          "Al realizar un pedido en BasicTechShop aceptas proporcionar información veraz de contacto y entrega. Los precios y stock se validan en tiempo real al momento de confirmar la orden.",
        ],
      },
    ],
  },
  privacy: {
    title: "Política de Privacidad",
    subtitle: "Protección de datos personales de nuestros clientes",
    sections: [
      {
        heading: "Tratamiento Seguro de Datos",
        body: [
          "Tus datos personales y direcciones de envío se utilizan exclusivamente para procesar tus pedidos y brindarte soporte. Nunca compartimos ni vendemos tu información a terceros.",
          "Los pagos con tarjeta son procesados directamente por pasarelas certificadas (Mercado Pago / Stripe); BasicTechShop nunca almacena números de tarjeta ni códigos CVV.",
        ],
      },
    ],
  },
  cookies: {
    title: "Política de Cookies",
    subtitle: "Uso de cookies esenciales y preferencias",
    sections: [
      {
        heading: "¿Qué cookies utilizamos?",
        body: [
          "Utilizamos cookies esenciales para mantener tu sesión iniciada de forma segura, recordar los productos de tu carrito de compras y guardar tu preferencia de tema (claro/oscuro).",
        ],
      },
    ],
  },
}

export function InfoPage({ slug }: { slug: InfoSlug }) {
  const page = INFO_PAGES[slug]

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 space-y-6">
      <Button variant="ghost" asChild className="-ml-2">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al Inicio
        </Link>
      </Button>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold">{page.title}</h1>
        <p className="text-muted-foreground">{page.subtitle}</p>
      </div>

      <div className="grid gap-4">
        {page.sections.map((sec) => (
          <Card key={sec.heading}>
            <CardHeader>
              <CardTitle className="text-lg">{sec.heading}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {sec.body.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      {slug === "contact" && (
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <Card>
            <CardContent className="flex items-center gap-3 pt-6 text-sm">
              <MapPin className="h-5 w-5 text-primary shrink-0" />
              <span>Av. Tecnología 123, Lima</span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 pt-6 text-sm">
              <Phone className="h-5 w-5 text-primary shrink-0" />
              <span>+51 999 888 777</span>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 pt-6 text-sm">
              <Mail className="h-5 w-5 text-primary shrink-0" />
              <span>info@basictechshop.com</span>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-4 pt-4">
        <Link href="/shipping" className="flex items-center gap-2 rounded-lg border p-3 text-xs hover:bg-muted/50">
          <Truck className="h-4 w-4 text-primary" />
          <span>Envíos y Entregas</span>
        </Link>
        <Link href="/returns" className="flex items-center gap-2 rounded-lg border p-3 text-xs hover:bg-muted/50">
          <RotateCcw className="h-4 w-4 text-primary" />
          <span>Devoluciones</span>
        </Link>
        <Link href="/warranty" className="flex items-center gap-2 rounded-lg border p-3 text-xs hover:bg-muted/50">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>Garantía</span>
        </Link>
        <Link href="/faq" className="flex items-center gap-2 rounded-lg border p-3 text-xs hover:bg-muted/50">
          <HelpCircle className="h-4 w-4 text-primary" />
          <span>Preguntas Frecuentes</span>
        </Link>
      </div>
    </div>
  )
}
