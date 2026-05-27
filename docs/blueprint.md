# **App Name**: IESS DNPR Flow (Gestor Ágil de Procesos)

## Core Features:

- Control de Acceso Multi-Nivel (RBAC): Seguridad empresarial basada en roles para Alta Gerencia y Analistas de Procesos con protección automática de rutas y guardias de navegación.
- Flujograma Interactivo GC-M01: Visualización secuencial del proceso mediante un Stepper interactivo que guía al usuario a través de las 5 fases obligatorias del modelo normativo IESS 2023.
- Gestión de Artefactos y Bloqueo por Fases: Sistema de carga de documentos específicos (Actas de Compromiso, Mapas BPMN, Manuales) que bloquea el avance del flujo hasta que el archivo requerido sea cargado.
- Evaluador de Documentos con IA: Herramienta (tool) de inteligencia artificial que audita PDFs para validar el cumplimiento de normativas de cada fase, incluyendo la verificación estricta de los 3 bloques de firmas institucionales.
- Importador Inteligente ETL: Módulo de ingesta masiva de archivos CSV para migrar matrices heredadas y auto-generar tareas en Firestore basadas en el porcentaje de avance actual del proceso.
- Tablero Estratégico de KPIs: Panel ejecutivo para el seguimiento de métricas de efectividad global, alertas de procesos críticos (CAIR) y análisis de cuellos de botella en el portafolio institucional.

## Style Guidelines:

- Primario: Azul Institucional IESS (#00539C) para reflejar autoridad y alineación con la identidad estatal.
- Fondo: Gris Cielo Profesional (#F8FAFC) que prioriza la legibilidad de datos masivos y documentos técnicos.
- Acentos: Naranja de Alerta (#F97316) para tareas pendientes y Verde de Éxito (#22C55E) para validaciones aprobadas por la IA.
- Tipografía 'Inter' o Sans-Serif moderna para garantizar claridad en tablas de datos y expedientes administrativos.
- Iconografía ejecutiva de líneas limpias mediante la librería 'Lucide-react' para identificar fases y tipos de documentos.
- Estructura de navegación por barra lateral con una vista de detalle centrada en un Stepper interactivo (vertical u horizontal) para el control del flujo documental.
- Efecto de pulso 'Escaneando/Analizando' durante el procesamiento de documentos por la IA y transiciones suaves de tipo slide-in para cambios de fase.