"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useFirestore } from "@/firebase"
import { collection, addDoc, serverTimestamp } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

const formSchema = z.object({
  code: z.string().min(2, "Código requerido"),
  clientId: z.string().min(1, "Cliente requerido"),
  inspectorId: z.string().min(1, "Inspector requerido"),
  description: z.string().min(10, "Descripción detallada requerida"),
})

export function WorkOrderForm({ onSuccess }: { onSuccess?: () => void }) {
  const db = useFirestore()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: `OT-${Math.floor(Math.random() * 10000)}`,
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!db) {
      toast({ title: "Error", description: "El servicio no está listo.", variant: "destructive" })
      return
    }

    setLoading(true)
    try {
      await addDoc(collection(db, "work_orders"), {
        ...values,
        status: "PENDIENTE",
        createdAt: serverTimestamp(),
      })
      toast({ title: "Orden Creada", description: "La orden de trabajo ha sido asignada." })
      form.reset()
      onSuccess?.()
    } catch (error) {
      toast({ title: "Error", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Código OT</FormLabel>
              <FormControl><Input {...field} readOnly /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="clientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>ID Cliente / Dependencia</FormLabel>
              <FormControl><Input placeholder="Ej. Dirección de Salud" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="inspectorId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>ID Inspector Asignado</FormLabel>
              <FormControl><Input placeholder="ID del funcionario" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción del Trabajo</FormLabel>
              <FormControl><Textarea placeholder="Detalle las actividades a realizar..." {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full bg-accent text-white hover:bg-accent/90" disabled={loading}>
          Generar Orden
        </Button>
      </form>
    </Form>
  )
}
