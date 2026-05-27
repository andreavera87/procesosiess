import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MOCK_PROCESSES } from "@/lib/mock-data"
import { StatusBadge } from "@/components/procesos/status-badge"
import { Separator } from "@/components/ui/separator"
import { TrendingUp, AlertCircle, CheckCircle2, ArrowUpRight, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { QuickActions } from "./components/quick-actions"

export default function DashboardPage() {
  const stats = [
    { label: 'Procesos Activos', value: '42', icon: TrendingUp, color: 'text-primary' },
    { label: 'Críticos (CAIR)', value: '08', icon: AlertCircle, color: 'text-accent' },
    { label: 'Aprobados GC-M01', value: '15', icon: CheckCircle2, color: 'text-green-600' },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-bold tracking-tight uppercase text-muted-foreground">Tablero Estratégico</h2>
          </div>
          <QuickActions />
        </header>

        <div className="flex-1 space-y-8 p-8 max-w-7xl mx-auto w-full">
          <section className="grid gap-6 md:grid-cols-3">
            {stats.map((stat) => (
              <Card key={stat.label} className="border-none shadow-md overflow-hidden group hover:shadow-lg transition-all">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                      <h3 className="text-3xl font-black mt-1 tracking-tight">{stat.value}</h3>
                    </div>
                    <div className={cn("p-3 rounded-xl bg-muted group-hover:bg-primary/10 transition-colors", stat.color)}>
                      <stat.icon className="size-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>

          <div className="grid gap-8 md:grid-cols-7">
            <Card className="md:col-span-4 border-none shadow-md">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Portafolio Institucional</CardTitle>
                  <CardDescription>Procesos prioritarios bajo control normativo</CardDescription>
                </div>
                <Link href="/procesos" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                  Ver todos <ArrowUpRight className="size-3" />
                </Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {MOCK_PROCESSES.map((process) => (
                    <Link key={process.id} href={`/procesos/${process.id}`} className="flex items-center justify-between group p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="bg-primary/5 p-2 rounded-lg text-primary font-bold text-xs">
                          {process.code}
                        </div>
                        <div>
                          <p className="text-sm font-bold leading-none">{process.name}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{process.owner}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-xs font-black">{process.advance}%</p>
                          <div className="w-20 h-1 bg-muted rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${process.advance}%` }} />
                          </div>
                        </div>
                        <StatusBadge status={process.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-3 border-none shadow-md bg-primary text-primary-foreground">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <ShieldCheck className="size-5" /> Auditoría GC-M01
                </CardTitle>
                <CardDescription className="text-white/70">Estado de validación por Inteligencia Artificial</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-white/10 rounded-xl border border-white/20">
                  <p className="text-xs font-bold uppercase tracking-widest opacity-80">Efectividad Global</p>
                  <h4 className="text-4xl font-black mt-1">94.2%</h4>
                  <p className="text-[10px] mt-2 leading-relaxed opacity-70">
                    Porcentaje de documentos que superan la validación técnica institucional.
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tighter">
                      <span>Identificación (ACI)</span>
                      <span>100%</span>
                    </div>
                    <Progress value={100} className="h-1 bg-white/20" />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tighter">
                      <span>Levantamiento (BPMN)</span>
                      <span>85%</span>
                    </div>
                    <Progress value={85} className="h-1 bg-white/20" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-tighter">
                      <span>Aprobación Final</span>
                      <span>12%</span>
                    </div>
                    <Progress value={12} className="h-1 bg-white/20" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
