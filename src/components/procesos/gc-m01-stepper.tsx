"use client"

import * as React from "react"
import { CheckCircle2, Circle, Clock, AlertTriangle, FileUp, ShieldCheck, FileText, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { validacionDocumentoIaGcm01, ValidacionDocumentoIaGcm01Output } from "@/ai/flows/validacion-documento-ia-gcm01"
import { useToast } from "@/hooks/use-toast"
import { Progress } from "@/components/ui/progress"

const PHASES = [
  { id: 'Identificacion', label: 'Identificación', advance: 0, doc: 'Acta de Compromiso Institucional' },
  { id: 'En Levantamiento', label: 'En Levantamiento', advance: 25, doc: 'Mapa de Procesos / AS-IS' },
  { id: 'En Revision', label: 'En Revisión', advance: 50, doc: 'Diseño TO-BE / Matriz' },
  { id: 'Concluido', label: 'Concluido', advance: 75, doc: 'Borrador Manual' },
  { id: 'Aprobado', label: 'Aprobado', advance: 100, doc: 'Acta Firmada (Pág 48)' },
] as const;

type PhaseID = typeof PHASES[number]['id'];

export function GCM01Stepper({ currentAdvance }: { currentAdvance: number }) {
  const { toast } = useToast()
  const [activePhaseIndex, setActivePhaseIndex] = React.useState(() => {
    return PHASES.findIndex(p => p.advance === currentAdvance);
  });
  
  const [isValidating, setIsValidating] = React.useState(false);
  const [validationResult, setValidationResult] = React.useState<ValidacionDocumentoIaGcm01Output | null>(null);

  const activePhase = PHASES[activePhaseIndex];

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast({
        title: "Error de formato",
        description: "Solo se permiten archivos PDF.",
        variant: "destructive"
      });
      return;
    }

    setIsValidating(true);
    setValidationResult(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUri = reader.result as string;
        const result = await validacionDocumentoIaGcm01({
          pdfDataUri: dataUri,
          phase: activePhase.id
        });
        
        setValidationResult(result);
        if (result.status === 'aprobado') {
          toast({
            title: "Documento Aprobado",
            description: "La IA ha validado el cumplimiento del modelo GC-M01.",
          });
        } else {
          toast({
            title: "Documento Rechazado",
            description: "No cumple con las especificaciones técnicas.",
            variant: "destructive"
          });
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast({
        title: "Error de validación",
        description: "Ocurrió un error al procesar el documento con la IA.",
        variant: "destructive"
      });
    } finally {
      setIsValidating(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="relative flex justify-between">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-muted -z-0" />
        <div 
          className="absolute top-5 left-0 h-0.5 bg-primary transition-all duration-500 -z-0" 
          style={{ width: `${(activePhaseIndex / (PHASES.length - 1)) * 100}%` }}
        />
        
        {PHASES.map((phase, index) => {
          const isCompleted = index < activePhaseIndex;
          const isActive = index === activePhaseIndex;
          const isLocked = index > activePhaseIndex;

          return (
            <div 
              key={phase.id} 
              className="relative z-10 flex flex-col items-center group cursor-pointer"
              onClick={() => index <= activePhaseIndex + 1 && setActivePhaseIndex(index)}
            >
              <div className={cn(
                "size-10 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                isCompleted ? "bg-primary border-primary text-white" : 
                isActive ? "bg-white border-primary text-primary ring-4 ring-primary/10" : 
                "bg-white border-muted text-muted-foreground group-hover:border-primary/50"
              )}>
                {isCompleted ? <CheckCircle2 className="size-6" /> : 
                 isActive ? <Circle className="size-6 fill-primary/20" /> : 
                 <Clock className="size-5" />}
              </div>
              <div className="mt-3 text-center">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider block",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  Fase {index + 1}
                </span>
                <span className={cn(
                  "text-xs font-semibold whitespace-nowrap",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}>
                  {phase.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <Card className={cn("border-l-4 overflow-hidden", 
        validationResult?.status === 'aprobado' ? "border-l-green-500" :
        validationResult?.status === 'rechazado' ? "border-l-red-500" :
        "border-l-primary"
      )}>
        <CardHeader className="bg-secondary/30">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">Fase: {activePhase.label}</CardTitle>
              <CardDescription className="mt-1">
                Documento Requerido: <span className="font-semibold text-primary">{activePhase.doc}</span>
              </CardDescription>
            </div>
            {validationResult?.status === 'aprobado' && (
              <div className="flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold uppercase">
                <ShieldCheck className="size-4" /> Validado por IA
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
                <h4 className="text-sm font-bold flex items-center gap-2 mb-2">
                  <Info className="size-4 text-primary" /> Regla de Validación Estricta
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {activePhase.id === 'Identificacion' && "Verificar que el documento contenga el compromiso de las Autoridades Institucionales para auspiciar la gestión de procesos."}
                  {activePhase.id === 'En Levantamiento' && "Presencia de representaciones gráficas (BPMN) que muestren áreas de gestión e interrelación actual."}
                  {activePhase.id === 'En Revision' && "Evidencia de mejoras propuestas, eliminación de cuellos de botella y alineación estratégica."}
                  {activePhase.id === 'Concluido' && "Estructura completa: Objetivos, Alcance, Políticas, Flujogramas e instrucciones paso a paso."}
                  {activePhase.id === 'Aprobado' && "Verificación estricta de 3 bloques de firmas: Elaboración, Dirección Técnica y Aprobación General."}
                </p>
              </div>

              {!validationResult && (
                <div className={cn(
                  "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-4 transition-colors",
                  isValidating ? "bg-muted animate-scan" : "hover:border-primary/50 cursor-pointer"
                )}>
                  <input 
                    type="file" 
                    id="doc-upload" 
                    className="hidden" 
                    accept=".pdf"
                    onChange={handleFileUpload}
                    disabled={isValidating}
                  />
                  <label htmlFor="doc-upload" className="contents">
                    <div className="bg-primary/10 p-3 rounded-full">
                      <FileUp className={cn("size-8 text-primary", isValidating && "animate-bounce")} />
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-sm">Cargar Evidencia Documental</p>
                      <p className="text-xs text-muted-foreground mt-1">Arrastre o haga clic para subir (Solo PDF)</p>
                    </div>
                    {isValidating && (
                      <div className="w-full max-w-[200px] mt-2">
                        <Progress value={45} className="h-1" />
                        <p className="text-[10px] text-center mt-2 font-bold animate-pulse">AUDITANDO CON IA...</p>
                      </div>
                    )}
                  </label>
                </div>
              )}

              {validationResult && (
                <div className="space-y-4">
                  <div className={cn(
                    "p-4 rounded-lg flex items-start gap-3",
                    validationResult.status === 'aprobado' ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                  )}>
                    {validationResult.status === 'aprobado' ? 
                      <CheckCircle2 className="size-5 shrink-0" /> : 
                      <AlertTriangle className="size-5 shrink-0" />
                    }
                    <div>
                      <p className="text-sm font-bold uppercase tracking-tight">
                        Resultado de la Auditoría IA: {validationResult.status}
                      </p>
                      <p className="text-xs mt-1 leading-relaxed italic">
                        "{validationResult.feedback}"
                      </p>
                    </div>
                  </div>
                  
                  {validationResult.status === 'rechazado' && (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => setValidationResult(null)}
                    >
                      Intentar nuevamente con otro archivo
                    </Button>
                  )}

                  {validationResult.status === 'aprobado' && activePhaseIndex < PHASES.length - 1 && (
                    <Button 
                      className="w-full bg-primary"
                      onClick={() => {
                        setValidationResult(null);
                        setActivePhaseIndex(prev => prev + 1);
                      }}
                    >
                      Continuar a la siguiente fase
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="bg-secondary/10 rounded-xl p-4 flex flex-col items-center justify-center border">
               <FileText className="size-20 text-muted-foreground/30 mb-4" />
               <p className="text-sm font-medium text-muted-foreground">Previsualización del Documento</p>
               <p className="text-[10px] text-muted-foreground/60 text-center max-w-[200px] mt-2">
                 Cargue un documento para visualizar el contenido y las marcas de auditoría.
               </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
