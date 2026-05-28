
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart3, Download, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"

export const dynamic = 'force-dynamic';

export default function ReportesPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-bold tracking-tight uppercase text-primary">Reportes y Analítica DNPR</h2>
          </div>
          <Button size="sm" variant="outline" className="h-9 text-[10px] font-bold uppercase tracking-tight">
            <Calendar className="size-3 mr-2" /> Periodo: Diciembre 2023
          </Button>
        </header>

        <div className="flex-1 p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Eficiencia Operativa', value: '88%', delta: '+2.4%' },
              { label: 'Cumplimiento Normativo', value: '94%', delta: '+1.1%' },
              { label: 'Documentos Auditados', value: '1,240', delta: '+124' },
              { label: 'Alertas Resueltas', value: '98%', delta: '+5.0%' },
            ].map((stat, i) => (
              <Card key={i} className="border-none shadow-md">
                <CardContent className="p-6">
                  <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">{stat.label}</p>
                  <div className="flex items-end justify-between mt-2">
                    <h4 className="text-2xl font-black tracking-tight">{stat.value}</h4>
                    <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded">{stat.delta}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-none shadow-xl min-h-[400px] flex items-center justify-center text-center p-10">
            <div>
              <BarChart3 className="size-16 text-muted-foreground/20 mx-auto mb-4" />
              <h3 className="text-lg font-bold">Módulo de Visualización en Construcción</h3>
              <p className="text-sm text-muted-foreground max-w-sm mt-2">
                Estamos integrando Recharts para mostrar la evolución del modelo GC-M01 por dependencia.
              </p>
              <Button className="mt-6 bg-primary uppercase text-[10px] font-black tracking-widest px-8">
                Descargar Reporte en Excel
              </Button>
            </div>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
