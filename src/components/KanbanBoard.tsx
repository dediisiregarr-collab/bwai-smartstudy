import React from 'react';
import { Task, Course } from '../types';
import { ClipboardList, Calendar, Trash2, ArrowRight, ArrowLeft, CheckCircle2, Circle, AlertTriangle, CheckSquare } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  courses: Course[];
  onRemoveTask: (id: string) => void;
  onUpdateTaskStatus: (id: string, newStatus: 'todo' | 'progress' | 'completed') => void;
}

export default function KanbanBoard({
  tasks,
  courses,
  onRemoveTask,
  onUpdateTaskStatus,
}: KanbanBoardProps) {

  const getCourseInfo = (courseId: string) => {
    return courses.find(c => c.id === courseId);
  };

  // Ensure every task has a status; default to 'todo'
  const enhancedTasks = tasks.map(t => ({
    ...t,
    status: t.status || (t.completed ? 'completed' : 'todo')
  }));

  const todoTasks = enhancedTasks.filter(t => t.status === 'todo');
  const progressTasks = enhancedTasks.filter(t => t.status === 'progress');
  const completedTasks = enhancedTasks.filter(t => t.status === 'completed');

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case 'high': return <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />;
      case 'medium': return <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />;
      case 'low': return <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />;
      default: return null;
    }
  };

  const renderTaskCard = (task: any) => {
    const course = getCourseInfo(task.courseId);
    
    return (
      <div
        id={`kanban-card-${task.id}`}
        key={task.id}
        className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-xs hover:shadow-md transition-all space-y-3 relative group"
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {course && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 font-sans" style={{ color: course.color, backgroundColor: course.color + '10', borderColor: course.color + '20' }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: course.color }} />
                  {course.name.split(' (')[0]}
                </span>
              )}
              
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase font-mono flex items-center gap-1 ${
                task.urgency === 'high'
                  ? 'bg-rose-50 text-rose-600'
                  : task.urgency === 'medium'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}>
                {getUrgencyIcon(task.urgency)}
                {task.urgency === 'high' ? 'Penting' : task.urgency === 'medium' ? 'Sedang' : 'Santai'}
              </span>
            </div>

            <h4 className={`text-xs sm:text-sm font-bold text-slate-800 leading-snug line-clamp-2 ${task.status === 'completed' ? 'line-through text-slate-400' : ''}`}>
              {task.title}
            </h4>
          </div>

          <button
            id={`kanban-delete-btn-${task.id}`}
            onClick={() => onRemoveTask(task.id)}
            className="text-slate-300 hover:text-rose-600 p-1 rounded transition-colors self-start"
            title="Hapus tugas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Calendar Deadline details */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-sans">
          <Calendar className="w-3.5 h-3.5 text-slate-300" />
          <span>Deadline: {task.dueDate}</span>
        </div>

        {/* Action column movers */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
          
          {/* Moving left action */}
          {task.status !== 'todo' ? (
            <button
              id={`move-left-${task.id}`}
              onClick={() => {
                const prevStatus = task.status === 'completed' ? 'progress' : 'todo';
                onUpdateTaskStatus(task.id, prevStatus);
              }}
              className="text-[10px] text-slate-400 hover:text-indigo-600 font-semibold flex items-center gap-1 cursor-pointer hover:bg-slate-50 px-2 py-1 rounded transition-colors"
              title="Kembalikan status"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Kembali</span>
            </button>
          ) : (
            <div />
          )}

          {/* Moving right action */}
          {task.status !== 'completed' ? (
            <button
              id={`move-right-${task.id}`}
              onClick={() => {
                const nextStatus = task.status === 'todo' ? 'progress' : 'completed';
                onUpdateTaskStatus(task.id, nextStatus);
              }}
              className="text-[10px] text-indigo-600 hover:bg-indigo-50 font-bold flex items-center gap-1 cursor-pointer px-2.5 py-1.5 rounded transition-all shadow-xs"
            >
              <span>{task.status === 'todo' ? 'Kerjakan' : 'Selesaikan'}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          ) : (
            <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1 px-2.5 py-1 bg-emerald-50 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Selesai</span>
            </span>
          )}

        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      
      {/* Informative Grid Header banner */}
      <div className="bg-white border border-slate-150 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-2.5">
          <CheckSquare className="w-5.5 h-5.5 text-indigo-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-extrabold text-slate-800 text-sm sm:text-base font-sans leading-tight">Interactive Kanban Board (Manajemen Tugas)</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-sans leading-normal">
              Aturlah siklus hidup pekerjaan rumahmu secara mendalam. Pindahkan tugas dengan mudah ke kolom kerja agar AI bisa mengidentifikasi beban kognitifmu secara akurat.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-indigo-50/60 border border-indigo-100/40 p-2 rounded-xl text-xs font-semibold text-slate-700 font-mono">
          <span>🎯 Rasio Tugas: {completedTasks.length} / {enhancedTasks.length} Sukses</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Column 1: TODO */}
        <div className="bg-slate-100/60 border border-slate-200/40 rounded-2xl p-4 flex flex-col space-y-3 h-full min-h-[380px]">
          <div className="flex items-center justify-between border-b border-slate-200/50 pb-2 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-700 font-sans uppercase tracking-wide">Belum Dimulai</h3>
            </div>
            <span className="text-xs bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded-full font-mono">
              {todoTasks.length}
            </span>
          </div>

          <div className="flex-1 flex flex-col space-y-3 overflow-y-auto max-h-[500px] pr-1 custom-scrollbar">
            {todoTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl flex-1 flex flex-col items-center justify-center">
                <Circle className="w-6 h-6 text-slate-300 mx-auto stroke-dash" />
                <p className="mt-1">Tidak ada tugas tertunda.</p>
              </div>
            ) : (
              todoTasks.map(renderTaskCard)
            )}
          </div>
        </div>

        {/* Column 2: IN PROGRESS */}
        <div className="bg-indigo-50/30 border border-indigo-100/20 rounded-2xl p-4 flex flex-col space-y-3 h-full min-h-[380px]">
          <div className="flex items-center justify-between border-b border-indigo-100/60 pb-2 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-700 font-sans uppercase tracking-wide">Sedang Dikerjakan</h3>
            </div>
            <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full font-mono">
              {progressTasks.length}
            </span>
          </div>

          <div className="flex-1 flex flex-col space-y-3 overflow-y-auto max-h-[500px] pr-1 custom-scrollbar">
            {progressTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs border border-dashed border-indigo-100 rounded-xl flex-1 flex flex-col items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-indigo-300/60 mx-auto" />
                <p className="mt-1">Kosong, seret/kerjakan tugas ke sini!</p>
              </div>
            ) : (
              progressTasks.map(renderTaskCard)
            )}
          </div>
        </div>

        {/* Column 3: COMPLETED */}
        <div className="bg-emerald-50/20 border border-emerald-100/20 rounded-2xl p-4 flex flex-col space-y-3 h-full min-h-[380px]">
          <div className="flex items-center justify-between border-b border-emerald-100/60 pb-2 mb-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-xs sm:text-sm font-extrabold text-slate-700 font-sans uppercase tracking-wide">Telah Selesai</h3>
            </div>
            <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full font-mono">
              {completedTasks.length}
            </span>
          </div>

          <div className="flex-1 flex flex-col space-y-3 overflow-y-auto max-h-[500px] pr-1 custom-scrollbar">
            {completedTasks.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs border border-dashed border-emerald-100 rounded-xl flex-1 flex flex-col items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-200 mx-auto" />
                <p className="mt-1">Belum ada tugas terselesaikan.</p>
              </div>
            ) : (
              completedTasks.map(renderTaskCard)
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
