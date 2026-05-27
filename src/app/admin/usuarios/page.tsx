"use client"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Edit2, Trash2, UserPlus, Search, MoreHorizontal } from "lucide-react"
import { useFirestore, useCollection } from "@/firebase"
import { collection, query, orderBy } from "firebase/firestore"
import { useMemo } from "react"
import { User } from "@/lib/types"

export default function UsuariosAdminPage() {
  const db = useFirestore()
  const usersQuery = useMemo(() => query(collection(db, "users"), orderBy("updatedAt", "desc")), [db])
  const { data: users, loading } = useCollection<User>(usersQuery)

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
          <Button size="sm" className="bg-primary h-9 text-[10px] font-bold uppercase tracking-widest px-6">
            <UserPlus className="size-3 mr-2" /> Añadir Usuario
          </Button>
        </header>

        <div className="flex-1 p-8 bg-slate-50/50">
          <Card className="border-none shadow-xl rounded-2xl overflow-hidden">
            <CardHeader className="bg-white border-b px-8 py-6">
              <div className="flex justify-between items-center">
                <CardTitle className="text-sm font-bold uppercase tracking-tight text-muted-foreground flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-primary rounded-full" /> Personal Institucional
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
                    <TableHead className="px-8 text-[10px] font-black uppercase tracking-widest h-12">Nombre y Correo</TableHead>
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
                  ) : users?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                        No se han encontrado funcionarios registrados.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users?.map((user) => (
                      <TableRow key={user.id} className="hover:bg-slate-50/50 transition-colors border-b-slate-100">
                        <TableCell className="px-8 py-4">
                          <div className="flex items-center gap-4">
                            <Avatar className="size-10 border-2 border-white shadow-sm">
                              <AvatarImage src={user.avatarUrl} />
                              <AvatarFallback className="bg-primary/5 text-primary font-bold">{user.name[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold tracking-tight text-slate-900">{user.name}</p>
                              <p className="text-[11px] text-muted-foreground">{user.email}</p>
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
                            ACTIVO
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
