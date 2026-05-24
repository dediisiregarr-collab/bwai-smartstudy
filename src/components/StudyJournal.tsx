import React, { useState } from 'react';
import { Course, StudyNote } from '../types';
import { BookOpen, Plus, Trash2, Calendar, FileText, CheckCircle2, ChevronRight, PenTool } from 'lucide-react';

interface StudyJournalProps {
  courses: Course[];
  notes: StudyNote[];
  onAddNote: (note: StudyNote) => void;
  onUpdateNote: (id: string, updatedContent: string, updatedTitle: string) => void;
  onRemoveNote: (id: string) => void;
}

export default function StudyJournal({
  courses,
  notes,
  onAddNote,
  onUpdateNote,
  onRemoveNote,
}: StudyJournalProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || 'all');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  
  // Note editing state
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteCourseId, setNewNoteCourseId] = useState(courses[0]?.id || '');

  // Automatically sync editing states when active note changes
  React.useEffect(() => {
    if (activeNoteId) {
      const activeNote = notes.find(n => n.id === activeNoteId);
      if (activeNote) {
        setEditTitle(activeNote.title);
        setEditContent(activeNote.content);
      }
    } else {
      setEditTitle('');
      setEditContent('');
    }
  }, [activeNoteId, notes]);

  // Adjust default values on course changes
  React.useEffect(() => {
    if (courses.length > 0 && !newNoteCourseId) {
      setNewNoteCourseId(courses[0].id);
    }
  }, [courses, newNoteCourseId]);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteCourseId) return;

    const finalTitle = newNoteTitle.trim() || `Catatan Belajar Baru`;
    const newNote: StudyNote = {
      id: 'note_' + Date.now(),
      courseId: newNoteCourseId,
      title: finalTitle,
      content: 'Tulis ringkasan materi kuliah, peta pemikiran, atau daftar kueri penting di sini...',
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddNote(newNote);
    setNewNoteTitle('');
    setActiveNoteId(newNote.id); // auto select newly created note
  };

  const handleSaveEdit = () => {
    if (activeNoteId) {
      onUpdateNote(activeNoteId, editContent, editTitle.trim() || 'Judul Kosong');
    }
  };

  const filteredNotes = selectedCourseId === 'all'
    ? notes
    : notes.filter(n => n.courseId === selectedCourseId);

  const getCourseOfNote = (note: StudyNote) => {
    return courses.find(c => c.id === note.courseId);
  };

  const activeNote = notes.find(n => n.id === activeNoteId);
  const activeNoteCourse = activeNote ? getCourseOfNote(activeNote) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* Left Column: Sidebar with notes list & filter stats */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Course Filter Dropdown / Tags */}
        <div className="bg-white p-4 rounded-xl border border-slate-150 shadow-xs">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-sans">
            Saring Menurut Subjek
          </label>
          <select
            id="journal-course-filter"
            value={selectedCourseId}
            onChange={(e) => {
              setSelectedCourseId(e.target.value);
              setActiveNoteId(null);
            }}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-700 bg-slate-50"
          >
            <option value="all">📚 Semua Mata Kuliah ({notes.length})</option>
            {courses.map(c => {
              const count = notes.filter(n => n.courseId === c.id).length;
              return (
                <option key={c.id} value={c.id}>
                  {c.name} ({count})
                </option>
              );
            })}
          </select>
        </div>

        {/* Quick Create Note Card */}
        {courses.length > 0 && (
          <form onSubmit={handleCreateNote} className="bg-gradient-to-br from-indigo-50/50 to-slate-50 border border-indigo-100/50 p-4 rounded-xl shadow-xs space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 font-sans uppercase">
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Lembar Catatan Baru</span>
            </div>
            
            <div className="space-y-2">
              <input
                id="note-new-title-input"
                type="text"
                placeholder="Judul (misal: 'Kueri DDL SQL')"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                required
              />

              <div className="flex gap-2">
                <select
                  id="note-new-course-select"
                  value={newNoteCourseId}
                  onChange={(e) => setNewNoteCourseId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none text-slate-600 bg-white"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <button
                  id="submit-new-note-btn"
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Buat
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Notes Items list container */}
        <div className="bg-white rounded-xl border border-slate-150 shadow-xs max-h-[380px] overflow-y-auto custom-scrollbar">
          <div className="p-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 font-sans">Daftar Jurnal Aktif</span>
            <span className="text-[10px] bg-slate-200 text-slate-600 font-bold font-mono px-2 py-0.5 rounded-full">
              {filteredNotes.length} Lembar
            </span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-400 text-xs space-y-1.5 font-sans">
              <FileText className="w-8 h-8 mx-auto text-slate-200" />
              <p>Belum ada catatan terdaftar di subjek ini.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotes.map(note => {
                const noteCourse = getCourseOfNote(note);
                const isActive = note.id === activeNoteId;
                
                return (
                  <button
                    id={`note-item-btn-${note.id}`}
                    key={note.id}
                    onClick={() => setActiveNoteId(note.id)}
                    className={`w-full text-left p-3.5 transition-all flex items-start gap-2.5 relative cursor-pointer ${
                      isActive
                        ? 'bg-indigo-50/60'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r" />
                    )}
                    
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {note.createdAt}
                        </span>
                        {noteCourse && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1" style={{ color: noteCourse.color, borderColor: noteCourse.color + '30', backgroundColor: noteCourse.color + '10' }}>
                            {noteCourse.name.split(' (')[0]}
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-800 line-clamp-1">
                        {note.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 font-mono leading-relaxed">
                        {note.content}
                      </p>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-300 self-center" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Right Column: Active note editor canvas */}
      <div className="lg:col-span-8">
        {activeNote ? (
          <div className="bg-white rounded-xl border border-slate-150 shadow-xs p-5 flex flex-col h-full min-h-[440px]">
            
            {/* Note Editor Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                  <PenTool className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">Papan Pengedit Jurnal</span>
                    {activeNoteCourse && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full" style={{ color: activeNoteCourse.color, backgroundColor: activeNoteCourse.color + '12' }}>
                        ● {activeNoteCourse.name}
                      </span>
                    )}
                  </div>
                  <input
                    id="note-editor-title-field"
                    type="text"
                    value={editTitle}
                    onChange={(e) => {
                      setEditTitle(e.target.value);
                      onUpdateNote(activeNoteId, editContent, e.target.value);
                    }}
                    className="text-base font-bold text-slate-800 focus:outline-none focus:border-b focus:border-indigo-400 w-full max-w-sm sm:max-w-md bg-transparent border-b border-transparent pb-0.5 mt-0.5 font-sans"
                    placeholder="Judul Lembar Catatan"
                  />
                </div>
              </div>

              {/* Delete Note action */}
              <button
                id="delete-note-canvas-btn"
                onClick={() => {
                  if (confirm("Hapus lembar catatan belajar ini secara permanen dari jurnal?")) {
                    onRemoveNote(activeNoteId);
                    setActiveNoteId(null);
                  }
                }}
                className="flex items-center gap-1.5 text-xs text-rose-500 hover:bg-rose-50 hover:text-rose-600 px-3 py-2 rounded-md transition-all self-end cursor-pointer font-bold"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus Lembaran</span>
              </button>
            </div>

            {/* Note Editor Canvas Area */}
            <div className="flex-1 flex flex-col space-y-3">
              <textarea
                id="note-editor-content-field"
                value={editContent}
                onChange={(e) => {
                  setEditContent(e.target.value);
                  onUpdateNote(activeNoteId, e.target.value, editTitle);
                }}
                className="w-full flex-1 p-4 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-700 bg-slate-50/40 font-sans leading-relaxed resize-none h-[280px] custom-scrollbar"
                placeholder="Tulis draf kognitif belajarmu di sini. Semua perubahan tersimpan otomatis ke penyimpanan lokal mahasiswa secara realtime..."
              />

              <div className="flex items-center justify-between text-slate-400 text-[11px] font-mono px-1">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Tersimpan Otomatis di Penyimpanan Lokal</span>
                </span>
                <span>{editContent.length} Karakter</span>
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-150 shadow-xs p-12 text-center flex flex-col items-center justify-center min-h-[440px] space-y-4">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h3 className="font-extrabold text-slate-700 text-base font-sans">Jurnal Akademis Terbuka</h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Pilih salah satu catatan dari bilah sisi kiri untuk mengedit rencana studi, ringkasan kueri basis data, atau target ujian. Kamu juga bisa merekam ide baru secara instan!
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
