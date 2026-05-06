import { Home, Calendar, Layout, BarChart3, Users, Settings, Bell, HelpCircle, ChevronLeft, LogOut, ClipboardList } from 'lucide-react';
import { cn } from '../lib/utils';
import { auth, logout } from '../lib/firebase';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const user = auth.currentUser;
  
  const items = [
    { id: 'board', icon: Layout, label: 'Principais' },
    { id: 'request', icon: ClipboardList, label: 'Nova Solicitação' },
    { id: 'planner', icon: Calendar, label: 'Planejamento' },
    { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
    { id: 'team', icon: Users, label: 'Equipe' },
  ];

  return (
    <div className="w-64 h-full bg-[#1e1f21] text-white flex flex-col border-r border-slate-700/30 transition-all duration-300">
      {/* App Logo */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/20">M</div>
        <div className="flex flex-col">
          <span className="font-bold tracking-tight text-white/90">Manugestor</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">IBPAZ v1.0</span>
        </div>
      </div>

      {/* Primary Actions */}
      <div className="px-4 mb-8">
        <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 rounded-lg shadow-xl shadow-indigo-500/10 transition-all flex items-center justify-center gap-2 text-sm border border-indigo-500/50">
          Ordem de Serviços
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 space-y-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
              activeTab === item.id 
                ? "bg-slate-700/40 text-white ring-1 ring-white/10 shadow-inner" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            )}
          >
            <item.icon size={18} className={cn(
              activeTab === item.id ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300"
            )} />
            {item.label}
          </button>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="mt-auto p-4 border-t border-slate-700/30 space-y-2">
        <div className="flex items-center gap-3 px-3 py-3 mb-2 text-left">
          {user?.photoURL ? (
            <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-white/10 shadow-md" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-orange-400 flex items-center justify-center text-white text-[10px] font-bold border border-white/10">
              {user?.displayName?.[0] || user?.email?.[0] || 'U'}
            </div>
          )}
          <div className="flex flex-col min-w-0">
             <span className="text-xs font-semibold truncate text-white/90">{user?.displayName || 'Usuário'}</span>
             <span className="text-[10px] text-slate-500 truncate">{user?.email}</span>
          </div>
        </div>
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-400 hover:text-white transition-colors">
          <Settings size={18} />
          Configurações
        </button>
        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-rose-400 hover:text-rose-300 transition-colors"
        >
          <LogOut size={18} />
          Sair
        </button>
      </div>
    </div>
  );
}
