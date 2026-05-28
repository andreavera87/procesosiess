"use client"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { MOCK_PROCESSES } from "@/lib/mock-data"
import { StatusBadge } from "@/components/procesos/status-badge"
import { Separator } from "@/components/ui/separator"
import { Search, Plus, Filter, ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useSearchParams } from "next/navigation"
import { useState, useMemo } from "react"

export default function ProcesosPage() {
  const searchParams = useSearchParams()
  const statusFilter = searchParams.get('status')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredProcesses = useMemo(() => {
    return MOCK_PROCESSES.filter(p => {
      const matchesStatus = statusFilter ? p.status === statusFilter : true
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.owner.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesStatus && matchesSearch
    })
  }, [statusFilter, searchQuery])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-bold tracking-tight uppercase text-primary">Portafolio Institucional</h2>
          </div>
          <Button size="sm" className="h-8 bg-primary text-[10px] font-bold uppercase tracking-tight">
            <Plus className="size-3 mr-1" /> Nuevo Proceso
          </Button>
        </header>

        <div className="flex-1 p-8 max-w-7xl mx-auto w-full">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                placeholder="Buscar por código, nombre o dependencia..." 
                className="pl-10 h-10" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {statusFilter && (
              <Button variant="ghost" onClick={() => window.history.pushState({}, '', '/admin/procesos')} className="text-xs h-10 font-bold uppercase text-accent">
                Limpiar Filtro: {statusFilter}
              </Button>
            )}
            <Button variant="outline" className="h-10 text-xs font-bold uppercase">
              <Filter className="size-4 mr-2" /> Filtrar
            </Button>
          </div>

          <div className="grid gap-6">
            {filteredProcesses.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed">
                <p className="text-muted-foreground font-medium">No se encontraron procesos con los criterios seleccionados.</p>
              </div>
            ) : (
              filteredProcesses.map((process) => (
                <Link 
                  key={process.id} 
                  href={`/admin/procesos/${process.id}`}
                  className="group bg-white border rounded-xl p-5 hover:border-primary transition-all hover:shadow-lg"
                >
                  <div className="flex flex-col md:flex-row justify-between gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="bg-primary/10 text-primary text-[10px] font-black px-2 py-0.5 rounded uppercase">
                          {process.code}
                        </span>
                        <StatusBadge status={process.status} />
                      </div>
                      <div>
                        <h3 className="text-xl font-black group-hover:text-primary transition-colors uppercase tracking-tight">
                          {process.name}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1 font-medium italic">
                          Responsable: {process.owner}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col md:items-end justify-center gap-4">
                      <div className="flex flex-col md:items-end">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider mb-1">
                          Progreso GC-M01
                        </p>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl font-black">{process.advance}%</span>
                          <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary" style={{ width: `${process.advance}%` }} />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-primary opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-tighter">
                        Gestionar flujo <ArrowUpRight className="size-3" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
