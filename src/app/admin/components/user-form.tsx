"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useFirestore } from "@/firebase"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { useState } from "react"

const formSchema = z.object({
  name: z.string().min(2, "Nombre demasiado corto"),
  email: z.string().email("Email inválido"),
  identification: z.string().min(5, "Identificación requerida"),
  role: z.enum(["Alta Gerencia", "Analista", "Inspector"]),
  status: z.enum(["ACTIVO", "INACTIVO"]),
})

export function UserForm({ onSuccess }: { onSuccess?: () => void }) {
  const db = useFirestore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: "ACTIVO",
      role: "Analista",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) {
      toast({ title: "Error", description: "El servicio de base de datos no está listo.", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      const userRef = doc(db, "usuarios", values.email.toLowerCase())
      await setDoc(userRef, {
        ...values,
        updatedAt: serverTimestamp(),
      })
      
      toast({ title: "Usuario registrado", description: `El funcionario ${values.email} ha sido añadido.` })
      form.reset()
      onSuccess?.()
    } catch (error) {
      toast({ title: "Error", description: "No se pudo registrar en Firestore.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[10px] font-black uppercase tracking-widest">Nombre Completo</FormLabel>
              <FormControl><Input placeholder="Ej. Juan Pérez" {...field} className="h-10 text-xs" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[10px] font-black uppercase tracking-widest">Correo Institucional (ID)</FormLabel>
              <FormControl><Input type="email" placeholder="usuario@iess.gob.ec" {...field} className="h-10 text-xs" /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="identification"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase tracking-widest">Identificación</FormLabel>
                <FormControl><Input placeholder="172xxxxxxx" {...field} className="h-10 text-xs" /></FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-[10px] font-black uppercase tracking-widest">Rol Institucional</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-10 text-xs"><SelectValue placeholder="Seleccione" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="Alta Gerencia">Alta Gerencia</SelectItem>
                    <SelectItem value="Analista">Analista</SelectItem>
                    <SelectItem value="Inspector">Inspector</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" className="w-full bg-primary font-black uppercase text-[10px] tracking-widest h-11" disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Guardar Funcionario"}
        </Button>
      </form>
    </Form>
  )
}
