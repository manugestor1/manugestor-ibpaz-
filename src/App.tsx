/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Board from './components/Board';
import Dashboard from './components/Dashboard';
import AdminPlanner from './components/AdminPlanner';
import RequestForm from './components/RequestForm';
import { MaintenanceTask, TaskGroup, TaskStatus, TaskPriority, TaskCategory } from './types';
import { GROUPS } from './constants';
import { motion, AnimatePresence } from 'motion/react';
import { auth, signInWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { maintenanceService } from './services/maintenanceService';
import { LogIn, Loader2 } from 'lucide-react';
import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('board');
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const [groups] = useState<TaskGroup[]>(GROUPS);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      return;
    }

    const unsubscribeTasks = maintenanceService.subscribeTasks((updatedTasks) => {
      setTasks(updatedTasks);
    });

    return () => unsubscribeTasks();
  }, [user]);

  const handleAddTask = async (groupId: string, title?: string) => {
    if (!user) return;
    
    await maintenanceService.createTask({
      title: title || 'Nova Tarefa',
      description: '',
      status: TaskStatus.NOT_STARTED,
      priority: TaskPriority.MEDIUM,
      category: TaskCategory.GENERAL,
      groupId: groupId,
      dueDate: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days from now
    });
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<MaintenanceTask>) => {
    if (!user) return;
    await maintenanceService.updateTask(taskId, updates);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#f5f6f8]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#f5f6f8] p-6">
        <div className="bg-white p-12 rounded-3xl shadow-xl border border-slate-200 text-center max-w-md w-full">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-4xl mb-8 mx-auto shadow-lg shadow-indigo-500/20">M</div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-2">Manugestor</h1>
          <p className="text-slate-500 mb-10 font-medium tracking-tight">Acesse o sistema de gestão de infraestrutura da igreja</p>
          
          <button 
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-4 bg-white hover:bg-slate-50 text-slate-700 font-bold py-4 px-6 rounded-2xl border-2 border-slate-200 transition-all active:scale-95 shadow-sm"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/layout/google.svg" alt="Google" className="w-6 h-6" />
            Entrar com Google
          </button>
          
          <p className="mt-8 text-xs text-slate-400 font-bold uppercase tracking-widest">Acesso restrito a colaboradores autorizados</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white font-sans antialiased text-slate-800">
      <Toaster position="top-right" richColors />
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="flex-1 flex flex-col min-w-0">
        <AnimatePresence mode="wait">
          {activeTab === 'board' && (
            <motion.div 
              key="board"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <Board 
                groups={groups} 
                tasks={tasks} 
                onAddTask={handleAddTask} 
                onUpdateTask={handleUpdateTask} 
              />
            </motion.div>
          )}

          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <Dashboard tasks={tasks} />
            </motion.div>
          )}

          {activeTab === 'request' && (
            <motion.div 
              key="request"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <RequestForm />
            </motion.div>
          )}

          {activeTab === 'planner' && (
            <motion.div 
              key="planner"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col min-h-0"
            >
              <AdminPlanner tasks={tasks} onUpdateTask={handleUpdateTask} />
            </motion.div>
          )}

          {activeTab !== 'board' && activeTab !== 'dashboard' && activeTab !== 'planner' && (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="flex-1 flex items-center justify-center text-slate-400"
            >
              <div className="text-center">
                <p className="text-xl font-black text-slate-800 tracking-tight mb-1">Coming Soon</p>
                <p className="text-sm font-medium">Esta funcionalidade está em desenvolvimento.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
