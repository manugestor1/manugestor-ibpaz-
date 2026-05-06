import React, { useState } from 'react';
import { ClipboardList, Send, MapPin, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { maintenanceService } from '../services/maintenanceService';
import { auth } from '../lib/firebase';
import { TaskStatus, TaskPriority, TaskCategory } from '../types';
import { toast } from 'sonner';

export default function RequestForm() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: TaskCategory.GENERAL,
    priority: TaskPriority.MEDIUM,
    location: 'Prédio IBPAZ'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      toast.error('Você precisa estar logado para enviar uma solicitação.');
      return;
    }

    setLoading(true);
    try {
      await maintenanceService.createTask({
        title: formData.title,
        description: formData.description,
        category: formData.category,
        priority: formData.priority,
        status: TaskStatus.NOT_STARTED,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days deadline by default
        groupId: 'backlog', // Default group for new requests
      });
      
      setSubmitted(true);
      toast.success('Solicitação enviada com sucesso!');
    } catch (error) {
      console.error(error);
      toast.error('Ocorreu um erro ao enviar sua solicitação.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#f5f6f8] p-6">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-3xl shadow-xl border border-slate-200 text-center max-w-md w-full"
        >
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-8 mx-auto shadow-lg shadow-emerald-500/10">
            <CheckCircle2 size={40} />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight mb-4">Solicitação Enviada!</h1>
          <p className="text-slate-500 mb-10 font-medium tracking-tight">Sua ordem de serviço foi registrada. Nossa equipe de manutenção analisará o pedido em breve.</p>
          
          <button 
            onClick={() => {
              setSubmitted(false);
              setFormData({
                title: '',
                description: '',
                category: formData.category,
                priority: formData.priority,
                location: 'Prédio IBPAZ'
              });
            }}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black transition-all shadow-lg shadow-indigo-500/25 active:scale-95"
          >
            Abrir nova solicitação
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#f5f6f8] overflow-y-auto p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600">
              <ClipboardList size={24} />
            </div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tighter">Nova Ordem de Serviço</h1>
          </div>
          <p className="text-slate-500 font-medium italic">Registre uma demanda de manutenção ou reparo para a infraestrutura.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-8">
            <div className="grid grid-cols-1 gap-8">
              {/* Title */}
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] flex items-center gap-2">
                  <Info size={14} className="text-indigo-400" />
                  O que precisa ser feito?
                </label>
                <input 
                  required
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  placeholder="Ex: Trocar lâmpada do auditório principal"
                  className="w-full text-lg font-bold text-slate-800 border-none bg-slate-50 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300"
                />
              </div>

              {/* Description */}
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em] flex items-center gap-2">
                  <AlertCircle size={14} className="text-indigo-400" />
                  Detalhes do problema
                </label>
                <textarea 
                  required
                  value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                  placeholder="Descreva com detalhes o que está acontecendo..."
                  rows={4}
                  className="w-full text-base font-medium text-slate-700 border-none bg-slate-50 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-100 outline-none transition-all placeholder:text-slate-300 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {/* Category */}
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em]">Categoria</label>
                  <select 
                    value={formData.category}
                    onChange={e => setFormData(p => ({ ...p, category: e.target.value as TaskCategory }))}
                    className="w-full text-xs font-black text-slate-600 border-none bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-indigo-100 outline-none"
                  >
                    {Object.values(TaskCategory).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Priority */}
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em]">Prioridade</label>
                  <select 
                    value={formData.priority}
                    onChange={e => setFormData(p => ({ ...p, priority: e.target.value as TaskPriority }))}
                    className="w-full text-xs font-black text-slate-600 border-none bg-slate-50 rounded-xl p-3 focus:ring-2 focus:ring-indigo-100 outline-none"
                  >
                    {Object.values(TaskPriority).map(prio => (
                      <option key={prio} value={prio}>{prio}</option>
                    ))}
                  </select>
                </div>

                {/* Location */}
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.15em]">Localização</label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-500" />
                    <input 
                      value={formData.location}
                      onChange={e => setFormData(p => ({ ...p, location: e.target.value }))}
                      placeholder="Ex: Sala 04, 2º Andar"
                      className="w-full text-xs font-bold text-slate-700 border-none bg-slate-50 rounded-xl p-3 pl-10 focus:ring-2 focus:ring-indigo-100 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4">
             <button 
              type="button" 
              onClick={() => setFormData({ title: '', description: '', category: TaskCategory.GENERAL, priority: TaskPriority.MEDIUM, location: 'Prédio IBPAZ' })}
              className="px-8 py-4 text-xs font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors"
            >
              Limpar Campos
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-black flex items-center gap-3 transition-all shadow-lg shadow-indigo-500/25 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Enviando...' : (
                <>
                  <Send size={18} />
                  Enviar Solicitação
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-12 p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100/50 flex gap-4">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 shrink-0">
            <Info size={20} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-indigo-900 uppercase tracking-tight">O que acontece agora?</h4>
            <p className="text-xs text-indigo-700/70 font-medium leading-relaxed">
              Sua solicitação entrará no nosso **Backlog de Manutenção**. O administrador da equipe irá avaliar a prioridade e atribuir um técnico para realizar o conserto. Você poderá acompanhar o status na aba principal do sistema.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
