import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { MOCK_PROCESSES } from "@/lib/mock-data"
import { GCM01Stepper } from "@/components/procesos/gc-m01-stepper"
import { Separator } from "@/components/ui/separator"
import { ChevronLeft, Share2, Printer, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"

export default async function ProcessDetailPage({ params }: { params: { id: string } }) {
  const id = (await params).id;
  const process = MOCK_PROCESSES.find(p => p.id === id);

  if (!process) {
    notFound();
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <Link href="/dashboard" className="text-xs font-bold text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <ChevronLeft className="size-3" /> REGRESAR
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-tight">
              <Share2 className="size-3 mr-1" /> Compartir
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase tracking-tight">
              <Printer className="size-3 mr-1" /> Imprimir
            </Button>
          </div>
        </header>

        <div className="flex-1 p-8 max-w-5xl mx-auto w-full space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-widest">
                  {process.code}
                </span>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-tight">
                   {process.owner}
                </span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-primary uppercase">{process.name}</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Responsable Técnico: <span className="font-bold text-foreground">{process.analyst}</span>
              </p>
            </div>
            
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2 text-green-600 font-bold text-xs uppercase mb-1">
                <ShieldCheck className="size-4" /> Flujo Normativo GC-M01
              </div>
              <div className="w-48 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${process.advance}%` }} />
              </div>
              <p className="text-[10px] font-black mt-1 text-muted-foreground uppercase tracking-widest">
                Avance del proceso: {process.advance}%
              </p>
            </div>
          </div>

          <Separator />

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-tight">Evolución de Tareas</h2>
              <p className="text-[10px] font-bold text-muted-foreground uppercase bg-secondary px-3 py-1 rounded-full">
                Sincronizado con Normativa 2023
              </p>
            </div>
            
            <GCM01Stepper currentAdvance={process.advance} />
          </section>

          <section className="grid md:grid-cols-3 gap-6 pt-10">
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Información de Inicio</h4>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Proceso aperturado el {process.createdAt} por el Administrador de la Dirección de Afiliación.
              </p>
            </div>
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Alertas DNPR</h4>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Sin alertas críticas detectadas por el sistema CAIR hasta el momento.
              </p>
            </div>
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
              <h4 className="text-xs font-bold uppercase tracking-wider text-primary mb-2">Siguiente Paso</h4>
              <p className="text-[10px] text-muted-foreground leading-relaxed">
                Fase de levantamiento requiere diagrama AS-IS certificado por el jefe de área.
              </p>
            </div>
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
