import React, { useState } from 'react';
import { Task, Course } from '../types';
import { Plus, Trash2, Calendar, ClipboardList, CheckCircle } from 'lucide-react';

interface TaskFormProps {
  tasks: Task[];
  courses: Course[];
  onAddTask: (task: Task) => void;
  onRemoveTask: (id: string) => void;
  onToggleTaskComplete: (id: string) => void;
}

export default function TaskForm({
  tasks,
  courses,
  onAddTask,
  onRemoveTask,
  onToggleTaskComplete,
}: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState(courses[0]?.id || '');
  const [dueDate, setDueDate] = useState('');
  const [urgency, setUrgency] = useState<'high' | 'medium' | 'low'>('medium');

  // Automatically select first course when courses load
  React.useEffect(() => {
    if (courses.length > 0 && !courseId) {
      setCourseId(courses[0].id);
    }
  }, [courses, courseId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseId) return;

    onAddTask({
      id: 'task_' + Date.now(),
      courseId,
      title: title.trim(),
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      urgency,
      completed: false,
      status: 'todo',
    });
    setTitle('');
    setDueDate('');
  };

  const getCourseInfo = (id: string) => {
    return courses.find((c) => c.id === id);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <ClipboardList className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-800 font-sans">Daftar Tugas & Deadline</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Judul Tugas / Deskripsi</label>
          <input
            id="task-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Laporan Akhir Praktikum"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Mata Kuliah</label>
            <select
              id="task-course-select"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
            >
              {courses.length === 0 ? (
                <option value="">-- Tambah Mata Kuliah Dulu --</option>
              ) : (
                courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Tenggat Waktu</label>
            <input
              id="task-due-date-input"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Tingkat Urgensi</label>
            <select
              id="task-urgency-select"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800 font-sans"
            >
              <option value="high">🔴 Tinggi (Crucial)</option>
              <option value="medium">🟡 Sedang (Normal)</option>
              <option value="low">🟢 Rendah (Relaks)</option>
            </select>
          </div>
        </div>

        <button
          id="add-task-btn"
          type="submit"
          disabled={courses.length === 0}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-medium text-sm rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Tambah Tugas
        </button>
      </form>

      {tasks.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-sm border border-dashed border-slate-100 rounded-lg">
          Belum ada tugas atau ujian terdaftar.
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {tasks.map((task) => {
            const course = getCourseInfo(task.courseId);
            return (
              <div
                id={`task-item-${task.id}`}
                key={task.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  task.completed
                    ? 'bg-slate-50/70 border-slate-100 opacity-65'
                    : 'bg-white border-slate-100 shadow-xs hover:border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 pr-2">
                  <button
                    id={`toggle-task-${task.id}`}
                    onClick={() => onToggleTaskComplete(task.id)}
                    className={`mt-0.5 rounded-full p-0.5 transition-colors focus:outline-none ${
                      task.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-emerald-500'
                    }`}
                  >
                    <CheckCircle className="w-5 h-5" fill={task.completed ? "currentColor" : "none"} />
                  </button>

                  <div className="min-w-0">
                    <p className={`text-sm font-medium text-slate-800 truncate ${task.completed ? 'line-through text-slate-400 font-sans' : ''}`}>
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-[11px] text-slate-400">
                      {course && (
                        <span className="flex items-center gap-1 font-sans">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: course.color }} />
                          {course.name}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        Tenggat: {task.dueDate}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase font-mono ${
                          task.urgency === 'high'
                            ? 'bg-red-50 text-red-600'
                            : task.urgency === 'medium'
                            ? 'bg-amber-50 text-amber-600'
                            : 'bg-emerald-50 text-emerald-600'
                        }`}
                      >
                        {task.urgency === 'high' ? 'Tinggi' : task.urgency === 'medium' ? 'Sedang' : 'Rendah'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  id={`remove-task-btn-${task.id}`}
                  onClick={() => onRemoveTask(task.id)}
                  className="p-1.5 hover:text-red-500 text-slate-400 transition-colors rounded-md hover:bg-red-55"
                  title="Hapus tugas"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
