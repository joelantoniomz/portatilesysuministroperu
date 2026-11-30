"use client"

import { useState } from "react"
import { Upload, Download, Loader2, CheckCircle2, FileSpreadsheet } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface ParsedBulkProduct {
  name: string
  description?: string
  price: number
  comparePrice?: number | null
  stock?: number
  category: string
  brand: string
  images?: string[]
  specs?: Record<string, string>
}

interface BulkProductModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported: () => void
}

const SAMPLE_CSV = `nombre,descripcion,precio,precio_anterior,stock,categoria,marca,imagenes,especificaciones
Laptop ASUS VivoBook 15,Laptop ideal para oficina y estudio con pantalla Full HD,2499.00,2799.00,10,Laptops,ASUS,https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800,Procesador:Intel Core i5|RAM:16GB|Almacenamiento:512GB SSD
Impresora Epson EcoTank L3250,Impresora multifuncional Wi-Fi con sistema continuo,799.00,,15,Impresoras,Epson,https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=800,Tipo:Multifuncional|Conectividad:Wi-Fi y USB`

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ""
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === "," && !inQuotes) {
      result.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function parseInputText(raw: string): ParsedBulkProduct[] {
  const trimmed = raw.trim()
  if (!trimmed) return []

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    const parsed = JSON.parse(trimmed)
    const arr = Array.isArray(parsed) ? parsed : [parsed]
    return arr.map((item) => ({
      name: String(item.name || item.nombre || ""),
      description: String(item.description || item.descripcion || ""),
      price: Number(item.price || item.precio || 0),
      comparePrice: item.comparePrice || item.precio_anterior ? Number(item.comparePrice || item.precio_anterior) : null,
      stock: Number(item.stock || 0),
      category: String(item.category || item.categoria || ""),
      brand: String(item.brand || item.marca || ""),
      images: Array.isArray(item.images)
        ? item.images
        : typeof item.imagenes === "string"
        ? item.imagenes.split("|").map((s: string) => s.trim()).filter(Boolean)
        : [],
      specs: typeof item.specs === "object" && item.specs ? item.specs : {},
    }))
  }

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length === 0) return []

  const firstCols = parseCsvLine(lines[0]).map((c) => c.toLowerCase())
  const hasHeader =
    firstCols.includes("nombre") ||
    firstCols.includes("name") ||
    firstCols.includes("precio") ||
    firstCols.includes("price")

  const dataLines = hasHeader ? lines.slice(1) : lines
  const products: ParsedBulkProduct[] = []

  for (const line of dataLines) {
    const cols = parseCsvLine(line)
    if (cols.length < 7) continue
    const [name, description, priceStr, compareStr, stockStr, category, brand, imagesStr, specsStr] = cols

    const specs: Record<string, string> = {}
    if (specsStr) {
      for (const pair of specsStr.split("|")) {
        const idx = pair.indexOf(":")
        if (idx > 0) {
          const k = pair.slice(0, idx).trim()
          const v = pair.slice(idx + 1).trim()
          if (k && v) specs[k] = v
        }
      }
    }

    products.push({
      name,
      description,
      price: Number(priceStr),
      comparePrice: compareStr ? Number(compareStr) : null,
      stock: Number(stockStr) || 0,
      category,
      brand,
      images: imagesStr
        ? imagesStr
            .split("|")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6)
        : [],
      specs,
    })
  }

  return products
}

export function BulkProductModal({
  open,
  onOpenChange,
  onImported,
}: BulkProductModalProps) {
  const [rawText, setRawText] = useState("")
  const [importing, setImporting] = useState(false)
  const [resultMsg, setResultMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  let previewCount = 0
  try {
    previewCount = parseInputText(rawText).length
  } catch {
    previewCount = 0
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setRawText(text)
    setErrorMsg(null)
    setResultMsg(null)
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "plantilla-productos-basictech.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = async () => {
    setErrorMsg(null)
    setResultMsg(null)

    let parsed: ParsedBulkProduct[] = []
    try {
      parsed = parseInputText(rawText)
    } catch {
      setErrorMsg("El formato JSON o CSV no es válido. Revisa la sintaxis.")
      return
    }

    if (parsed.length === 0) {
      setErrorMsg("No se detectaron productos válidos para importar.")
      return
    }

    setImporting(true)
    try {
      const res = await fetch("/api/admin/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products: parsed }),
      })
      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.error || "Error al importar productos")
        return
      }

      setResultMsg(
        `Se importaron ${data.createdCount} de ${data.totalReceived} producto(s).${
          data.errors?.length ? ` (${data.errors.length} con errores)` : ""
        }`
      )
      onImported()
      if (data.createdCount > 0 && (!data.errors || data.errors.length === 0)) {
        setRawText("")
      }
    } catch {
      setErrorMsg("Error de conexión durante la importación")
    } finally {
      setImporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-primary" />
            Subida Masiva de Productos
          </DialogTitle>
          <DialogDescription>
            Importa múltiples productos a la vez mediante archivo CSV o JSON. Las categorías y marcas nuevas se crearán automáticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 p-3">
            <div className="text-xs text-muted-foreground">
              <p className="font-medium text-foreground">Columnas CSV:</p>
              <p>nombre, descripcion, precio, precio_anterior, stock, categoria, marca, imagenes (separadas por |), especificaciones (Clave:Valor|Clave2:Valor2)</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownloadTemplate}
            >
              <Download className="mr-1.5 h-4 w-4" />
              Descargar Plantilla CSV
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bulkFile">Subir archivo (.csv o .json)</Label>
            <input
              id="bulkFile"
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={handleFileUpload}
              className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="bulkText">O pega el contenido CSV / JSON aquí</Label>
              {previewCount > 0 && (
                <span className="text-xs font-medium text-primary">
                  {previewCount} producto(s) detectado(s)
                </span>
              )}
            </div>
            <Textarea
              id="bulkText"
              rows={8}
              placeholder={SAMPLE_CSV}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="font-mono text-xs"
            />
          </div>

          {errorMsg && (
            <div className="rounded-md bg-destructive/10 p-3 text-xs text-destructive">
              {errorMsg}
            </div>
          )}

          {resultMsg && (
            <div className="flex items-center gap-2 rounded-md bg-green-500/15 p-3 text-xs text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {resultMsg}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cerrar
          </Button>
          <Button
            onClick={handleImport}
            disabled={importing || previewCount === 0}
          >
            {importing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Upload className="mr-2 h-4 w-4" />
            )}
            Importar {previewCount > 0 ? `(${previewCount})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
