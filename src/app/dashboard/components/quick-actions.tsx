"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { UserPlus, ClipboardList, Briefcase, FilePlus } from "lucide-react"
import { UserForm } from "./user-form"
import { WorkOrderForm } from "./work-order-form"

export function QuickActions() {
  const [openUser, setOpenUser] = useState(false)
  const [openOrder, setOpenOrder] = useState(false)

  return (
    <div className="flex flex-wrap gap-3">
      <Sheet open={openUser} onOpenChange={setOpenUser}>
        <SheetTrigger asChild>
          <Button variant="outline" className="h-9 text-[10px] font-bold uppercase tracking-tight border-primary text-primary hover:bg-primary/5">
            <UserPlus className="size-3 mr-1.5" /> Añadir Usuario
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="uppercase tracking-tight text-primary font-black">Gestión de Funcionarios</SheetTitle>
            <SheetDescription>Registre un nuevo perfil institucional en el sistema DNPR.</SheetDescription>
          </SheetHeader>
          <UserForm onSuccess={() => setOpenUser(false)} />
        </SheetContent>
      </Sheet>

      <Sheet open={openOrder} onOpenChange={setOpenOrder}>
        <SheetTrigger asChild>
          <Button variant="outline" className="h-9 text-[10px] font-bold uppercase tracking-tight border-accent text-accent hover:bg-accent/5">
            <ClipboardList className="size-3 mr-1.5" /> Crear Orden
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="uppercase tracking-tight text-accent font-black">Nueva Orden de Trabajo</SheetTitle>
            <SheetDescription>Asigne una tarea técnica a un inspector o analista.</SheetDescription>
          </SheetHeader>
          <WorkOrderForm onSuccess={() => setOpenOrder(false)} />
        </SheetContent>
      </Sheet>

      <Button variant="outline" className="h-9 text-[10px] font-bold uppercase tracking-tight opacity-50 cursor-not-allowed">
        <Briefcase className="size-3 mr-1.5" /> Nuevo Proyecto
      </Button>
      
      <Button variant="outline" className="h-9 text-[10px] font-bold uppercase tracking-tight opacity-50 cursor-not-allowed">
        <FilePlus className="size-3 mr-1.5" /> Subir Masivo
      </Button>
    </div>
  )
}
