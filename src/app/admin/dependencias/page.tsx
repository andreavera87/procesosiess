
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Search, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export const dynamic = 'force-dynamic';

export default function DependenciasPage() {
  const deps = [
    { name: 'Dirección Nacional de Procesos', code: 'DNPR', head: 'Ing. Roberto Méndez', staff: 12 },
    { name: 'Dirección de Afiliación', code: 'DAFI', head: 'Lcda. Sofía Reyes', staff: 45 },
    { name: 'Dirección de Pensiones', code: 'DPEN', head: 'Dr. Marco Cevallos', staff: 30 },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-bold tracking-tight uppercase text-primary">Unidades Administrativas IESS</h2>
          </div>
          <Button size="sm" className="bg-primary text-[10px] font-bold uppercase tracking-tight">
            <Plus className="size-3 mr-2" /> Nueva Dependencia
          </Button>
        </header>

        <div className="flex-1 p-8 bg-slate-50/50">
          <div className="relative w-full max-w-md mb-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input placeholder="Filtrar dependencias..." className="pl-10 h-10" />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {deps.map((dep, i) => (
              <Card key={i} className="border-none shadow-md hover:shadow-lg transition-all">
                <CardHeader>
                  <div className="size-10 bg-primary/10 rounded-lg flex items-center justify-center mb-2">
                    <Building2 className="size-6 text-primary" />
                  </div>
                  <CardTitle className="text-sm font-black uppercase">{dep.name}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Código:</span>
                    <span className="font-bold">{dep.code}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Responsable:</span>
                    <span className="font-bold">{dep.head}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Funcionarios:</span>
                    <span className="font-bold">{dep.staff}</span>
                  </div>
                  <Button variant="ghost" className="w-full text-[10px] font-bold uppercase h-8 border">Gestionar Unidad</Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
