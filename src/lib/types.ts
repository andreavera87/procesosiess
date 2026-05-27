export type PhaseStatus = 'Identificacion' | 'En Levantamiento' | 'En Revision' | 'Concluido' | 'Aprobado';

export interface ProcessTask {
  id: string;
  nodeId: number;
  phase: PhaseStatus;
  status: 'pendiente' | 'aprobado' | 'rechazado';
  evidenceUrl?: string;
  aiFeedback?: string;
  updatedAt: string;
}

export interface Process {
  id: string;
  name: string;
  code: string;
  owner: string;
  analyst: string;
  advance: number; // 0, 25, 50, 75, 100
  status: 'activo' | 'completado' | 'critico';
  createdAt: string;
  tasks: ProcessTask[];
}

export type UserRole = 'Alta Gerencia' | 'Analista';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}
