
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification,
  fetchSignInMethodsForEmail
} from "firebase/auth"
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShieldCheck, AlertCircle, Loader2, Mail, Lock, ArrowRight, CheckCircle2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { isFirebaseConfigValid } from "@/firebase/config"
import { cn } from "@/lib/utils"

type AuthMode = "email-check" | "login" | "signup" | "verify-pending"

export default function LoginPage() {
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()
  
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<AuthMode>("email-check")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const validateDomain = (email: string) => email.toLowerCase().endsWith("@iess.gob.ec")

  const handleEmailCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth || !email) return
    
    if (!validateDomain(email)) {
      toast({
        variant: "destructive",
        title: "Dominio no autorizado",
        description: "Debe usar un correo institucional @iess.gob.ec",
      })
      return
    }

    setLoading(true)
    try {
      // Intentamos verificar si el usuario existe
      // Nota: fetchSignInMethodsForEmail puede estar restringido por protección de enumeración
      // Si falla o no devuelve métodos, asumimos que puede ser nuevo o procedemos a login
      const methods = await fetchSignInMethodsForEmail(auth, email)
      
      if (methods.length > 0) {
        setMode("login")
      } else {
        setMode("signup")
      }
    } catch (error: any) {
      // Si hay error de enumeración (común en nuevas configs de Firebase), 
      // dejamos que el usuario intente loguearse y manejamos el error ahí
      setMode("login")
    } finally {
      setLoading(false)
    }
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth || !db || !email || !password) return

    setLoading(true)
    try {
      if (mode === "signup") {
        // Registro de nuevo usuario
        const result = await createUserWithEmailAndPassword(auth, email, password)
        
        // Enviar correo de verificación
        await sendEmailVerification(result.user)
        
        // Crear perfil en Firestore
        const userRef = doc(db, "usuarios", email.toLowerCase())
        await setDoc(userRef, {
          name: email.split('@')[0],
          email: email.toLowerCase(),
          role: "Analista",
          status: "ACTIVO",
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        })

        setMode("verify-pending")
        toast({
          title: "Cuenta creada",
          description: "Se ha enviado un enlace de verificación a su correo institucional.",
        })
      } else {
        // Inicio de sesión
        const result = await signInWithEmailAndPassword(auth, email, password)
        
        if (!result.user.emailVerified) {
          toast({
            variant: "destructive",
            title: "Correo no verificado",
            description: "Por favor, verifique su correo electrónico antes de ingresar.",
          })
          setMode("verify-pending")
          return
        }

        toast({ title: "Bienvenido", description: "Acceso concedido." })
        router.push("/admin")
      }
    } catch (error: any) {
      console.error(error)
      let message = "Error al autenticar."
      if (error.code === "auth/wrong-password") message = "Contraseña incorrecta."
      if (error.code === "auth/user-not-found") {
        message = "El usuario no existe. ¿Desea registrarse?"
        setMode("signup")
      }
      if (error.code === "auth/email-already-in-use") message = "El correo ya está registrado."
      if (error.code === "auth/weak-password") message = "La contraseña debe tener al menos 6 caracteres."
      
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDemoMode = () => {
    toast({
      title: "Modo Demostración",
      description: "Accediendo al panel con datos locales.",
    })
    router.push("/admin")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4 font-body">
      <Card className="w-full max-w-[420px] shadow-2xl rounded-3xl overflow-hidden border-none bg-white/95 backdrop-blur-sm">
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
        
        <CardContent className="px-8 pb-10 space-y-6">
          {!isFirebaseConfigValid() && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-xl flex items-center gap-3">
              <AlertCircle className="size-5 text-red-600 shrink-0" />
              <p className="text-[10px] font-bold text-red-700 uppercase">
                Falta configuración en .env. Verifique sus credenciales de Firebase.
              </p>
            </div>
          )}

          {mode === "verify-pending" ? (
            <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
              <div className="size-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
                <Mail className="size-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-black uppercase text-sm tracking-tight">Verificación Enviada</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Hemos enviado un enlace a <strong>{email}</strong>. <br/>
                  Por favor, revise su bandeja de entrada (o spam) y haga clic en el enlace para activar su cuenta.
                </p>
              </div>
              <Button 
                variant="outline" 
                className="w-full h-11 text-[10px] font-black uppercase tracking-widest"
                onClick={() => setMode("login")}
              >
                Regresar al Ingreso
              </Button>
            </div>
          ) : (
            <form onSubmit={mode === "email-check" ? handleEmailCheck : handleAuth} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest opacity-60">Correo Institucional</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                  <Input 
                    id="email"
                    type="email"
                    placeholder="usuario@iess.gob.ec"
                    className="pl-10 h-12 rounded-xl text-sm border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={mode !== "email-check" || loading}
                  />
                </div>
              </div>

              {mode !== "email-check" && (
                <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest opacity-60">
                      {mode === "signup" ? "Crear Contraseña" : "Contraseña"}
                    </Label>
                    <button 
                      type="button" 
                      onClick={() => setMode("email-check")}
                      className="text-[9px] font-bold text-primary uppercase hover:underline"
                    >
                      Cambiar correo
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <Input 
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10 h-12 rounded-xl text-sm border-slate-200 bg-slate-50/50 focus:bg-white transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      disabled={loading}
                    />
                  </div>
                  {mode === "signup" && (
                    <p className="text-[9px] text-muted-foreground italic">
                      Mínimo 6 caracteres. Se enviará un enlace de verificación.
                    </p>
                  )}
                </div>
              )}

              <Button 
                type="submit" 
                disabled={loading || !isFirebaseConfigValid()}
                className={cn(
                  "w-full h-12 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl shadow-lg transition-all",
                  mode === "signup" ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-primary/90"
                )}
              >
                {loading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <span className="flex items-center gap-2">
                    {mode === "email-check" ? "Verificar Funcionario" : 
                     mode === "signup" ? "Crear Perfil Institucional" : "Ingresar al Sistema"}
                    <ArrowRight className="size-4" />
                  </span>
                )}
              </Button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[8px] uppercase font-black text-slate-300 bg-white px-2 tracking-[0.3em]">O</div>
              </div>

              <Button 
                type="button"
                variant="ghost"
                onClick={handleDemoMode}
                className="w-full h-10 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
              >
                Explorar en modo demostración
              </Button>
            </form>
          )}

          <div className="pt-6 border-t border-slate-50 flex items-start gap-3">
            <div className="p-2 bg-blue-50 rounded-lg">
              <CheckCircle2 className="size-3 text-blue-600" />
            </div>
            <p className="text-[9px] text-slate-500 leading-relaxed font-medium">
              Autenticación local habilitada. Si es su primera vez, el sistema creará automáticamente su perfil tras verificar su correo institucional.
            </p>
          </div>
        </CardContent>
        
        <div className="py-4 bg-slate-50/50 text-center">
          <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">
            DNPR • SEGURIDAD INTERNA • 2024
          </p>
        </div>
      </Card>
    </div>
  )
}
