
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, AlertCircle, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { isFirebaseConfigValid } from "@/firebase/config"

export default function LoginPage() {
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)

  const handleGoogleLogin = async () => {
    if (!auth || !db) return

    setLoading(true)
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })

    try {
      const result = await signInWithPopup(auth, provider)
      const email = result.user.email

      if (!email?.endsWith("@iess.gob.ec")) {
        await signOut(auth)
        toast({
          variant: "destructive",
          title: "Acceso denegado",
          description: "Solo se permiten correos @iess.gob.ec",
        })
        return
      }

      // Verificar/Crear perfil en Firestore
      const userRef = doc(db, "usuarios", email.toLowerCase())
      const userSnap = await getDoc(userRef)

      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: result.user.displayName || email.split('@')[0],
          email: email.toLowerCase(),
          role: "Analista",
          status: "ACTIVO",
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        })
      }

      toast({ title: "Bienvenido", description: "Acceso institucional concedido." })
      router.push("/admin")
    } catch (error: any) {
      console.error(error)
      let errorMessage = "Ocurrió un error al intentar iniciar sesión."
      
      if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = "La ventana de inicio de sesión se cerró antes de completar el proceso."
      } else if (error.message.includes('access_not_configured')) {
        errorMessage = "Error 400: La aplicación aún no ha sido autorizada por el administrador de TI de IESS."
      }

      toast({
        variant: "destructive",
        title: "Error de Autenticación",
        description: errorMessage,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDemoMode = () => {
    toast({
      title: "Modo Demostración",
      description: "Accediendo al panel sin autenticación (Solo lectura de mocks).",
    })
    router.push("/admin")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 font-body">
      <Card className="w-full max-w-[400px] shadow-2xl rounded-3xl overflow-hidden border-none bg-white/95 backdrop-blur-sm">
        <div className="h-2 bg-primary w-full" />
        <CardHeader className="text-center space-y-4 pt-10 pb-6">
          <div className="mx-auto size-20 rounded-2xl flex items-center justify-center bg-white shadow-lg border border-slate-100 p-4">
            <ShieldCheck className="text-primary size-12" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-black uppercase tracking-tight text-slate-900">
              IESS <span className="text-primary">DNPR</span> FLOW
            </CardTitle>
            <CardDescription className="font-bold uppercase text-[9px] tracking-[0.2em] text-slate-400">
              SISTEMA INTERNO DE GESTIÓN DE PROCESOS
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="px-8 pb-12 space-y-6">
          {!isFirebaseConfigValid() && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3">
              <AlertCircle className="size-5 text-red-600 shrink-0" />
              <p className="text-[10px] font-bold text-red-700 uppercase">
                Falta configuración en .env. Por favor, pega tus credenciales de Firebase.
              </p>
            </div>
          )}

          <div className="space-y-4">
            <Button 
              onClick={handleGoogleLogin} 
              disabled={loading || !isFirebaseConfigValid()}
              className="w-full h-12 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 font-bold uppercase text-[10px] tracking-widest rounded-xl shadow-sm transition-all flex items-center justify-center gap-3"
            >
              {loading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : (
                <>
                  <img src="https://www.google.com/favicon.ico" alt="Google" className="size-4" />
                  Continuar con Google Institucional
                </>
              )}
            </Button>

            <Button 
              variant="ghost"
              onClick={handleDemoMode}
              className="w-full h-10 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
            >
              Entrar en modo demostración
            </Button>
          </div>

          <div className="pt-6 border-t border-slate-100 flex items-start gap-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <AlertCircle className="size-3 text-amber-600" />
            </div>
            <p className="text-[9px] text-slate-500 leading-relaxed font-medium">
              Si recibe un error "400: access_not_configured", contacte a TI para autorizar el acceso de la aplicación en Google Workspace.
            </p>
          </div>
        </CardContent>
        
        <div className="py-4 bg-slate-50/50 text-center">
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">
            DNPR • SECTOR PÚBLICO • 2024
          </p>
        </div>
      </Card>
    </div>
  )
}
