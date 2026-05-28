"use client"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Edit2, Trash2, UserPlus, Search, FileUp, Loader2 } from "lucide-react"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy, doc, setDoc, serverTimestamp, Query, DocumentData } from "firebase/firestore"
import { useMemo, useState, useRef } from "react"
import { User } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { UserForm } from "../components/user-form"

export const dynamic = 'force-dynamic';

export default function UsuariosAdminPage() {
  const db = useFirestore()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isImporting, setIsImporting] = useState(false)
  const [openAdd, setOpenAdd] = useState(false)
  
  const usuariosQuery = useMemo(() => {
    if (!db) return null;
    return query(collection(db, "usuarios"), orderBy("updatedAt", "desc")) as Query<User, DocumentData>;
  }, [db])
  
  const { data: usuarios, loading } = useCollection<User>(usuariosQuery)

  const handleBulkUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!db) {
      toast({ title: "Error", description: "El servicio no está disponible.", variant: "destructive" })
      return
    }

    const file = event.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    const reader = new FileReader()
    reader.onload = async (e) => {
      try {
        const text = e.target?.result as string
        const lines = text.split('\n').filter(line => line.trim().length > 0)
        
        const startIdx = lines[0].toLowerCase().includes('correo') ? 1 : 0
        
        for (let i = startIdx; i < lines.length; i++) {
          const [nombre, correo, rol] = lines[i].split(',').map(s => s.trim())
          if (correo && nombre) {
            const userRef = doc(db, "usuarios", correo.toLowerCase())
            await setDoc(userRef, {
              name: nombre,
              email: correo.toLowerCase(),
              role: rol || "Analista",
              status: "ACTIVO",
              updatedAt: serverTimestamp(),
            }, { merge: true })
          }
        }
        
        toast({ title: "Importación Exitosa", description: "La lista de funcionarios ha sido actualizada." })
      } catch (err) {
        toast({ title: "Error en importación", description: "Verifique el formato del archivo CSV.", variant: "destructive" })
      } finally {
        setIsImporting(false)
        if (fileInputRef.current) fileInputRef.current.value = ""
      }
    }
    reader.readAsText(file)
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-6 justify-between bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-4 mx-2" />
            <h2 className="text-sm font-black tracking-tight uppercase text-primary">GESTIÓN DE USUARIOS</h2>
          </div>
          <div className="flex gap-2">
            <input 
              type="file" 
              accept=".csv" 
              ref={fileInputRef} 
              onChange={handleBulkUpload} 
              className="hidden" 
            />
            <Button 
              variant="outline" 
              size="sm" 
              className="h-9 text-[10px] font-bold uppercase tracking-widest px-4"
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
            >
              {isImporting ? <Loader2 className="size-3 animate-spin mr-2" /> : <FileUp className="size-3 mr-2" />}
              Cargar Masivo
            </Button>

            <Sheet open={openAdd} onOpenChange={setOpenAdd}>
              <SheetTrigger asChild>
                <Button size="sm" className="bg-primary h-9 text-[10px] font-bold uppercase tracking-widest px-6">
                  <UserPlus className="size-3 mr-2" /> Añadir Usuario
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="uppercase font-black text-primary">Registro Institucional</SheetTitle>
                  <SheetDescription>Cree un nuevo perfil usando el correo como identificador único.</SheetDescription>
                </SheetHeader>
                <UserForm onSuccess={() => setOpenAdd(false)} />
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <div className="flex-1 p-8 bg-slate-50/50">
          <Card className="border-none shadow-xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-white border-b px-8 py-6">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-bold uppercase tracking-tight text-muted-foreground flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" /> Personal Institucional (Colección: usuarios)
                </CardTitle>
                <div className="relative w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                   <input 
                    placeholder="Buscar funcionario..." 
                    className="w-full pl-10 pr-4 py-2 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-primary"
                   />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-8 text-[10px] font-black uppercase tracking-widest h-12">Nombre y Correo (Document ID)</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Identificación</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12">Roles Asignados</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12 text-center">Estado</TableHead>
                    <TableHead className="text-[10px] font-black uppercase tracking-widest h-12 text-right px-8">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20 text-muted-foreground animate-pulse font-medium">
                        Cargando base de datos institucional...
                      </TableCell>
                    </TableRow>
                  ) : usuarios?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                        No se han encontrado funcionarios registrados en 'usuarios'.
                      </TableCell>
                    </TableRow>
                  ) : (
                    usuarios?.map((user) => (
                      <TableRow key={user.email} className="hover:bg-slate-50/50 transition-colors border-b-slate-100">
                        <TableCell className="px-8 py-4">
                          <div className="flex items-center gap-4">
                            <Avatar className="size-10 border-2 border-white shadow-sm">
                              <AvatarImage src={user.avatarUrl} />
                              <AvatarFallback className="bg-primary/5 text-primary font-bold">{user.name[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold tracking-tight text-slate-900">{user.name}</p>
                              <p className="text-[11px] text-primary font-bold">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-[11px] text-slate-600">
                          {user.identification || "N/A"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-100 text-slate-700 border-none font-bold text-[10px] uppercase px-2 py-0">
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-50 font-black text-[9px] uppercase tracking-tighter">
                            {user.status || "ACTIVO"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right px-8">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" className="size-8 text-slate-400 hover:text-primary">
                              <Edit2 className="size-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="size-8 text-slate-400 hover:text-destructive">
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
