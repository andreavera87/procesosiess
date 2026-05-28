
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileText, Download, Eye, Search, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export const dynamic = 'force-dynamic';

export default function DocumentosPage() {
  const docs = [
    { name: 'Manual de Procesos V2.pdf', type: 'PDF', size: '4.2 MB', date: '2023-12-01', status: 'Aprobado' },
    { name: 'Acta Compromiso_Direccion.docx', type: 'DOCX', size: '1.1 MB', date: '2023-11-25', status: 'Revisión' },
    { name: 'Flujograma_Afiliacion_ASIS.png', type: 'PNG', size: '2.5 MB', date: '2023-11-20', status: 'Aprobado' },
  ]

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-bold tracking-tight uppercase text-primary">Repositorio Documental GC-M01</h2>
          </div>
          <Button size="sm" className="bg-primary text-[10px] font-bold uppercase tracking-tight">
            Subir Documento
          </Button>
        </header>

        <div className="flex-1 p-8 bg-slate-50/50">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input placeholder="Buscar documentos por nombre o tipo..." className="pl-10 h-10" />
            </div>
            <Button variant="outline" className="h-10 text-xs font-bold uppercase">
              <Filter className="size-4 mr-2" /> Filtrar
            </Button>
          </div>

          <Card className="border-none shadow-xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-white border-b px-8 py-6">
              <CardTitle className="text-sm font-bold uppercase tracking-tight text-muted-foreground flex items-center gap-2">
                <FileText className="size-4 text-primary" /> Archivos Institucionales
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead className="px-8 text-[10px] font-black uppercase tracking-widest">Nombre del Archivo</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Tipo</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest">Tamaño</TableHead>
                    <TableHead className="text-[10px) font-black uppercase tracking-widest">Fecha</TableHead>
                    <TableHead className="text-right px-8 text-[10px] font-black uppercase tracking-widest">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {docs.map((doc, i) => (
                    <TableRow key={i} className="hover:bg-slate-50/50 transition-colors">
                      <TableCell className="px-8 py-4 font-medium text-sm">{doc.name}</TableCell>
                      <TableCell><span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded">{doc.type}</span></TableCell>
                      <TableCell className="text-xs text-muted-foreground">{doc.size}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{doc.date}</TableCell>
                      <TableCell className="text-right px-8">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="size-8"><Eye className="size-4" /></Button>
                          <Button variant="ghost" size="icon" className="size-8"><Download className="size-4" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
