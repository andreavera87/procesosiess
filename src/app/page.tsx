
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser } from "@/firebase"
import { Loader2, ShieldCheck } from "lucide-react"

export default function Home() {
  const { auth } = useAuth()
  const { user, loading } = useUser(auth)
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (user && user.email?.endsWith("@iess.gob.ec")) {
        // Si el usuario está autenticado y tiene correo institucional, va al admin
        router.replace("/admin")
      } else {
        // En cualquier otro caso (no logueado o correo no institucional), va al login
        router.replace("/login")
      }
    }
  }, [user, loading, router])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 space-y-8">
      <div className="relative">
        <div className="size-20 bg-primary/10 rounded-3xl animate-pulse flex items-center justify-center">
          <ShieldCheck className="size-10 text-primary opacity-20" />
        </div>
        <Loader2 className="size-10 animate-spin text-primary absolute inset-0 m-auto" />
      </div>
      
      <div className="text-center space-y-2">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 animate-pulse">
          SISTEMA DNPR • VALIDANDO ACCESO INSTITUCIONAL
        </p>
        <div className="flex justify-center gap-1">
          <span className="size-1 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
          <span className="size-1 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
          <span className="size-1 bg-primary rounded-full animate-bounce" />
        </div>
      </div>
    </div>
  )
}
