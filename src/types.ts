export enum TaskStatus {
  NOT_STARTED = 'Not Started',
  WORKING_ON_IT = 'Working on it',
  STUCK = 'Stuck',
  DONE = 'Done',
  REJECTED = 'Rejected'
}

export enum TaskPriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export enum TaskCategory {
  CORRECTIVE = 'Corrective',
  PREVENTIVE = 'Preventive',
  IMPROVEMENT = 'Improvement',
  ELECTRICAL = 'Electrical',
  PLUMBING = 'Plumbing',
  GENERAL = 'General'
}

export interface User {
  id: string;
  name: string;
  avatar?: string;
  email: string;
}

export interface MaintenanceTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  assigneeId?: string;
  requesterId: string;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  groupId: string;
  scheduledTime?: string;
  estimatedDuration?: string;
  notifiedScheduled?: boolean;
}

export interface TaskGroup {
  id: string;
  name: string;
  color: string;
}
