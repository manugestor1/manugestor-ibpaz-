import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight, 
  UserPlus, 
  CalendarDays,
  Filter
} from 'lucide-react';
import { MaintenanceTask, TaskStatus, TaskPriority } from '../types';
import { cn } from '../lib/utils';
import { format, isToday, isPast, isFuture, isSameDay, addDays, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MOCK_USERS } from '../constants';
import StatusBadge from './StatusBadge';
import { toast } from 'sonner';

interface AdminPlannerProps {
  tasks: MaintenanceTask[];
  onUpdateTask: (taskId: string, updates: Partial<MaintenanceTask>) => void;
}

export default function AdminPlanner({ tasks, onUpdateTask }: AdminPlannerProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Categorização das tarefas
  const agenda = useMemo(() => {
    const overdue = tasks.filter(t => t.status !== TaskStatus.DONE && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)));
    const today = tasks.filter(t => isToday(new Date(t.dueDate)));
    const later = tasks.filter(t => isFuture(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)));
    
    return { overdue, today, later };
  }, [tasks]);

  return (
    <div className="flex-1 bg-[#f5f6f8] flex overflow-hidden">
      {/* Left Column: Agenda View */}
      <div className="flex-1 overflow-auto p-8 space-y-8">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight">Agenda Admin</h1>
            <p className="text-slate-500 font-medium italic">Gestão operacional e priorização diária</p>
          </div>
          <div className="flex gap-2">
             <button className="bg-white border border-slate-200 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 flex items-center gap-2 hover:bg-slate-50 transition-colors">
                <CalendarDays size={16} className="text-indigo-500" />
                Visualizar Mês
             </button>
             <button className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20">
                <Filter size={16} />
                Filtrar Demandas
             </button>
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-10">
          {/* Overdue Section */}
          {agenda.overdue.length > 0 && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-600">
                  <AlertCircle size={20} />
                </div>
                <div>
                   <h2 className="text-lg font-black text-rose-600 uppercase tracking-tighter">Vencidas e Atrasadas</h2>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{agenda.overdue.length} Itens Críticos</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {agenda.overdue.map(task => (
                  <TaskPlannerCard key={task.id} task={task} onUpdate={onUpdateTask} variant="danger" />
                ))}
              </div>
            </section>
          )}

          {/* Today Section */}
          <section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 text-xs font-black shadow-sm">
                  {format(new Date(), 'dd')}
                </div>
                <div>
                   <h2 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Cronograma de Hoje</h2>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-white px-3 py-1.5 rounded-full border border-slate-100">
                <Clock size={14} className="text-amber-500" />
                {agenda.today.length} Atividades
              </div>
            </div>

            <div className="relative pl-8 border-l-2 border-dashed border-slate-200 space-y-8 py-2">
              {agenda.today.length > 0 ? (
                agenda.today
                  .sort((a, b) => {
                    if (!a.scheduledTime) return 1;
                    if (!b.scheduledTime) return -1;
                    return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
                  })
                  .map((task, index) => (
                    <div key={task.id} className="relative group">
                      {/* Timeline dot */}
                      <div className="absolute -left-[37px] top-4 w-4 h-4 bg-white border-4 border-amber-500 rounded-full z-10 shadow-sm transition-transform group-hover:scale-125" />
                      
                      {/* Time Marker */}
                      <div className="absolute -left-20 top-3 text-[10px] font-black text-slate-400 uppercase tracking-tighter text-right w-12">
                        {task.scheduledTime ? format(new Date(task.scheduledTime), 'HH:mm') : '??:??'}
                      </div>

                      <TaskTimelineCard task={task} onUpdate={onUpdateTask} />
                    </div>
                  ))
              ) : (
                <div className="ml-4 bg-white border-2 border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 font-medium italic">
                  Nenhuma demanda agendada para hoje.
                </div>
              )}
            </div>
          </section>

          {/* Future Section */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
                <CalendarIcon size={20} />
              </div>
              <div>
                 <h2 className="text-lg font-black text-slate-800 uppercase tracking-tighter">Próximos Dias</h2>
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Programação Semanal</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3">
              {agenda.later.map(task => (
                <TaskPlannerCard key={task.id} task={task} onUpdate={onUpdateTask} variant="info" />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Right Column: User Management / Availability (Simplified) */}
      <div className="w-80 bg-white border-l border-slate-200 p-8 flex flex-col shrink-0">
        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Equipe de Manutenção</h3>
        <div className="space-y-6">
          {MOCK_USERS.map(user => {
            const userTasks = tasks.filter(t => t.assigneeId === user.id && t.status !== TaskStatus.DONE);
            return (
              <div key={user.id} className="group">
                <div className="flex items-center gap-3 mb-3">
                  <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full border border-slate-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{userTasks.length} tarefas ativas</p>
                  </div>
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    userTasks.length > 3 ? "bg-amber-500" : "bg-emerald-500"
                  )} />
                </div>
                {/* Micro chart of user load */}
                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-500 transition-all" 
                    style={{ width: `${Math.min((userTasks.length / 5) * 100, 100)}%` }} 
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 p-6 bg-indigo-50 rounded-2xl border border-indigo-100">
          <h4 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-2 text-center">Resumo da Carga</h4>
          <div className="text-3xl font-black text-indigo-600 text-center mb-1">
            {tasks.filter(t => t.status !== TaskStatus.DONE).length}
          </div>
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest text-center">Demandas em Aberto</p>
        </div>
      </div>
    </div>
  );
}

interface TaskTimelineCardProps {
  key?: string | number;
  task: MaintenanceTask;
  onUpdate: (taskId: string, updates: Partial<MaintenanceTask>) => void;
}

function TaskTimelineCard({ task, onUpdate }: TaskTimelineCardProps) {
  return (
    <motion.div 
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center gap-6 shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[9px] font-black text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded uppercase tracking-tighter">#{task.id.slice(0, 4)}</span>
          <StatusBadge type="priority" value={task.priority} className="text-[9px] px-1.5 py-0.5" />
        </div>
        
        <h4 className="text-base font-black text-slate-800 truncate mb-2">{task.title}</h4>
        
        <div className="flex items-center gap-5">
           <div className="flex items-center gap-2 shrink-0">
              <img src={MOCK_USERS.find(u => u.id === task.assigneeId)?.avatar} className="w-6 h-6 rounded-full border-2 border-white shadow-sm" alt="" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                {MOCK_USERS.find(u => u.id === task.assigneeId)?.name || 'Ninguém'}
              </span>
           </div>

           <div className="flex items-center gap-4 border-l border-slate-100 pl-4">
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Início</span>
                <input 
                  type="time" 
                  value={task.scheduledTime ? format(new Date(task.scheduledTime), 'HH:mm') : ''}
                  onChange={async (e) => {
                    const time = e.target.value;
                    const date = new Date();
                    const [hours, minutes] = time.split(':');
                    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
                    try {
                      await onUpdate(task.id, { scheduledTime: date.toISOString() });
                      toast.success('Horário definido');
                    } catch (error) {
                      toast.error('Erro ao definir horário');
                    }
                  }}
                  className="text-[11px] font-black text-amber-600 bg-amber-50 rounded px-1.5 py-0.5 border-none focus:ring-1 focus:ring-amber-200"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Duração</span>
                <input 
                  placeholder="Ex: 1h"
                  value={task.estimatedDuration || ''}
                  onChange={async (e) => {
                    // Lazy update on blur ideally, but for now simple input
                    if (e.target.value !== task.estimatedDuration) {
                       await onUpdate(task.id, { estimatedDuration: e.target.value });
                    }
                  }}
                  className="text-[11px] font-black text-slate-700 bg-slate-50 rounded px-1.5 py-0.5 border-none focus:ring-1 focus:ring-indigo-100 w-12"
                />
              </div>
           </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
         <div className="w-32 flex flex-col gap-1">
           <StatusBadge type="status" value={task.status} className="rounded-xl border border-slate-100" />
           {task.scheduledTime && (
             <button 
               onClick={async () => {
                 try {
                   await onUpdate(task.id, { notifiedScheduled: true });
                   toast.success('Solicitante notificado sobre a previsão!');
                 } catch (error) {
                   toast.error('Erro ao notificar solicitante');
                 }
               }}
               disabled={task.notifiedScheduled}
               className={cn(
                 "text-[9px] font-black uppercase tracking-tighter py-1 rounded transition-all",
                 task.notifiedScheduled 
                   ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                   : "bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white"
               )}
             >
               {task.notifiedScheduled ? 'Solicitante Notificado' : 'Informar Previsão'}
             </button>
           )}
         </div>
         <button 
          onClick={() => onUpdate(task.id, { status: TaskStatus.DONE })}
          className="w-10 h-10 bg-emerald-50 hover:bg-emerald-500 hover:text-white text-emerald-600 rounded-xl flex items-center justify-center transition-all border border-emerald-100 shadow-sm"
          title="Concluir"
        >
          <CheckCircle2 size={20} />
        </button>
      </div>
    </motion.div>
  );
}

interface TaskPlannerCardProps {
  key?: string | number;
  task: MaintenanceTask;
  onUpdate: (taskId: string, updates: Partial<MaintenanceTask>) => void;
  variant: 'danger' | 'warning' | 'info';
}

function TaskPlannerCard({ task, onUpdate, variant }: TaskPlannerCardProps) {
  const borderClass = {
    danger: 'border-l-rose-500',
    warning: 'border-l-amber-500',
    info: 'border-l-indigo-500'
  }[variant];

  return (
    <motion.div 
      whileHover={{ scale: 1.005 }}
      className={cn(
        "bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-6 shadow-sm hover:shadow-md transition-all group border-l-[6px]",
        borderClass
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-tighter">#{task.id.slice(0, 4)}</span>
          <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{task.category}</span>
        </div>
        <h4 className="text-base font-bold text-slate-800 truncate">{task.title}</h4>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <Clock size={14} />
            <span>Prazo: {format(new Date(task.dueDate), 'dd/MM')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 group/assign">
             <UserPlus size={14} className="text-indigo-400" />
             <select 
               value={task.assigneeId || ''}
               onChange={async (e) => {
                 const newAssigneeId = e.target.value;
                 const userName = MOCK_USERS.find(u => u.id === newAssigneeId)?.name;
                 try {
                   await onUpdate(task.id, { assigneeId: newAssigneeId });
                   toast.success(`Tarefa atribuída a ${userName}`);
                 } catch (error) {
                   toast.error('Erro ao atribuir tarefa');
                 }
               }}
               className="bg-transparent border-none focus:ring-0 cursor-pointer hover:text-indigo-600 transition-colors py-0 px-1 -ml-1 pr-6"
             >
               <option value="" disabled>Selecionar responsável</option>
               {MOCK_USERS.map(u => (
                 <option key={u.id} value={u.id}>{u.name}</option>
               ))}
             </select>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-[120px]">
          <StatusBadge type="status" value={task.status} className="rounded-xl" />
        </div>
        <button 
          onClick={async () => {
            const assignee = MOCK_USERS.find(u => u.id === task.assigneeId);
            try {
              await onUpdate(task.id, { dueDate: addDays(new Date(), 1).toISOString() });
              toast.success(`Prazo alterado para amanhã. ${assignee?.name || 'O responsável'} foi notificado.`);
            } catch (error) {
              toast.error('Erro ao adiar tarefa');
            }
          }}
          className="w-10 h-10 bg-slate-50 hover:bg-amber-100 hover:text-amber-600 text-slate-300 rounded-xl flex items-center justify-center transition-all border border-slate-100"
          title="Adiar para amanhã"
        >
          <CalendarIcon size={18} />
        </button>
        <button 
          onClick={async () => {
            try {
              await onUpdate(task.id, { status: TaskStatus.DONE });
              toast.success('Tarefa concluída!');
            } catch (error) {
              toast.error('Erro ao concluir tarefa');
            }
          }}
          className="w-10 h-10 bg-slate-50 hover:bg-emerald-500 hover:text-white text-slate-300 rounded-xl flex items-center justify-center transition-all border border-slate-100"
          title="Marcar como concluído"
        >
          <CheckCircle2 size={20} />
        </button>
        <button className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
          <ChevronRight size={20} />
        </button>
      </div>
    </motion.div>
  );
}
