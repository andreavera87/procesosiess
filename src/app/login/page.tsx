
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification,
  fetchSignInMethodsForEmail,
  sendPasswordResetEmail
} from "firebase/auth"
import { doc, setDoc, serverTimestamp } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShieldCheck, AlertCircle, Loader2, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react"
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
        title: "Dominio no autorizado",
        description: "Debe usar un correo institucional @iess.gob.ec",
      })
      return
    }

    setLoading(true)
    try {
      // Intentamos ver si hay métodos de inicio de sesión
      // Nota: Si la protección de enumeración está activa en Firebase, esto podría fallar o retornar vacío
      const methods = await fetchSignInMethodsForEmail(auth, email)
      if (methods.length > 0) {
        setMode("login")
      } else {
        setMode("signup")
      }
    } catch (error: any) {
      // Por defecto vamos a login si hay error en la verificación
      setMode("login")
    } finally {
      setLoading(false)
    }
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
          description: "Verifique su correo institucional para activar el acceso.",
        })
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password)
        
        if (!result.user.emailVerified) {
          toast({
            variant: "destructive",
            title: "Correo no verificado",
            description: "Revise su correo para confirmar su identidad.",
          })
          setMode("verify-pending")
          return
        }

        toast({ title: "Acceso concedido", description: "Bienvenido al sistema." })
        router.push("/admin")
      }
    } catch (error: any) {
      console.error(error)
      let message = "Error de autenticación."
      
      if (error.code === "auth/email-already-in-use") {
        message = "Este correo ya está registrado. Por favor inicie sesión."
        setMode("login") // Cambiamos a login automáticamente
      } else if (error.code === "auth/wrong-password" || error.code === "auth/invalid-credential") {
        message = "Contraseña o credenciales incorrectas."
      } else if (error.code === "auth/user-not-found") {
        message = "Usuario no registrado."
      } else if (error.code === "auth/weak-password") {
        message = "La contraseña debe tener al menos 6 caracteres."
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
    toast({ title: "Modo Demo", description: "Accediendo con datos locales de prueba." })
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
                Error de configuración. Verifique las claves de Firebase.
              </p>
            </div>
          )}

          {mode === "verify-pending" ? (
            <div className="text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
              <div className="size-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto">
                <Mail className="size-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-black uppercase text-sm tracking-tight">Verificación Pendiente</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Enviamos un enlace a <strong>{email}</strong>. Active su cuenta para ingresar.
                </p>
              </div>
              <Button variant="outline" className="w-full h-11 text-[10px] font-black uppercase" onClick={() => setMode("login")}>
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
                    <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest opacity-60">Contraseña</Label>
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
                </div>
              )}

              <Button 
                type="submit" 
                disabled={loading || !isFirebaseConfigValid()}
                className={cn(
                  "w-full h-12 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl shadow-lg",
                  mode === "signup" ? "bg-green-600 hover:bg-green-700" : "bg-primary hover:bg-primary/90"
                )}
              >
                {loading ? <Loader2 className="size-5 animate-spin" /> : (
                  <span className="flex items-center gap-2">
                    {mode === "email-check" ? "Siguiente" : mode === "signup" ? "Registrarme" : "Entrar"}
                    <ArrowRight className="size-4" />
                  </span>
                )}
              </Button>

              <div className="flex items-center gap-4 py-2">
                <div className="h-px bg-slate-100 flex-1" />
                <span className="text-[9px] font-bold text-slate-300 uppercase">o</span>
                <div className="h-px bg-slate-100 flex-1" />
              </div>

              <Button type="button" variant="ghost" onClick={handleDemoMode} className="w-full h-10 text-[9px] font-black uppercase text-slate-400">
                Entrar en modo exploración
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
                  Usar otro correo
                </button>
              )}
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
