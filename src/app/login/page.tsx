
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification,
  sendPasswordResetEmail
} from "firebase/auth"
import { doc, setDoc, serverTimestamp, getDoc } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShieldCheck, AlertCircle, Loader2, Mail, Lock, ArrowRight, Eye, EyeOff, CheckCircle2 } from "lucide-react"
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
  const [showPassword, setShowPassword] = useState(false)

  const validateDomain = (email: string) => email.toLowerCase().endsWith("@iess.gob.ec")

  const handleEmailCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth || !email) return
    
    if (!validateDomain(email)) {
      toast({
        variant: "destructive",
        title: "Acceso Restringido",
        description: "Debe usar un correo institucional @iess.gob.ec",
      })
      return
    }

    // Por defecto, vamos a intentar el login. 
    // Si falla porque el usuario no existe, el sistema lo manejará en handleAuth
    setMode("login")
  }

  const handleForgotPassword = async () => {
    if (!auth || !email) {
      toast({
        variant: "destructive",
        title: "Correo requerido",
        description: "Ingrese su correo institucional primero.",
      })
      return
    }
    
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, email)
      toast({
        title: "Correo enviado",
        description: "Revise su bandeja de entrada para restablecer su contraseña.",
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo enviar el correo de recuperación.",
      })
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
        const result = await createUserWithEmailAndPassword(auth, email, password)
        await sendEmailVerification(result.user)
        
        // Crear el perfil inicial en Firestore
        const userRef = doc(db, "usuarios", email.toLowerCase())
        await setDoc(userRef, {
          name: email.split('@')[0].replace('.', ' ').toUpperCase(),
          email: email.toLowerCase(),
          role: "Analista",
          status: "ACTIVO",
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        })

        setMode("verify-pending")
        toast({
          title: "Cuenta creada",
          description: "Verifique su correo institucional para activar el acceso.",
        })
      } else {
        // Intentar Inicio de Sesión
        try {
          const result = await signInWithEmailAndPassword(auth, email, password)
          
          if (!result.user.emailVerified) {
            toast({
              variant: "destructive",
              title: "Verificación Pendiente",
              description: "Por favor revise su correo institucional y confirme su cuenta.",
            })
            setMode("verify-pending")
            return
          }

          // Asegurar que el perfil existe en Firestore (Auto-sanación)
          const userRef = doc(db, "usuarios", email.toLowerCase())
          const userSnap = await getDoc(userRef)
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              name: email.split('@')[0].replace('.', ' ').toUpperCase(),
              email: email.toLowerCase(),
              role: "Analista",
              status: "ACTIVO",
              updatedAt: serverTimestamp(),
              createdAt: serverTimestamp(),
            })
          }

          toast({ title: "Acceso Exitoso", description: "Bienvenido al sistema DNPR." })
          router.push("/admin")
        } catch (loginError: any) {
          // Si el usuario no existe, cambiamos a modo Registro (SignUp)
          if (loginError.code === "auth/user-not-found" || loginError.code === "auth/invalid-credential") {
            // Re-intentar como registro si es la primera vez que viene
            if (mode === "login") {
              setMode("signup")
              toast({
                title: "Usuario Nuevo Detectado",
                description: "Defina una contraseña para crear su cuenta institucional.",
              })
              setLoading(false)
              return
            }
          }
          throw loginError // Lanzar para el catch general si no es por falta de usuario
        }
      }
    } catch (error: any) {
      console.error(error)
      let message = "Ocurrió un error inesperado."
      
      if (error.code === "auth/email-already-in-use") {
        message = "Este correo ya está registrado. Por favor use su contraseña."
        setMode("login")
      } else if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        message = "La contraseña es incorrecta. Verifique sus datos."
      } else if (error.code === "auth/weak-password") {
        message = "La contraseña debe ser más segura (mínimo 6 caracteres)."
      } else if (error.code === "auth/too-many-requests") {
        message = "Demasiados intentos. Intente más tarde o recupere su clave."
      }
      
      toast({
        variant: "destructive",
        title: "Atención",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDemoMode = () => {
    toast({ title: "Modo Exploración", description: "Accediendo con datos locales de prueba." })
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
                Falta Configuración de Firebase
              </p>
            </div>
          )}

          {mode === "verify-pending" ? (
            <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
              <div className="size-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="size-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-black uppercase text-sm tracking-tight">Verificación Enviada</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Hemos enviado un enlace a <strong>{email}</strong>. Por favor verifique su bandeja de entrada (o SPAM) para activar su cuenta.
                </p>
              </div>
              <Button variant="outline" className="w-full h-11 text-[10px] font-black uppercase" onClick={() => setMode("login")}>
                Regresar al Inicio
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
                    className="pl-10 h-12 rounded-xl text-sm border-slate-200"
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
                    {mode === "login" && (
                      <button type="button" onClick={handleForgotPassword} className="text-[9px] font-bold text-primary uppercase hover:underline">
                        ¿Olvidó su clave?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <Input 
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      className="pl-10 pr-10 h-12 rounded-xl text-sm border-slate-200"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {mode === "signup" && (
                    <p className="text-[9px] text-muted-foreground italic px-1">
                      * Mínimo 6 caracteres para su cuenta institucional.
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
                {loading ? <Loader2 className="size-5 animate-spin" /> : (
                  <span className="flex items-center gap-2">
                    {mode === "email-check" ? "Continuar" : mode === "signup" ? "Crear Cuenta" : "Entrar al Sistema"}
                    <ArrowRight className="size-4" />
                  </span>
                )}
              </Button>

              <div className="flex items-center gap-4 py-2">
                <div className="h-px bg-slate-100 flex-1" />
                <span className="text-[9px] font-bold text-slate-300 uppercase">o</span>
                <div className="h-px bg-slate-100 flex-1" />
              </div>

              <Button type="button" variant="ghost" onClick={handleDemoMode} className="w-full h-10 text-[9px] font-black uppercase text-slate-400 hover:bg-slate-50">
                Acceso de Invitado
              </Button>

              {mode !== "email-check" && (
                <button 
                  type="button" 
                  onClick={() => {
                    setMode("email-check");
                    setPassword("");
                  }} 
                  className="w-full text-center text-[10px] font-bold text-primary uppercase hover:underline"
                >
                  Usar otro correo institucional
                </button>
              )}
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
