import { motion, AnimatePresence } from 'motion/react';
import { useState, useMemo } from 'react';
import { ChevronDown, Plus, MoreHorizontal, User, Calendar, MessageSquare, Search, Filter, LayoutGrid, List, Trash2 } from 'lucide-react';
import { MaintenanceTask, TaskGroup, TaskStatus, TaskPriority, TaskCategory } from '../types';
import { cn } from '../lib/utils';
import StatusBadge from './StatusBadge';
import { MOCK_USERS } from '../constants';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { auth } from '../lib/firebase';
import { maintenanceService } from '../services/maintenanceService';
import { toast } from 'sonner';

interface BoardProps {
  groups: TaskGroup[];
  tasks: MaintenanceTask[];
  onAddTask: (groupId: string, title?: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<MaintenanceTask>) => void;
}

export default function Board({ groups, tasks, onAddTask, onUpdateTask }: BoardProps) {
  const [newTasks, setNewTasks] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'All'>('All');
  const [filterPriority, setFilterPriority] = useState<TaskPriority | 'All'>('All');
  const [filterCategory, setFilterCategory] = useState<TaskCategory | 'All'>('All');
  const [filterAssignee, setFilterAssignee] = useState<string | 'All'>('All');
  const [showFilters, setShowFilters] = useState(false);
  
  const user = auth.currentUser;

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'All' || task.status === filterStatus;
      const matchesPriority = filterPriority === 'All' || task.priority === filterPriority;
      const matchesCategory = filterCategory === 'All' || task.category === filterCategory;
      const matchesAssignee = filterAssignee === 'All' || task.assigneeId === filterAssignee;
      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAssignee;
    });
  }, [tasks, searchTerm, filterStatus, filterPriority, filterCategory, filterAssignee]);

  const handleCreateTask = async (groupId: string) => {
    const title = newTasks[groupId];
    if (!title?.trim()) return;
    try {
      await onAddTask(groupId, title);
      setNewTasks(prev => ({ ...prev, [groupId]: '' }));
      toast.success('Tarefa criada com sucesso!');
    } catch (error) {
      toast.error('Erro ao criar tarefa');
    }
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await onUpdateTask(taskId, { status });
      toast.success(`Status atualizado para ${status}`);
    } catch (error) {
      toast.error('Erro ao atualizar status');
    }
  };

  const handlePriorityChange = async (taskId: string, priority: TaskPriority) => {
    try {
      await onUpdateTask(taskId, { priority });
      toast.success(`Prioridade atualizada para ${priority}`);
    } catch (error) {
      toast.error('Erro ao atualizar prioridade');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
      try {
        await maintenanceService.deleteTask(taskId);
        toast.success('Tarefa excluída!');
      } catch (error) {
        toast.error('Erro ao excluir tarefa');
      }
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('All');
    setFilterPriority('All');
    setFilterCategory('All');
    setFilterAssignee('All');
  };

  const hasActiveFilters = searchTerm !== '' || filterStatus !== 'All' || filterPriority !== 'All' || filterCategory !== 'All' || filterAssignee !== 'All';

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[#f5f6f8] overflow-hidden">
      {/* Header */}
      <div className="h-16 px-8 bg-white border-b border-slate-200 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Manugestor IBPAZ</h1>
          <span className="text-slate-400 text-sm font-medium border-l border-slate-200 pl-3">Workspace Principal</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2 mr-2">
            {[1, 2, 3].map((i) => (
              <img 
                key={i} 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=User${i}`}
                className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 shadow-sm" 
                alt="user" 
              />
            ))}
            <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">+2</div>
          </div>
          <button 
            onClick={async () => {
              try {
                await onAddTask(groups[0]?.id || 'corrective');
                toast.success('Nova ordem de serviço criada');
              } catch (error) {
                toast.error('Erro ao criar item');
              }
            }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-lg font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
          >
            <Plus size={16} />
            Nova Ordem de Serviço
          </button>
        </div>
      </div>

      {/* Tabs / Toolbar */}
      <div className="bg-white border-b border-slate-200 px-8 py-2 flex items-center gap-8 shrink-0 text-slate-700">
        <div className="text-indigo-600 font-bold border-b-2 border-indigo-600 pb-2 text-sm cursor-pointer shadow-[0_2px_0_0_rgba(99,102,241,1)]">Tabela Principal</div>
        <div className="text-slate-400 font-bold pb-2 text-sm cursor-pointer hover:text-slate-600">Kanban</div>
        <div className="text-slate-400 font-bold pb-2 text-sm cursor-pointer hover:text-slate-600">Calendário</div>
        <div className="ml-auto flex items-center gap-4">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Pesquisar..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-1.5 text-xs text-slate-600 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48 bg-slate-50/50"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "p-1.5 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold uppercase tracking-wider",
              showFilters || hasActiveFilters ? "bg-indigo-50 text-indigo-600" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <Filter size={18} />
            Filtros
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-white border-b border-slate-200 px-8 py-4 overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label>
                <select 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="All">Todos os Status</option>
                  {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prioridade</label>
                <select 
                  value={filterPriority}
                  onChange={(e) => setFilterPriority(e.target.value as any)}
                  className="text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="All">Todas as Prioridades</option>
                  {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Categoria</label>
                <select 
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value as any)}
                  className="text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="All">Todas as Categorias</option>
                  {Object.values(TaskCategory).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Responsável</label>
                <select 
                  value={filterAssignee}
                  onChange={(e) => setFilterAssignee(e.target.value)}
                  className="text-xs font-bold text-slate-600 border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="All">Todos os Responsáveis</option>
                  {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>

               {hasActiveFilters && (
                <button 
                  onClick={clearFilters}
                  className="mt-5 text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors flex items-center gap-1 uppercase tracking-widest"
                >
                  <Trash2 size={14} />
                  Limpar Filtros
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-8 space-y-10 scrollbar-gutter-stable">
        {groups.map((group) => {
          const groupTasks = filteredTasks.filter(t => t.groupId === group.id);
          const groupColorClass = group.id === 'corrective' ? 'text-rose-600' : group.id === 'preventive' ? 'text-blue-600' : 'text-emerald-600';
          const borderClass = group.id === 'corrective' ? 'border-l-rose-500' : group.id === 'preventive' ? 'border-l-blue-500' : 'border-l-emerald-500';
          
          if (hasActiveFilters && groupTasks.length === 0) return null;

          return (
            <motion.div 
              key={group.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="group-container"
            >
              {/* Group Header */}
              <div className="flex items-center gap-2 mb-4 group/header">
                <ChevronDown size={18} className="text-slate-400 cursor-pointer" />
                <h3 className={cn("text-lg font-extrabold tracking-tight", groupColorClass)}>
                  {group.name}
                </h3>
                <span className="text-xs font-bold text-slate-400 bg-slate-200/50 px-2 py-0.5 rounded ml-2 uppercase tracking-tighter">
                  {groupTasks.length} Itens
                </span>
                <div className="opacity-0 group-hover/header:opacity-100 transition-opacity ml-auto flex items-center gap-3">
                   <button onClick={() => onAddTask(group.id)} className="text-slate-400 hover:text-slate-600"><Plus size={18} /></button>
                   <button className="text-slate-400 hover:text-slate-600"><MoreHorizontal size={18} /></button>
                </div>
              </div>

              {/* Table Container */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-2">
                <div className="grid grid-cols-[1fr_100px_120px_120px_120px_100px_100px_50px] items-center border-b border-slate-100 bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                  <div className="px-6 py-3">Tarefa</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Responsável</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Status</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Prioridade</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Cronograma</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Prazo</div>
                  <div className="px-4 py-3 text-center border-l border-slate-100/50">Local</div>
                  <div className="px-2 py-3 border-l border-slate-100/50 text-center"></div>
                </div>

                <div className="divide-y divide-slate-100">
                  {groupTasks.map((task) => {
                    const assignee = MOCK_USERS.find(u => u.id === task.assigneeId);
                    
                    return (
                      <div key={task.id} className="grid grid-cols-[1fr_100px_120px_120px_120px_100px_100px_50px] items-stretch text-sm text-slate-700 hover:bg-slate-50 transition-colors group/row">
                        {/* Title */}
                        <div className={cn("px-6 py-4 relative flex items-center justify-between min-w-0 border-l-[6px]", borderClass)}>
                           <div className="flex items-center gap-3 overflow-hidden w-full">
                              <input 
                                defaultValue={task.title}
                                onBlur={async (e) => {
                                  if (e.target.value !== task.title) {
                                    try {
                                      await onUpdateTask(task.id, { title: e.target.value });
                                      toast.success('Título atualizado');
                                    } catch (error) {
                                      toast.error('Erro ao atualizar título');
                                    }
                                  }
                                }}
                                className="font-medium truncate flex-1 bg-transparent border-none focus:ring-1 focus:ring-indigo-100 rounded px-1 -mx-1"
                              />
                           </div>
                           <MessageSquare size={14} className="text-slate-300 opacity-0 group-hover/row:opacity-100 transition-opacity ml-2 shrink-0" />
                        </div>

                        {/* Assignee */}
                        <div className="px-4 py-2 border-l border-slate-100 h-full flex items-center justify-center">
                          {assignee ? (
                            <img src={assignee.avatar} alt={assignee.name} className="w-8 h-8 rounded-full border border-slate-200 shadow-sm" title={assignee.name} />
                          ) : (
                            <div className="w-8 h-8 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-300">
                              <User size={14} />
                            </div>
                          )}
                        </div>

                        {/* Status */}
                        <div className="p-1 border-l border-slate-100 h-full flex items-stretch relative group/status">
                          <StatusBadge type="status" value={task.status} className="flex-1 rounded transition-transform active:scale-95 cursor-pointer shadow-sm shadow-black/5" />
                          <select 
                            className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            value={task.status}
                            onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                          >
                            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>

                        {/* Priority */}
                        <div className="p-1 border-l border-slate-100 h-full flex items-stretch relative group/priority">
                          <StatusBadge type="priority" value={task.priority} className="flex-1 rounded transition-transform active:scale-95 cursor-pointer shadow-sm shadow-black/5" />
                          <select 
                            className="absolute inset-0 opacity-0 cursor-pointer w-full"
                            value={task.priority}
                            onChange={(e) => handlePriorityChange(task.id, e.target.value as TaskPriority)}
                          >
                            {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>

                        {/* Schedule (formerly Update Date) */}
                        <div className="px-4 py-4 border-l border-slate-100 h-full flex items-center justify-center text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          {task.updatedAt ? format(new Date(task.updatedAt), "MMMM 'dia' d", { locale: ptBR }) : '-'}
                        </div>

                        {/* Due Date */}
                        <div className="px-4 py-4 border-l border-slate-100 h-full flex flex-col items-center justify-center">
                           <div className="text-xs font-bold text-slate-500 uppercase tracking-tighter">
                             {format(new Date(task.dueDate), 'dd MMM', { locale: ptBR })}
                           </div>
                           {task.scheduledTime && task.notifiedScheduled && (
                             <div className="text-[9px] font-black text-indigo-500 bg-indigo-50 px-1.5 py-0.5 rounded mt-1 animate-pulse">
                               Prev: {format(new Date(task.scheduledTime), 'HH:mm')}
                             </div>
                           )}
                        </div>

                        {/* Location */}
                        <div className="px-4 py-4 border-l border-slate-100 h-full flex items-center justify-center text-[11px] font-semibold text-slate-400">
                          Prédio IBPAZ
                        </div>

                         {/* Actions */}
                         <div className="px-2 py-4 border-l border-slate-100 h-full flex items-center justify-center">
                          <button 
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 hover:bg-rose-50 text-slate-300 hover:text-rose-500 rounded transition-colors opacity-0 group-hover/row:opacity-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                  
                  {/* Footer Action */}
                  <form 
                    onSubmit={(e) => { e.preventDefault(); handleCreateTask(group.id); }}
                    className="px-6 py-3 bg-slate-50/30 flex items-center gap-4 group/add"
                  >
                    <Plus size={16} className="text-slate-300 group-hover/add:text-indigo-500 transition-colors" />
                    <input 
                      type="text" 
                      placeholder="+ Nova ordem de serviço" 
                      value={newTasks[group.id] || ''}
                      onChange={(e) => setNewTasks(prev => ({ ...prev, [group.id]: e.target.value }))}
                      className="w-full bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-slate-300 text-slate-600"
                    />
                  </form>
                </div>
              </div>
            </motion.div>
          );
        })}
        
        {filteredTasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Search size={48} className="mb-4 opacity-20" />
            <p className="text-lg font-bold text-slate-800 tracking-tight">Nenhuma tarefa encontrada</p>
            <p className="text-sm font-medium">Tente ajustar seus filtros para ver mais resultados.</p>
            {hasActiveFilters && (
              <button 
                onClick={clearFilters}
                className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-500 transition-colors"
              >
                Limpar Todos os Filtros
              </button>
            )}
          </div>
        )}
      </div>

      {/* Activity Footer */}
      <footer className="h-10 bg-white border-t border-slate-200 px-8 flex items-center justify-between shrink-0">
        <div className="text-[10px] text-slate-400 uppercase font-bold flex gap-4 tracking-widest">
          <span>Última atualização: Hoje {format(new Date(), 'HH:mm')}</span>
          <span className="text-slate-200">•</span>
          <span>Sincronizado via IBPAZ Cloud</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)] animate-pulse"></div>
          <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Servidor Online</span>
        </div>
      </footer>
    </div>
  );
}

