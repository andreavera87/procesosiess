
"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser } from "@/firebase"
import { Loader2 } from "lucide-react"

export default function Home() {
  const { auth } = useAuth()
  const { user, loading } = useUser(auth)
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (user && user.email === "andrea.verap@iess.gob.ec") {
        router.push("/admin")
      } else {
        router.push("/login")
      }
    }
  }, [user, loading, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center space-y-4">
        <Loader2 className="size-10 animate-spin text-primary mx-auto" />
        <p className="text-xs font-black uppercase tracking-widest text-slate-400 animate-pulse">
          Verificando Credenciales...
        </p>
      </div>
    </div>
  )
}
