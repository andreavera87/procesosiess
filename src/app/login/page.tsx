
"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/firebase"
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, LogIn, AlertCircle, Loader2 } from "lucide-react"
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
          description: `Bienvenida, ${user.displayName}`,
        })
        router.push("/admin")
      } else {
        await signOut(auth)
        toast({
          variant: "destructive",
          title: "Acceso Denegado",
          description: "Su correo electrónico no está autorizado para acceder a esta plataforma.",
        })
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error de Autenticación",
        description: "No se pudo completar el inicio de sesión con Google.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Fondo decorativo con la imagen base64 si existiera */}
      <div 
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: `url(${ASSETS.loginBackground})`, backgroundSize: 'cover' }}
      />
      
      <Card className="w-full max-w-md border-none shadow-2xl z-10">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto bg-primary size-16 rounded-2xl flex items-center justify-center shadow-lg">
            <ShieldCheck className="text-white size-10" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-black uppercase tracking-tight text-primary">IESS DNPR Flow</CardTitle>
            <CardDescription className="font-bold uppercase text-[10px] tracking-widest opacity-70">
              Sistema de Gestión de Procesos GC-M01
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3">
            <AlertCircle className="size-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
              Este sistema es de uso exclusivo para funcionarios autorizados de la Dirección Nacional de Procesos. Su actividad está siendo monitoreada.
            </p>
          </div>

          <Button 
            onClick={handleGoogleLogin} 
            disabled={loading}
            className="w-full h-12 bg-white text-slate-700 border-2 hover:bg-slate-50 font-bold uppercase text-xs tracking-widest shadow-sm transition-all flex items-center justify-center gap-3"
          >
            {loading ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <svg className="size-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Acceder con cuenta IESS
              </>
            )}
          </Button>
        </CardContent>
        <div className="p-6 bg-slate-50 border-t text-center">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
            © 2024 INSTITUTO ECUATORIANO DE SEGURIDAD SOCIAL
          </p>
        </div>
      </Card>
    </div>
  )
}
