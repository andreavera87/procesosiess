
"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth, useFirestore } from "@/firebase"
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail
} from "firebase/auth"
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ShieldCheck, AlertCircle, Loader2, ArrowRight, Mail, Lock, UserPlus, LogIn } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ASSETS } from "@/app/lib/assets"
import { isFirebaseConfigValid } from "@/firebase/config"

export default function LoginPage() {
  const auth = useAuth()
  const db = useFirestore()
  const router = useRouter()
  const { toast } = useToast()
  
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [step, setStep] = useState<'email' | 'password'>('email')
  const [isRegistering, setIsRegistering] = useState(false)

  const validateDomain = (email: string) => email.toLowerCase().endsWith("@iess.gob.ec")

  const handleNextStep = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateDomain(email)) {
      toast({
        variant: "destructive",
        title: "Acceso Restringido",
        description: "Solo se permiten correos institucionales @iess.gob.ec",
      })
      return
    }

    setLoading(true)
    try {
      // Intentamos verificar si el usuario existe en Firestore primero como indicador
      const userDoc = await getDoc(doc(db, "usuarios", email.toLowerCase()))
      
      if (userDoc.exists()) {
        setIsRegistering(false)
        setStep('password')
      } else {
        setIsRegistering(true)
        setStep('password')
        toast({
          title: "Usuario Nuevo",
          description: "No encontramos tu cuenta. Define una contraseña para registrarte.",
        })
      }
    } catch (error) {
      // Si falla la consulta a Firestore (posiblemente por reglas), permitimos el flujo de login
      setStep('password')
    } finally {
      setLoading(false)
    }
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth || !db) return

    setLoading(true)
    try {
      if (isRegistering) {
        // REGISTRO
        const result = await createUserWithEmailAndPassword(auth, email, password)
        // Crear perfil en Firestore
        await setDoc(doc(db, "usuarios", email.toLowerCase()), {
          name: email.split('@')[0], // Nombre provisional basado en el correo
          email: email.toLowerCase(),
          role: "Analista", // Rol por defecto
          status: "ACTIVO",
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
        })
        toast({ title: "Cuenta Creada", description: "Bienvenido al sistema DNPR Flow." })
      } else {
        // LOGIN
        await signInWithEmailAndPassword(auth, email, password)
        toast({ title: "Bienvenido", description: "Acceso concedido." })
      }
      router.push("/admin")
    } catch (error: any) {
      let message = "Error de autenticación."
      if (error.code === 'auth/wrong-password') message = "Contraseña incorrecta."
      if (error.code === 'auth/weak-password') message = "La contraseña debe tener al menos 6 caracteres."
      
      toast({
        variant: "destructive",
        title: "Error",
        description: message,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 relative overflow-hidden font-body">
      <div 
        className="absolute inset-0 z-0 opacity-20 pointer-events-none"
        style={{ 
          backgroundImage: 'radial-gradient(circle at 50% 50%, #00539C 0%, #f1f5f9 100%)',
          backgroundSize: 'cover'
        }}
      />
      
      <Card className="w-full max-w-[420px] border-none shadow-2xl z-10 overflow-hidden bg-white/95 backdrop-blur-sm rounded-3xl">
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
        
        <CardContent className="px-10 pb-12">
          {!isFirebaseConfigValid() && (
            <div className="mb-6 bg-red-50 border border-red-200 p-3 rounded-xl flex items-center gap-3">
              <AlertCircle className="size-4 text-red-600" />
              <p className="text-[10px] font-bold text-red-700 uppercase">Falta Configuración en .env</p>
            </div>
          )}

          <form onSubmit={step === 'email' ? handleNextStep : handleAuth} className="space-y-6">
            <div className="space-y-4">
              {step === 'email' ? (
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Correo Institucional</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <Input 
                      type="email" 
                      placeholder="usuario@iess.gob.ec"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="pl-10 h-12 bg-slate-50 border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2 animate-in slide-in-from-right-4 duration-300">
                  <div className="flex justify-between items-center">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contraseña</Label>
                    <button 
                      type="button" 
                      onClick={() => setStep('email')}
                      className="text-[9px] font-bold text-primary hover:underline"
                    >
                      Cambiar correo
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
                    <Input 
                      type="password" 
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoFocus
                      className="pl-10 h-12 bg-slate-50 border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 italic">
                    {isRegistering ? "Crea una contraseña segura para tu primer ingreso." : "Ingresa tu contraseña institucional."}
                  </p>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-black uppercase text-xs tracking-widest rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="size-5 animate-spin" />
              ) : step === 'email' ? (
                <>Continuar <ArrowRight className="size-4" /></>
              ) : isRegistering ? (
                <><UserPlus className="size-4" /> Crear Cuenta e Ingresar</>
              ) : (
                <><LogIn className="size-4" /> Iniciar Sesión</>
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-start gap-3">
            <div className="p-2 bg-amber-50 rounded-lg">
              <AlertCircle className="size-3 text-amber-600" />
            </div>
            <p className="text-[9px] text-slate-500 leading-relaxed font-medium">
              Este sistema es exclusivo para funcionarios del IESS. Sus datos de acceso están protegidos por la política de seguridad institucional.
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
