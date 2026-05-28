"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/firebase"
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, LogIn, AlertCircle, Loader2, ArrowRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ASSETS } from "@/app/lib/assets"

const ALLOWED_EMAILS = ["andrea.verap@iess.gob.ec"]

export default function LoginPage() {
  const { auth } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    setLoading(true)
    const provider = new GoogleAuthProvider()
    try {
      const result = await signInWithPopup(auth, provider)
      const user = result.user

      if (user.email && ALLOWED_EMAILS.includes(user.email)) {
        toast({
          title: "Acceso Autorizado",
          description: `Bienvenida al sistema, ${user.displayName}`,
        })
        router.push("/admin")
      } else {
        await signOut(auth)
        toast({
          variant: "destructive",
          title: "Acceso Denegado",
          description: "Su correo institucional no tiene permisos para acceder a esta plataforma.",
        })
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error de Conexión",
        description: "No se pudo establecer comunicación con los servicios de Google.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 relative overflow-hidden">
      {/* Capa de fondo con imagen base64 o gradiente institucional */}
      <div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none transition-opacity duration-1000"
        style={{ 
          backgroundImage: ASSETS.loginBackground ? `url(${ASSETS.loginBackground})` : 'radial-gradient(circle at 50% 50%, #00539C 0%, #f1f5f9 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      
      {/* Decoración geométrica */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 -skew-x-12 translate-x-1/4 z-0" />

      <Card className="w-full max-w-[420px] border-none shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-10 overflow-hidden bg-white/95 backdrop-blur-sm">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="text-center space-y-6 pt-10 pb-6 px-8">
          <div className="mx-auto size-20 rounded-3xl flex items-center justify-center bg-white shadow-xl border border-slate-100 overflow-hidden p-2">
            {ASSETS.logo ? (
              <img src={ASSETS.logo} alt="IESS Logo" className="size-full object-contain" />
            ) : (
              <ShieldCheck className="text-primary size-12" />
            )}
          </div>
          <div className="space-y-2">
            <CardTitle className="text-2xl font-black uppercase tracking-tight text-slate-800">
              IESS <span className="text-primary">DNPR</span> FLOW
            </CardTitle>
            <CardDescription className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400">
              Gestión Ágil de Procesos • Modelo GC-M01
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-8 px-8 pb-10">
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex items-start gap-4 transition-all hover:bg-slate-100">
            <div className="bg-amber-100 p-2 rounded-lg">
              <AlertCircle className="size-5 text-amber-600 shrink-0" />
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed font-semibold">
              Plataforma de auditoría institucional. Ingrese exclusivamente con su cuenta <span className="text-primary">@iess.gob.ec</span> autorizada.
            </p>
          </div>

          <Button 
            onClick={handleGoogleLogin} 
            disabled={loading}
            className="group w-full h-14 bg-white hover:bg-primary hover:text-white text-slate-700 border-2 border-slate-100 hover:border-primary font-black uppercase text-[10px] tracking-[0.15em] shadow-sm transition-all duration-300 flex items-center justify-center gap-4 rounded-2xl"
          >
            {loading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <div className="bg-white p-1 rounded-full shadow-sm group-hover:bg-white">
                  <svg className="size-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </div>
                <span>Acceder con Google</span>
                <ArrowRight className="size-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </>
            )}
          </Button>
        </CardContent>
        
        <div className="py-6 bg-slate-50 border-t flex flex-col items-center gap-2">
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">
            Gobierno del Ecuador • IESS DNPR
          </p>
          <div className="flex gap-4 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
             {/* Aquí irían logos adicionales si se requieren */}
          </div>
        </div>
      </Card>
    </div>
  )
}
