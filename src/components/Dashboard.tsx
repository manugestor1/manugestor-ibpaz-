import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { MaintenanceTask, TaskStatus, TaskPriority } from '../types';
import { CheckCircle2, Clock, AlertTriangle, Hammer, Hourglass } from 'lucide-react';

interface DashboardProps {
  tasks: MaintenanceTask[];
}

export default function Dashboard({ tasks }: DashboardProps) {
  // Stats
  const completed = tasks.filter(t => t.status === TaskStatus.DONE).length;
  const inProgress = tasks.filter(t => t.status === TaskStatus.WORKING_ON_IT).length;
  const stuck = tasks.filter(t => t.status === TaskStatus.STUCK).length;
  const waiting = tasks.filter(t => t.groupId === 'waiting' || t.status === TaskStatus.NOT_STARTED).length;
  const urgent = tasks.filter(t => t.priority === TaskPriority.CRITICAL || t.priority === TaskPriority.HIGH).length;

  const statusData = [
    { name: 'Feito', value: completed, color: '#10b981' },
    { name: 'Em Andamento', value: inProgress, color: '#fbbf24' },
    { name: 'Aguardando', value: waiting, color: '#6366f1' },
    { name: 'Travado', value: stuck, color: '#f43f5e' },
  ];

  const priorityData = [
    { name: 'Crítica', value: tasks.filter(t => t.priority === TaskPriority.CRITICAL).length },
    { name: 'Alta', value: tasks.filter(t => t.priority === TaskPriority.HIGH).length },
    { name: 'Média', value: tasks.filter(t => t.priority === TaskPriority.MEDIUM).length },
    { name: 'Baixa', value: tasks.filter(t => t.priority === TaskPriority.LOW).length },
  ];

  return (
    <div className="flex-1 bg-[#f5f6f8] overflow-auto p-10 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Resumo da Manutenção</h1>
          <p className="text-slate-500 font-medium">Indicadores de desempenho e status geral da infraestrutura</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-lg border border-slate-200">
           Sincronizado: Agora
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <StatCard icon={CheckCircle2} label="Concluídas" value={completed} color="text-emerald-500" bg="bg-emerald-50" />
        <StatCard icon={Clock} label="Em Andamento" value={inProgress} color="text-amber-500" bg="bg-amber-50" />
        <StatCard icon={Hourglass} label="Aguardando" value={waiting} color="text-indigo-500" bg="bg-indigo-50" />
        <StatCard icon={AlertTriangle} label="Críticas" value={urgent} color="text-rose-500" bg="bg-rose-50" />
        <StatCard icon={Hammer} label="Total Tarefas" value={tasks.length} color="text-slate-500" bg="bg-slate-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Status Chart */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-xl font-bold mb-8 text-slate-800 flex items-center justify-between">
            Status dos Chamados
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </h3>
          <div className="h-[320px]">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                </PieChart>
             </ResponsiveContainer>
             <div className="flex justify-center gap-8 mt-6">
                {statusData.map((s) => (
                  <div key={s.name} className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">{s.name} ({s.value})</span>
                  </div>
                ))}
             </div>
          </div>
        </div>

        {/* Priority Chart */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
           <h3 className="text-xl font-bold mb-8 text-slate-800">Carga por Prioridade</h3>
           <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" fontSize={11} fontWeight={700} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                  <YAxis fontSize={11} fontWeight={700} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, bg }: any) {
  return (
    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-6 transition-transform hover:-translate-y-1">
      <div className={`${bg} w-16 h-16 rounded-2xl flex items-center justify-center`}>
        <Icon size={32} className={color} />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-800 leading-none tracking-tight">{value}</p>
      </div>
    </div>
  );
}
