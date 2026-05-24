import React, { useState } from 'react';
import { Course } from '../types';
import { Plus, Trash2, BookOpen, AlertCircle } from 'lucide-react';

interface CourseFormProps {
  courses: Course[];
  onAddCourse: (course: Course) => void;
  onRemoveCourse: (id: string) => void;
}

const PRESET_COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#d946ef', // Fuchsia
];

export default function CourseForm({ courses, onAddCourse, onRemoveCourse }: CourseFormProps) {
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [color, setColor] = useState(PRESET_COLORS[6]); // default indigo

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddCourse({
      id: 'course_' + Date.now(),
      name: name.trim(),
      difficulty,
      color,
    });
    setName('');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-slate-800">Daftar Mata Kuliah</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 mb-6">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Nama Mata Kuliah</label>
          <input
            id="course-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Algoritma & Struktur Data"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1">Tingkat Kesulitan</label>
            <select
              id="course-difficulty-select"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-800"
            >
              <option value="easy">Mudah (Easy)</option>
              <option value="medium">Sedang (Medium)</option>
              <option value="hard">Sulit (Hard)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 mb-1 font-sans">Warna Label</label>
            <div className="flex flex-wrap gap-2 pt-1 h-10 items-center">
              {PRESET_COLORS.map((c) => (
                <button
                  id={`color-btn-${c}`}
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-5 h-5 rounded-full transition-transform ${color === c ? 'ring-2 ring-indigo-500 scale-125' : 'hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                  title="Pilih warna"
                />
              ))}
            </div>
          </div>
        </div>

        <button
          id="add-course-btn"
          type="submit"
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Mata Kuliah
        </button>
      </form>

      {courses.length === 0 ? (
        <div className="text-center py-6 text-slate-400 text-sm border border-dashed border-slate-100 rounded-lg">
          Belum ada mata kuliah dimasukkan.
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
          {courses.map((course) => (
            <div
              id={`course-item-${course.id}`}
              key={course.id}
              className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: course.color }} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{course.name}</p>
                  <p className="text-[10px] text-slate-400 capitalize flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 flex-shrink-0" />
                    Tingkat: {course.difficulty === 'easy' ? 'Mudah' : course.difficulty === 'medium' ? 'Sedang' : 'Sulit'}
                  </p>
                </div>
              </div>
              <button
                id={`remove-course-btn-${course.id}`}
                onClick={() => onRemoveCourse(course.id)}
                className="p-1 hover:text-red-500 text-slate-400 transition-colors rounded-md hover:bg-red-50"
                title="Hapus mata kuliah"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
