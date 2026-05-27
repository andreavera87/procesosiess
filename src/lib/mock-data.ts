import { Process, User } from './types';

export const currentUser: User = {
  id: 'user-1',
  name: 'Andrés López',
  email: 'andres.lopez@iess.gob.ec',
  role: 'Analista',
  avatarUrl: 'https://picsum.photos/seed/user1/100/100',
};

export const MOCK_PROCESSES: Process[] = [
  {
    id: 'proc-1',
    name: 'Gestión de Afiliación Voluntaria',
    code: 'DNPR-AF-001',
    owner: 'Dirección de Afiliación',
    analyst: 'Andrés López',
    advance: 25,
    status: 'activo',
    createdAt: '2023-10-15',
    tasks: [
      {
        id: 'task-1',
        nodeId: 1,
        phase: 'Identificacion',
        status: 'aprobado',
        evidenceUrl: '#',
        aiFeedback: 'Documento cumple con el Acta de Compromiso Institucional requerida.',
        updatedAt: '2023-10-16',
      },
      {
        id: 'task-2',
        nodeId: 2,
        phase: 'En Levantamiento',
        status: 'pendiente',
        updatedAt: '2023-10-20',
      },
    ],
  },
  {
    id: 'proc-2',
    name: 'Recaudación de Fondos de Reserva',
    code: 'DNPR-RC-002',
    owner: 'Dirección de Recaudación',
    analyst: 'Andrés López',
    advance: 0,
    status: 'activo',
    createdAt: '2023-11-01',
    tasks: [],
  },
  {
    id: 'proc-3',
    name: 'Optimización de Jubilación por Vejez',
    code: 'DNPR-JB-003',
    owner: 'Dirección de Pensiones',
    analyst: 'María García',
    advance: 75,
    status: 'critico',
    createdAt: '2023-08-10',
    tasks: [
      { id: 't1', nodeId: 1, phase: 'Identificacion', status: 'aprobado', updatedAt: '2023-08-11' },
      { id: 't2', nodeId: 2, phase: 'En Levantamiento', status: 'aprobado', updatedAt: '2023-08-25' },
      { id: 't3', nodeId: 3, phase: 'En Revision', status: 'aprobado', updatedAt: '2023-09-10' },
      { id: 't4', nodeId: 4, phase: 'Concluido', status: 'pendiente', updatedAt: '2023-10-05' },
    ],
  },
];
