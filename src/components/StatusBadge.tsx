import { TaskStatus, TaskPriority } from '../types';
import { cn } from '../lib/utils';

interface StatusBadgeProps {
  type: 'status' | 'priority';
  value: TaskStatus | TaskPriority;
  className?: string;
}

const statusColors: Record<TaskStatus, string> = {
  [TaskStatus.NOT_STARTED]: 'bg-slate-300 text-white',
  [TaskStatus.WORKING_ON_IT]: 'bg-amber-400 text-white',
  [TaskStatus.STUCK]: 'bg-rose-500 text-white',
  [TaskStatus.DONE]: 'bg-emerald-500 text-white',
  [TaskStatus.REJECTED]: 'bg-zinc-800 text-white',
};

const priorityColors: Record<TaskPriority, string> = {
  [TaskPriority.LOW]: 'bg-slate-400 text-white',
  [TaskPriority.MEDIUM]: 'bg-indigo-400 text-white',
  [TaskPriority.HIGH]: 'bg-orange-500 text-white',
  [TaskPriority.CRITICAL]: 'bg-rose-500 text-white',
};

export default function StatusBadge({ type, value, className }: StatusBadgeProps) {
  const colorClass = type === 'status' 
    ? statusColors[value as TaskStatus] 
    : priorityColors[value as TaskPriority];

  return (
    <div className={cn(
      "px-3 py-1 text-[11px] font-bold uppercase tracking-wider min-h-[36px] flex items-center justify-center text-center",
      colorClass,
      className
    )}>
      {value}
    </div>
  );
}
