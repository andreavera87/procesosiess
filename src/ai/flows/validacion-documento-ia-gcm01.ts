'use server';
/**
 * @fileOverview Este archivo implementa un flujo Genkit para la validación automática de documentos
 * contra las reglas regulatorias del modelo GC-M01 del IESS, proporcionando retroalimentación clara.
 *
 * - validacionDocumentoIaGcm01 - Función principal para validar un documento PDF.
 * - ValidacionDocumentoIaGcm01Input - El tipo de entrada para la función de validación.
 * - ValidacionDocumentoIaGcm01Output - El tipo de salida de la función de validación.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ValidacionDocumentoIaGcm01InputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "Un documento PDF, como un URI de datos que debe incluir un tipo MIME y usar codificación Base64. Formato esperado: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  phase: z
    .enum([
      'Identificacion',
      'En Levantamiento',
      'En Revision',
      'Concluido',
      'Aprobado',
    ])
    .describe(
      'La fase actual del flujograma para la cual se está validando el documento.'
    ),
});
export type ValidacionDocumentoIaGcm01Input = z.infer<
  typeof ValidacionDocumentoIaGcm01InputSchema
>;

const ValidacionDocumentoIaGcm01OutputSchema = z.object({
  status: z
    .enum(['aprobado', 'rechazado'])
    .describe('El estado de la validación del documento.'),
  feedback: z
    .string()
    .describe('Retroalimentación detallada de la validación del documento.'),
});
export type ValidacionDocumentoIaGcm01Output = z.infer<
  typeof ValidacionDocumentoIaGcm01OutputSchema
>;

// Esquema extendido para el prompt interno que incluye las reglas de fase
const PromptInputSchema = ValidacionDocumentoIaGcm01InputSchema.extend({
  nombreDocumento: z.string(),
  instruccionValidacion: z.string(),
});

// Definición de las reglas de validación para cada fase
const phaseRules: Record<
  ValidacionDocumentoIaGcm01Input['phase'],
  {
    nombreDocumento: string;
    instruccionValidacion: string;
  }
> = {
  Identificacion: {
    nombreDocumento: 'Acta de Compromiso Institucional',
    instruccionValidacion:
      'Verificar estrictamente que el documento contenga el compromiso de las Autoridades Institucionales para auspiciar la estrategia de gestión de procesos.',
  },
  'En Levantamiento': {
    nombreDocumento: 'Mapa de Procesos, Cadena de Valor, Catálogo Institucional y Diagramas AS-IS',
    instruccionValidacion:
      'Verificar estrictamente la presencia de representaciones gráficas (BPMN) que muestren áreas claras de gestión y la interrelación actual de los procesos.',
  },
  'En Revision': {
    nombreDocumento: 'Diseño TO-BE y Matriz de Interrelación de Procesos',
    instruccionValidacion:
      'Verificar estrictamente la presencia de mejoras propuestas, eliminación de cuellos de botella y una articulación actualizada con los objetivos estratégicos institucionales.',
  },
  Concluido: {
    nombreDocumento: 'Borrador Final del Manual de Procesos / Instructivo',
    instruccionValidacion:
      'Verificar estrictamente la estructura completa del manual, incluyendo Objetivos, Alcance, Políticas, Flujogramas e instrucciones paso a paso.',
  },
  Aprobado: {
    nombreDocumento: 'Acta de Aprobación Firmada (Formato Página 48)',
    instruccionValidacion:
      'Verificar estrictamente la presencia de los 3 bloques de firmas: Elaboración: (Administrador / Analista de Procesos), Dirección Técnica: (Director Nacional de Procesos), Aprobación: (Director General del IESS).',
  },
};

const promptValidacionDocumentoIaGcm01 = ai.definePrompt({
  name: 'promptValidacionDocumentoIaGcm01',
  input: { schema: PromptInputSchema },
  output: { schema: ValidacionDocumentoIaGcm01OutputSchema },
  prompt: `Eres un auditor institucional de procesos estricto para el IESS, especializado en el modelo regulatorio GC-M01.
Tu tarea es evaluar el documento PDF provisto contra la siguiente regla de validación para la fase '{{{phase}}}'.

Documento requerido para esta fase: {{{nombreDocumento}}}
Instrucción de validación: {{{instruccionValidacion}}}

Analiza cuidadosamente el contenido del siguiente documento PDF.

{{media url=pdfDataUri}}

Si el documento cumple estrictamente con todas las condiciones de la instrucción de validación, el estado es "aprobado". De lo contrario, el estado es "rechazado".
En tu retroalimentación (feedback), debes proporcionar las razones técnicas específicas que llevaron a la aprobación o al rechazo, citando cualquier incumplimiento o confirmando el cumplimiento. Asegúrate de que la retroalimentación sea clara, concisa y profesional.

Responde únicamente en formato JSON con el siguiente esquema:
{
  "status": "aprobado" | "rechazado",
  "feedback": "[Razones técnicas aquí...]"
}
`,
});

const validacionDocumentoIaGcm01Flow = ai.defineFlow(
  {
    name: 'validacionDocumentoIaGcm01Flow',
    inputSchema: ValidacionDocumentoIaGcm01InputSchema,
    outputSchema: ValidacionDocumentoIaGcm01OutputSchema,
  },
  async (input) => {
    const rule = phaseRules[input.phase];

    if (!rule) {
      throw new Error(
        `Fase desconocida: ${input.phase}. No se pueden aplicar reglas de validación.`
      );
    }

    const { output } = await promptValidacionDocumentoIaGcm01({
      ...input,
      nombreDocumento: rule.nombreDocumento,
      instruccionValidacion: rule.instruccionValidacion,
    });
    return output!;
  }
);

export async function validacionDocumentoIaGcm01(
  input: ValidacionDocumentoIaGcm01Input
): Promise<ValidacionDocumentoIaGcm01Output> {
  return validacionDocumentoIaGcm01Flow(input);
}
