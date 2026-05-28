
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useUser } from "@/firebase"
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, AlertCircle, Loader2, ArrowRight, Beaker } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ASSETS } from "@/app/lib/assets"
import { isFirebaseConfigValid } from "@/firebase/config"

export default function LoginPage() {
  const auth = useAuth()
  const { user } = useUser(auth)
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [showDemo, setShowDemo] = useState(false)

  useEffect(() => {
    if (user && user.email?.endsWith("@iess.gob.ec")) {
      router.push("/admin")
    }
  }, [user, router])

  const handleGoogleLogin = async () => {
    if (!isFirebaseConfigValid()) {
      toast({
        variant: "destructive",
        title: "Error de Configuración",
        description: "Las credenciales en el archivo .env no son válidas.",
      })
      return
    }

    if (!auth) {
      toast({
        variant: "destructive",
        title: "Servicio no disponible",
        description: "Firebase no se ha inicializado correctamente.",
      })
      return
    }

    setLoading(true)
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })

    try {
      const result = await signInWithPopup(auth, provider)
      const loggedUser = result.user

      if (loggedUser.email && loggedUser.email.endsWith("@iess.gob.ec")) {
        toast({
          title: "Acceso Autorizado",
          description: `Bienvenido/a, ${loggedUser.displayName || 'Funcionario'}.`,
        })
        router.push("/admin")
      } else {
        await signOut(auth)
        toast({
          variant: "destructive",
          title: "Acceso Denegado",
          description: "Solo se permite el acceso con cuentas @iess.gob.ec",
        })
      }
    } catch (error: any) {
      console.error("Login Error Details:", error)
      
      let title = "Error de Autenticación"
      let description = "No se pudo completar el inicio de sesión."

      if (error.code === 'auth/popup-closed-by-user') {
        title = "Ventana Cerrada"
        description = "Has cerrado la ventana antes de terminar."
      } else if (error.message?.includes('access_not_configured') || error.code?.includes('operation-not-allowed')) {
        title = "Bloqueo Institucional"
        description = "Tu administrador de TI debe autorizar esta App (Error 400)."
        setShowDemo(true) // Mostramos opción de demo si hay bloqueo institucional
      }

      toast({
        variant: "destructive",
        title,
        description,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDemoAccess = () => {
    toast({
      title: "Modo Demostración",
      description: "Accediendo con perfil de prueba (Bypass de Google Auth).",
    })
    router.push("/admin")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 relative overflow-hidden font-body">
      <div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{ 
          backgroundImage: ASSETS.loginBackground ? `url(${ASSETS.loginBackground})` : 'radial-gradient(circle at 50% 50%, #00539C 0%, #f1f5f9 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      />
      
      <div className="absolute top-0 right-0 w-1/2 h-full bg-primary/5 -skew-x-12 translate-x-1/4 z-0" />

      <Card className="w-full max-w-[420px] border-none shadow-[0_20px_60px_rgba(0,0,0,0.15)] z-10 overflow-hidden bg-white/95 backdrop-blur-sm rounded-3xl">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="text-center space-y-6 pt-12 pb-6 px-10">
          <div className="mx-auto size-24 rounded-[2rem] flex items-center justify-center bg-white shadow-2xl border border-slate-100 overflow-hidden p-3 transform transition-transform hover:scale-105">
            {ASSETS.logo ? (
              <img src={ASSETS.logo} alt="IESS Logo" className="size-full object-contain" />
            ) : (
              <ShieldCheck className="text-primary size-14" />
            )}
          </div>
          <div className="space-y-3">
            <CardTitle className="text-3xl font-black uppercase tracking-tight text-slate-900 leading-none">
              IESS <span className="text-primary">DNPR</span> FLOW
            </CardTitle>
            <CardDescription className="font-bold uppercase text-[10px] tracking-[0.3em] text-slate-400">
              AUDITORÍA ÁGIL • MODELO GC-M01
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-8 px-10 pb-12">
          {!isFirebaseConfigValid() && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-start gap-3 shadow-sm">
              <AlertCircle className="size-5 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-black text-red-800 uppercase tracking-tighter">Falta Configuración</p>
                <p className="text-[10px] text-red-700 leading-tight">Verifica las credenciales en .env</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <Button 
              onClick={handleGoogleLogin} 
              disabled={loading || !isFirebaseConfigValid()}
              className="group w-full h-16 bg-white hover:bg-primary hover:text-white text-slate-800 border-2 border-slate-100 hover:border-primary font-black uppercase text-xs tracking-widest shadow-lg transition-all duration-500 flex items-center justify-center gap-5 rounded-[1.5rem]"
            >
              {loading ? (
                <Loader2 className="size-6 animate-spin" />
              ) : (
                <>
                  <div className="bg-white p-1.5 rounded-full shadow-md group-hover:scale-110 transition-transform">
                    <svg className="size-6" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.46-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                    </svg>
                  </div>
                  <span>Entrar con Google</span>
                </>
              )}
            </Button>

            {(showDemo || !loading) && (
              <Button 
                variant="ghost" 
                onClick={handleDemoAccess}
                className="w-full h-12 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 hover:text-primary transition-colors flex items-center justify-center gap-2"
              >
                <Beaker className="size-4" /> Entrar en modo demostración (Demo)
              </Button>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3 shadow-inner">
            <AlertCircle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Nota: Si el acceso de Google está bloqueado por TI, use el modo demo para visualizar el prototipo.
            </p>
          </div>
        </CardContent>
        
        <div className="py-6 bg-slate-50 border-t flex flex-col items-center gap-2">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">
            IESS • DNPR • 2024
          </p>
        </div>
      </Card>
    </div>
  )
}
