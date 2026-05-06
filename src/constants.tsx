import { TaskStatus, TaskPriority, TaskCategory, MaintenanceTask, TaskGroup, User } from './types';

export const MOCK_USERS: User[] = [
  { id: '1', name: 'João Silva', email: 'joao@IBPAZ.org', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Joao' },
  { id: '2', name: 'Maria Santos', email: 'maria@IBPAZ.org', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria' },
  { id: '3', name: 'Pedro Souza', email: 'pedro@IBPAZ.org', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pedro' },
];

export const GROUPS: TaskGroup[] = [
  { id: 'preventive', name: 'Manutenção em Andamento', color: '#1d4ed8' }, // Blue 700
  { id: 'waiting', name: 'Manutenção Aguardando Liberação', color: '#d97706' }, // Amber 600
  { id: 'improvements', name: 'Manutenção Concluída', color: '#059669' }, // Emerald 600
];

export const INITIAL_TASKS: MaintenanceTask[] = [
  {
    id: 't1',
    title: 'Revisão do Ar condicionado - Nave Central',
    description: 'Limpeza mensal dos filtros e verificação do gás.',
    status: TaskStatus.WORKING_ON_IT,
    priority: TaskPriority.HIGH,
    category: TaskCategory.PREVENTIVE,
    assigneeId: '1',
    requesterId: '2',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    groupId: 'preventive',
  },
  {
    id: 't2',
    title: 'Troca de lâmpadas queimadas - Hall de entrada',
    description: 'Foram identificadas 3 lâmpadas LED queimadas na entrada.',
    status: TaskStatus.DONE,
    priority: TaskPriority.LOW,
    category: TaskCategory.ELECTRICAL,
    assigneeId: '3',
    requesterId: '1',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    groupId: 'improvements',
  },
  {
    id: 't3',
    title: 'Vazamento no banheiro masculino (2º andar)',
    description: 'Vaso sanitário com descarga travada, gastando água.',
    status: TaskStatus.STUCK,
    priority: TaskPriority.CRITICAL,
    category: TaskCategory.PLUMBING,
    assigneeId: '1',
    requesterId: '3',
    dueDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    groupId: 'preventive',
  },
  {
    id: 't4',
    title: 'Pintura da sala das crianças',
    description: 'Pintura geral e reparo de infiltração na parede norte.',
    status: TaskStatus.NOT_STARTED,
    priority: TaskPriority.MEDIUM,
    category: TaskCategory.IMPROVEMENT,
    requesterId: '2',
    dueDate: new Date(Date.now() + 86400000 * 7).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    groupId: 'improvements',
  }
];
