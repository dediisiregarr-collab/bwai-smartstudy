import React, { useState, useEffect } from 'react';
import { Course, Task, UserPreferences, StudyScheduleResult, StudyNote } from './types';
import CourseForm from './components/CourseForm';
import TaskForm from './components/TaskForm';
import ScheduleTimeline from './components/ScheduleTimeline';
import TipsAndBurnout from './components/TipsAndBurnout';
import KanbanBoard from './components/KanbanBoard';
import StudyJournal from './components/StudyJournal';
import LoginPage from './components/LoginPage';
import { generateLocalSchedule } from './fallbackGenerator';
import {
  Brain,
  Sparkles,
  ClipboardList,
  Calendar,
  MessageSquare,
  Award,
  Zap,
  RotateCcw,
  BookOpen,
  Sliders,
  AlertTriangle,
  Lightbulb,
  CornerDownRight,
  Send,
  Loader2,
  BookmarkCheck,
  CheckCircle,
  HelpCircle,
  CheckSquare,
  Columns,
  User,
  Heart,
  Trophy,
  Activity,
  LogOut
} from 'lucide-react';

// Preset study style options
const STUDY_STYLES = [
  { id: 'pomodoro', name: 'Pomodoro Klasik', duration: '25m belajar & 5m istirahat', description: 'Metode terpopuler fokus tinggi untuk mengalahkan prokrastinasi.' },
  { id: 'double_pomodoro', name: 'Double Pomodoro', duration: '50m belajar & 10m istirahat', description: 'Cocok untuk membaca literatur tebal & pemecahan masalah kompleks.' },
  { id: 'ultradian', name: 'Ritme Ultradian', duration: '90m belajar & 20m istirahat', description: 'Selaraskan dengan jam biologis otak manusia yang bersiklus 90 menit.' },
  { id: 'flexible', name: 'Sesi Kasual', duration: '45m belajar & 15m istirahat', description: 'Pola santai dengan jeda istirahat panjang guna menurunkan tensi stres.' }
];

export default function App() {
  // User Authentication State
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(() => {
    const saved = localStorage.getItem('smartstudy_logged_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Navigation tabs state (expanded for Kanban & Notes!)
  const [activeTab, setActiveTab] = useState<'planner' | 'kanban' | 'schedule' | 'evaluation' | 'notes' | 'chat'>('planner');

  // Core state: Courses, Tasks, and Study Notes
  const [courses, setCourses] = useState<Course[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [studyNotes, setStudyNotes] = useState<StudyNote[]>([
    {
      id: 'n1',
      courseId: 'c1',
      title: 'Ringkasan Skema Kueri SQL',
      content: 'Database Systems: Kueri JOIN memiliki kompleksitas waktu yang tinggi. Disarankan membuat INDEKS pada kolom yang sering digunakan di klausa WHERE dan ON demi optimasi kecepatan akses.',
      createdAt: '2026-05-24'
    },
    {
      id: 'n2',
      courseId: 'c2',
      title: 'Draf Integrasi Tailwind CSS',
      content: 'Web Programming: Gunakan standard breakpoints (sm, md, lg, xl) agar bento grid dan navibar adaptif sepenuhnya pada user interface mahasiswa modern.',
      createdAt: '2026-05-23'
    }
  ]);

  // User preferences
  const [preferences, setPreferences] = useState<UserPreferences>({
    availableHoursPerDay: 3,
    fatigueLevel: 2, // scale 1-5
    studyStyleId: 'pomodoro'
  });

  // Schedule output results
  const [scheduleResult, setScheduleResult] = useState<StudyScheduleResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [apiSuccess, setApiSuccess] = useState<boolean | null>(null);

  // Chatbot state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'user' | 'bot' | 'system', content: string }>>([
    {
      role: 'bot',
      content: 'Halo teman-teman mahasiswa! 👋 Aku adalah SmartStudy AI, asisten dan penasihat akademikmu. Masukkan daftar mata kuliah & tugasmu di tab "Workspace Planner", lalu aku bisa membantumu mengatur waktu belajar, menyusun target prioritas, menghindari burnout, atau berdiskusi seputar cara jitu mempersiapkan ujian. Ada yang ingin kamu diskusikan hari ini?'
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Auto-populate default university student workloads upon first load for easy instant testing
  useEffect(() => {
    // Default academic inputs mapping database example from prompt
    const defaultCourses: Course[] = [
      { id: 'c1', name: 'Sistem Basis Data (Database Systems)', difficulty: 'hard', color: '#ef4444' },
      { id: 'c2', name: 'Pemrograman Web (Web Programming)', difficulty: 'medium', color: '#8b5cf6' },
      { id: 'c3', name: 'Kecerdasan Buatan (Artificial Intelligence)', difficulty: 'hard', color: '#f59e0b' }
    ];

    const defaultTasks: Task[] = [
      { id: 't1', courseId: 'c1', title: 'Implementasi Kueri SQL & Desain Relasional Database', dueDate: '2026-05-27', urgency: 'high', completed: false },
      { id: 't2', courseId: 'c2', title: 'Pembuatan Website Responsive Full Stack', dueDate: '2026-05-29', urgency: 'medium', completed: false },
      { id: 't3', courseId: 'c3', title: 'Analisis Algoritma Jaringan Saraf Tiruan (Neural Networks)', dueDate: '2026-05-31', urgency: 'medium', completed: false }
    ];

    setCourses(defaultCourses);
    setTasks(defaultTasks);

    // Auto-generate initial study schedule instantly
    const initialSchedule = generateLocalSchedule(defaultCourses, defaultTasks, {
      availableHoursPerDay: 3,
      fatigueLevel: 2,
      studyStyleId: 'pomodoro'
    });
    setScheduleResult(initialSchedule);
  }, []);

  // Handlers for Courses
  const handleAddCourse = (newCourse: Course) => {
    setCourses(prev => [...prev, newCourse]);
  };

  const handleRemoveCourse = (courseId: string) => {
    setCourses(prev => prev.filter(c => c.id !== courseId));
    setTasks(prev => prev.filter(t => t.courseId !== courseId));
  };

  // Handlers for Tasks
  const handleAddTask = (newTask: Task) => {
    // Ensure status is initialized to 'todo'
    setTasks(prev => [...prev, { ...newTask, status: newTask.status || 'todo' }]);
  };

  const handleRemoveTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const handleToggleTaskComplete = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          status: (nextCompleted ? 'completed' : 'todo') as 'todo' | 'progress' | 'completed'
        };
      }
      return t;
    }));
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: 'todo' | 'progress' | 'completed') => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: newStatus,
          completed: newStatus === 'completed'
        };
      }
      return t;
    }));
  };

  // Handlers for Lecture Notes (Study Notes)
  const handleAddNote = (newNote: StudyNote) => {
    setStudyNotes(prev => [newNote, ...prev]);
  };

  const handleUpdateNote = (id: string, updatedContent: string, updatedTitle: string) => {
    setStudyNotes(prev => prev.map(n => n.id === id ? { ...n, content: updatedContent, title: updatedTitle } : n));
  };

  const handleRemoveNote = (id: string) => {
    setStudyNotes(prev => prev.filter(n => n.id !== id));
  };

  // Re-generate schedule calling Gemini API or Local Fallback
  const handleGenerateSchedule = async () => {
    if (courses.length === 0) {
      alert("Harap masukkan halaman mata kuliah terlebih dahulu sebelum memformulasi jadwal.");
      return;
    }

    setIsGenerating(true);
    setApiSuccess(null);

    try {
      // Call modern server API
      const response = await fetch('/api/generate-schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courses,
          tasks,
          preferences
        })
      });

      if (!response.ok) {
        throw new Error("HTTP error " + response.status);
      }

      const data = await response.json();
      setScheduleResult(data);
      setApiSuccess(true);
      
      // Auto-navigate to timeline view so user visually sees the schedule instantly
      setActiveTab('schedule');
    } catch (e) {
      console.warn("API Server error or key not set. Resorting to smart client-side synthesis. Error info:", e);
      // Fallback local scheduler
      const localPlan = generateLocalSchedule(courses, tasks, preferences);
      setScheduleResult(localPlan);
      setApiSuccess(false);
      setActiveTab('schedule');
    } finally {
      setIsGenerating(false);
    }
  };

  // Chat message sending
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsSendingChat(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMsg,
          history: chatMessages.filter(m => m.role !== 'system'),
          courses,
          tasks,
          preferences
        })
      });

      if (!response.ok) {
        throw new Error("Chat api failed");
      }

      const data = await response.json();
      setChatMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
    } catch (err) {
      console.warn("Failed chatbot API connection. Triggering smart offline counseling:", err);
      
      // Generate intelligent offline advisor advice
      let offlineReply = "Tentu saja, aku selalu ada di sini mendukungmu! Sebagai asisten belajarmu, mari kita pecah tugas yang besar menjadi subtugas kecil agar terasa lebih ringan. Sesi fokus mu hari ini direncanakan secara ideal untuk mengutamakan tugas tersulit terlebih dahulu.";
      
      if (userMsg.toLowerCase().includes('males') || userMsg.toLowerCase().includes('prokrastinasi') || userMsg.toLowerCase().includes('malas')) {
        offlineReply = "Prokrastinasi itu mutlak wajar, Sobat! Otak kita sedang menghindari rasa bosan. Solusi jitunya: Coba jalani teknik Pomodoro 'Aturan 5 Menit'. Cukup paksa diri belajar dan buka buku selama 5 menit saja. Kebanyakan mahasiswa justru terus lanjut belajar setelah melewati batas 5 menit awal tersebut! Semangat, kamu kognitif hebat!";
      } else if (userMsg.toLowerCase().includes('ujian') || userMsg.toLowerCase().includes('belajar')) {
        offlineReply = "Untuk persiapan ujian terbaik, pastikan kamu me-review materi dalam jarak waktu berkala (Spaced Repetition) daripada begadang semalaman mampat materi (SKS). Coba gunakan sesi fokus 50 menit belajar dan 10 menit istirahat, lalu uji dirimu dengan latihan soal mandiri. Istirahat tidur yang cukup sangat penting guna konsolidasi memori otak.";
      } else if (userMsg.toLowerCase().includes('lelah') || userMsg.toLowerCase().includes('stres') || userMsg.toLowerCase().includes('stres')) {
        offlineReply = "Rasa lelah itu sinyal penting dari tubuhmu yang tidak boleh diabaikan. Jika merasa jenuh, letakkan penamu, tutup laptop, matikan layar monitor, lalu hirup oksigen dengan rileks. Mandi air hangat atau jalan kaki 10 menit bisa mengembalikan semangat bela jitu. Ingat, kesehatan mentalku nomor satu!";
      }

      setChatMessages(prev => [...prev, { role: 'bot', content: offlineReply }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Reset to default presets helper
  const handleResetToPresets = () => {
    if (confirm("Reset ulang workspace ke preset contoh kueri (Basis Data, Web Programming, dll)?")) {
      const defaultCourses: Course[] = [
        { id: 'c1', name: 'Sistem Basis Data (Database Systems)', difficulty: 'hard', color: '#ef4444' },
        { id: 'c2', name: 'Pemrograman Web (Web Programming)', difficulty: 'medium', color: '#8b5cf6' },
        { id: 'c3', name: 'Kecerdasan Buatan (Artificial Intelligence)', difficulty: 'hard', color: '#f59e0b' }
      ];

      const defaultTasks: Task[] = [
        { id: 't1', courseId: 'c1', title: 'Implementasi Kueri SQL & Desain Relasional Database', dueDate: '2026-05-27', urgency: 'high', completed: false },
        { id: 't2', courseId: 'c2', title: 'Pembuatan Website Responsive Full Stack', dueDate: '2026-05-29', urgency: 'medium', completed: false },
        { id: 't3', courseId: 'c3', title: 'Analisis Algoritma Jaringan Saraf Tiruan (Neural Networks)', dueDate: '2026-05-31', urgency: 'medium', completed: false }
      ];

      setCourses(defaultCourses);
      setTasks(defaultTasks);
      
      const p = {
        availableHoursPerDay: 3,
        fatigueLevel: 2,
        studyStyleId: 'pomodoro'
      };
      setPreferences(p);

      const initialSchedule = generateLocalSchedule(defaultCourses, defaultTasks, p);
      setScheduleResult(initialSchedule);
      setApiSuccess(null);
      setActiveTab('planner');
    }
  };

  const getFatigueText = (level: number) => {
    switch (level) {
      case 1: return "🟢 Segar & Sangat Berenergi (Sangat Siap Belajar)";
      case 2: return "🟡 Cukup Fit & Fokus (Siap Belajar Normal)";
      case 3: return "🟠 Sedikit Lelah (Butuh Istirahat Berkala)";
      case 4: return "🔴 Lelah / Mengantuk (Kurangi Durasi Belajar)";
      case 5: return "💀 Berisiko Burnout Berat (Istirahat & Pemulihan Ekstra)";
      default: return "";
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'DS';
    return name
      .split(' ')
      .filter(Boolean)
      .map(word => word[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  if (!currentUser) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          localStorage.setItem('smartstudy_logged_user', JSON.stringify(user));
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 flex flex-col lg:flex-row">
      
      {/* Persistent Elegant Sidebar (Responsive: top banner on mobile, fixed side menu on desktop) */}
      <aside className="w-full lg:w-72 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900 text-white lg:fixed lg:inset-y-0 lg:left-0 flex flex-col z-30 border-b lg:border-r border-indigo-950 shadow-xl overflow-y-auto custom-scrollbar flex-shrink-0">
        
        {/* Core Sidebar Branding Details */}
        <div className="p-5 border-b border-slate-800/60 flex items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-indigo-500 to-indigo-400 p-2 rounded-xl text-white shadow-md shadow-indigo-500/10 flex-shrink-0">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-black font-sans tracking-tight text-white leading-tight">SmartStudy AI</h1>
              <span className="bg-indigo-500/20 text-indigo-300 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border border-indigo-500/30 font-mono tracking-wider uppercase">
                Advisor v3.5
              </span>
            </div>
          </div>
        </div>

        {/* Custom Student Profile & Metrics HUD Card inside Sidebar */}
        <div className="p-4 mx-4 my-3 bg-slate-900/90 border border-slate-800/80 rounded-xl flex items-center gap-3.5 shadow-md flex-shrink-0">
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-indigo-600 border border-indigo-455 flex items-center justify-center font-bold text-xs text-white">
              {currentUser ? getInitials(currentUser.name) : 'DS'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 text-[7px] items-center justify-center text-white font-black">●</span>
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-1.5">
              <h2 className="text-xs font-bold text-white truncate font-sans">{currentUser ? currentUser.name : 'Dedi Siregar'}</h2>
              <span className="text-[8px] bg-purple-500/20 text-purple-300 font-extrabold px-1.5 rounded-full font-mono font-sans">Mhs</span>
            </div>
            <p className="text-[10px] text-slate-400 truncate font-mono mt-0.5">{currentUser ? currentUser.email : 'dediisiregarr@gmail.com'}</p>
          </div>
        </div>

      {/* Sidebar Navigation Links (No numbering prefix, no active white background fill) */}
      <nav className="flex-1 py-3 px-3 space-y-1 lg:space-y-1.5 flex flex-row lg:flex-col overflow-x-auto lg:overflow-y-auto scrollbar-none scroll-smooth">
        
        <button
          id="sidebar-btn-planner"
          onClick={() => setActiveTab('planner')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'planner'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Workspace Planner</span>
        </button>

        <button
          id="sidebar-btn-kanban"
          onClick={() => setActiveTab('kanban')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'kanban'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <Columns className="w-4 h-4" />
          <span className="flex-1 text-left font-sans">Papan Kanban</span>
          {tasks.filter(t => !t.completed).length > 0 && (
            <span className="bg-rose-500 text-white text-[9px] font-black font-mono px-1.5 py-0.5 rounded-full ml-1">
              {tasks.filter(t => !t.completed).length}
            </span>
          )}
        </button>

        <button
          id="sidebar-btn-schedule"
          onClick={() => setActiveTab('schedule')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'schedule'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Jadwal Cerdas</span>
          {scheduleResult && (
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse" />
          )}
        </button>

        <button
          id="sidebar-btn-notes"
          onClick={() => setActiveTab('notes')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'notes'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="flex-1 text-left font-sans">Jurnal Belajar</span>
          {studyNotes.length > 0 && (
            <span className="bg-slate-850 text-slate-300 border border-slate-800 text-[9px] font-bold font-mono px-1.5 py-0.5 rounded-full ml-1">
              {studyNotes.length}
            </span>
          )}
        </button>

        <button
          id="sidebar-btn-evaluation"
          onClick={() => setActiveTab('evaluation')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'evaluation'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <BookmarkCheck className="w-4 h-4" />
          <span>Analisis & Tips</span>
          {preferences.fatigueLevel >= 4 && (
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
          )}
        </button>

        <button
          id="sidebar-btn-chat"
          onClick={() => setActiveTab('chat')}
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer relative ${
            activeTab === 'chat'
              ? 'text-indigo-400 font-extrabold border-l-2 border-indigo-400 pl-2 lg:pl-3'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20 pl-2 lg:pl-3 border-l-2 border-transparent'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Asisten AI Bot</span>
        </button>

      </nav>

      {/* Sidebar Footer HUD & Preset Trigger */}
      <div className="p-4 border-t border-slate-800/60 text-[10px] space-y-3 flex-shrink-0 hidden lg:block font-sans">
        <div className="space-y-1.5 font-mono text-slate-400">
          <div className="flex items-center justify-between">
            <span>Keadaan Fisik:</span>
            <span className="text-emerald-400 font-bold font-sans">Kondisi Optimal</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Rasio Capek:</span>
            <span className={preferences.fatigueLevel >= 4 ? 'text-rose-400 font-extrabold' : 'text-slate-300 font-bold'}>
              {preferences.fatigueLevel} / 5
            </span>
          </div>
        </div>
        
        <button
          id="sidebar-reset-preset-btn"
          onClick={handleResetToPresets}
          className="w-full flex items-center justify-center gap-1.5 text-[9.5px] bg-slate-900 border border-slate-700/60 hover:border-slate-600 px-3 py-2 rounded-lg text-slate-200 font-bold transition-all cursor-pointer"
          title="Muat Ulang Preset Akademik"
        >
          <RotateCcw className="w-3.5 h-3.5 text-indigo-400" />
          <span>Isi Preset Subjek</span>
        </button>

        <button
          id="sidebar-logout-btn"
          onClick={() => {
            if (confirm("Apakah Anda yakin ingin keluar dari SmartStudy AI?")) {
              localStorage.removeItem('smartstudy_logged_user');
              setCurrentUser(null);
            }
          }}
          className="w-full flex items-center justify-center gap-1.5 text-[9.5px] bg-rose-950/30 border border-rose-900/40 hover:bg-rose-900/35 px-3 py-2 rounded-lg text-rose-300 font-bold transition-all cursor-pointer"
          title="Keluar dari akun SmartStudy AI"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-450" />
          <span>Keluar Akun</span>
        </button>
      </div>

    </aside>

    {/* Main Content Layout Pane with Desktop padding displacement */}
    <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
      
      {/* Mobile Mini Info Bar for small screen sizes */}
      <div className="lg:hidden bg-slate-950 text-white px-4 py-3 flex items-center justify-between border-b border-indigo-950 z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
            <Brain className="w-4.5 h-4.5" />
          </div>
          <span className="text-xs font-extrabold font-sans">SmartStudy AI</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="mobile-trigger-preset-btn"
            onClick={handleResetToPresets}
            className="bg-slate-900 hover:bg-slate-850 p-1.5 rounded-md border border-slate-800 text-slate-300 pointer-events-auto cursor-pointer"
            title="Isi Preset Subjek"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <div className="w-7 h-7 rounded-full bg-indigo-650 flex items-center justify-center font-bold text-[10px] text-white font-sans">
            {currentUser ? getInitials(currentUser.name) : 'DS'}
          </div>
        </div>
      </div>

      {/* 3. Main Dashboard Panels */}
      <main className="max-w-7xl w-full mx-auto px-4 mt-6 sm:px-6 lg:px-8 flex-1">
        
        {/* Status indicator if local offline schedule is active */}
        {apiSuccess === false && (
          <div className="mb-6 bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold font-sans">Menggunakan Mode Fallback Offline Cerdas</p>
              <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                Jadwal ini berhasil diformulasikan offline secara optimal. Untuk mengaktifkan penalaran penuh Gemini 3.5 AI, mohon konfigurasi Kunci Rahasia <strong>GEMINI_API_KEY</strong> lewat panel <strong>Secrets</strong> di pojok kanan atas Google AI Studio.
              </p>
            </div>
          </div>
        )}

        {/* Tab 1: Workspace Planner */}
        {activeTab === 'planner' && (
          <div className="space-y-6">
            
            {/* Visual Guide Infobar */}
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-slate-800 font-sans">Bagaimana cara memulainya?</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    1. Masukkan mata kuliahmu beserta tingkat kesulitannya. <br />
                    2. Terbitkan daftar tugas beserta tanggal tenggat waktu yang mengikat. <br />
                    3. Sesuaikan jam luang belajarmu, ukur kelelahan biologis harian, lalu biarkan asisten AI merancang jadwal belajar paling ideal untukmu!
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Form Input Left Column */}
              <div className="space-y-6">
                <CourseForm
                  courses={courses}
                  onAddCourse={handleAddCourse}
                  onRemoveCourse={handleRemoveCourse}
                />

                <TaskForm
                  tasks={tasks}
                  courses={courses}
                  onAddTask={handleAddTask}
                  onRemoveTask={handleRemoveTask}
                  onToggleTaskComplete={handleToggleTaskComplete}
                />
              </div>

              {/* Preferences Configuration & Big Glow Button Right Column */}
              <div className="space-y-6">
                <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm space-y-5">
                  <div className="flex items-center gap-2 mb-1">
                    <Sliders className="w-5 h-5 text-indigo-600" />
                    <h2 className="text-lg font-semibold text-slate-800">Preferensi & Kondisi Fisik</h2>
                  </div>

                  {/* 1. Daily hours slider */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-slate-700 font-sans">Ketersediaan Belajar Harian</label>
                      <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-mono">
                        {preferences.availableHoursPerDay} Jam / hari
                      </span>
                    </div>
                    <input
                      id="input-slider-hours"
                      type="range"
                      min={1}
                      max={8}
                      value={preferences.availableHoursPerDay}
                      onChange={(e) => setPreferences(prev => ({ ...prev, availableHoursPerDay: Number(e.target.value) }))}
                      className="w-full accent-indigo-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>1 Jam (Sesi Cepat)</span>
                      <span>8 Jam (Maksimum)</span>
                    </div>
                  </div>

                  {/* 2. Fatigue level selection */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Tingkat Kelelahan / Stres Saat Ini</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <button
                          id={`fatigue-btn-${level}`}
                          key={level}
                          type="button"
                          onClick={() => setPreferences(prev => ({ ...prev, fatigueLevel: level }))}
                          className={`flex flex-col items-center justify-center p-2 rounded-lg border text-sm font-bold transition-all cursor-pointer ${
                            preferences.fatigueLevel === level
                              ? 'bg-indigo-600 text-white border-indigo-600 scale-102 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className="text-base">{level}</span>
                          <span className="text-[9px] font-medium opacity-85">
                            {level === 1 ? 'Segar' : level === 3 ? 'Sedang' : level === 5 ? 'Lelah' : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-amber-600 bg-amber-50/50 p-2 rounded border border-amber-100/50 font-sans font-medium">
                      Status: {getFatigueText(preferences.fatigueLevel)}
                    </p>
                  </div>

                  {/* 3. Learning Styles Presets selector */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">Pola/Gaya Pembagian Waktu Belajar</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {STUDY_STYLES.map((style) => (
                        <button
                          id={`style-btn-${style.id}`}
                          key={style.id}
                          type="button"
                          onClick={() => setPreferences(prev => ({ ...prev, studyStyleId: style.id }))}
                          className={`p-3.5 rounded-lg border text-left transition-all flex flex-col justify-between h-28 cursor-pointer ${
                            preferences.studyStyleId === style.id
                              ? 'border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-500'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <span className="block text-sm font-bold text-slate-800">{style.name}</span>
                            <span className="block text-[11px] font-medium text-indigo-600 mt-0.5 font-mono">{style.duration}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 line-clamp-2 mt-1 font-sans">{style.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Big Action Generation Panel Button */}
                <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 text-white text-center space-y-4 shadow-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
                  
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-indigo-300 bg-indigo-500/10 border border-indigo-400/20 px-2 rounded-full uppercase">
                      <Zap className="w-3.5 h-3.5 animate-bounce" />
                      SIAP UNTUK EVALUASI BELAJAR?
                    </span>
                    <h3 className="text-lg font-bold font-sans">Formula Jadwal Belajar AI Sekarang</h3>
                    <p className="text-xs text-slate-300 max-w-sm mx-auto font-sans leading-relaxed">
                      AI Planner akan mengevaluasi prokrastinasimu, mendistribusikan prioritas tugas sesuai kejenuhan, dan menyusun draf rutinitas yang seimbang.
                    </p>
                  </div>

                  <button
                    id="trigger-schedule-generation-btn"
                    onClick={handleGenerateSchedule}
                    disabled={isGenerating || courses.length === 0}
                    className="w-full py-3.5 px-6 font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg shadow-indigo-500/15 cursor-pointer flex items-center justify-center gap-2 font-sans"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Merancang Jadwal Cerdas AI Anda...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Hasilkan Jadwal Cerdas Cepat →</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Kanban Board (Tugas Terkelompok) */}
        {activeTab === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            courses={courses}
            onRemoveTask={handleRemoveTask}
            onUpdateTaskStatus={handleUpdateTaskStatus}
          />
        )}

        {/* Tab 3: Study Timeline */}
        {activeTab === 'schedule' && (
          <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Calendar className="w-6 h-6 text-indigo-600 animate-pulse" />
                <div>
                  <h2 className="text-xl font-bold text-slate-800 font-sans">3. Daily Study Schedule (Rencana Harian)</h2>
                  <p className="text-xs text-slate-500">
                    Sesi belajar fokus berisiko rendah yang diimbangi dengan break interval guna menjaga integritas mental otak.
                  </p>
                </div>
              </div>

              {/* Force regenerate utility button */}
              <button
                id="btn-rebuild-timetable"
                onClick={handleGenerateSchedule}
                disabled={isGenerating}
                className="flex items-center gap-1.5 text-xs bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold px-3.5 py-2.5 rounded-lg border border-indigo-150 transition-colors"
              >
                <Zap className="w-4 h-4" />
                Refresh Rencana Belajar
              </button>
            </div>

            {scheduleResult ? (
              <ScheduleTimeline schedule={scheduleResult.dailySchedule} />
            ) : (
              <div className="text-center py-12 space-y-3">
                <AlertTriangle className="w-12 h-12 text-slate-300 mx-auto" />
                <h3 className="font-bold text-slate-700">Belum ada Jadwal Belajar</h3>
                <p className="text-sm text-slate-400 max-w-sm mx-auto font-sans">
                  Silakan tambahkan data di Workspace Planner lalu klik tombol "Hasilkan Jadwal Cerdas" untuk memformulasi jadwal.
                </p>
                <button
                  id="goto-planner-from-timeline"
                  onClick={() => setActiveTab('planner')}
                  className="mt-2 text-xs bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg"
                >
                  Kembali Ke Planner →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Study Journal / Lecture Summarizer */}
        {activeTab === 'notes' && (
          <StudyJournal
            courses={courses}
            notes={studyNotes}
            onAddNote={handleAddNote}
            onUpdateNote={handleUpdateNote}
            onRemoveNote={handleRemoveNote}
          />
        )}

        {/* Tab 3: Evaluation & Overload Tips */}
        {activeTab === 'evaluation' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
                <Award className="w-6 h-6 text-amber-500 animate-bounce" />
                <div>
                  <h2 className="text-xl font-bold text-slate-800 font-sans">5. Evaluasi Studi & Deteksi Overload</h2>
                  <p className="text-xs text-slate-500">
                    Analisis risiko kelelahan biologis serta arahan produktivitas jitu dari asisten akademik AI.
                  </p>
                </div>
              </div>
            </div>

            {scheduleResult ? (
              <TipsAndBurnout data={scheduleResult} />
            ) : (
              <div className="bg-white text-center py-12 rounded-xl border-dashed border-2 border-slate-200">
                <AlertTriangle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-500 font-sans">
                  Hasil evaluasi, prioritas tugas draf, dan tingkat kelelahan belum tersedia. Silakan formulasi jadwal Anda di Tab Planner dolo!
                </p>
                <button
                  onClick={() => setActiveTab('planner')}
                  className="mt-3 text-xs bg-indigo-600 text-white font-semibold px-4 py-2 rounded-lg"
                >
                  Buka Planner Sekarang
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Interactive supportive AI Student Chatbot */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[550px]">
            {/* Bot Header */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-500/20 rounded-full border border-indigo-500/40 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold font-sans">Asisten Akademik SmartStudy AI</h3>
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[10px] text-slate-300 font-mono">Konseling & Motivasi Siswa Aktif</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] bg-indigo-500/20 border border-indigo-400/20 text-indigo-300 px-2.5 py-1 rounded">
                Konteks: {courses.length} Kuliah, {tasks.filter(t => !t.completed).length} Tugas Aktif
              </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/50">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm shadow-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-white border border-slate-200/70 text-slate-800 rounded-tl-none font-sans'
                  }`}>
                    {msg.role === 'bot' && (
                      <div className="flex items-center gap-1.5 text-[10px] text-indigo-600 font-bold uppercase tracking-wider mb-1">
                        <Zap className="w-3.5 h-3.5 text-indigo-500" />
                        <span>SmartStudy AI</span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap font-sans">{msg.content}</p>
                    {msg.role === 'bot' && idx === 0 && (
                      <div className="mt-3.5 pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            setChatInput("Bagaimana tips menghindari rasa malas/prokrastinasi saat banyak tugas?");
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800 font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200/50 text-left transition-colors cursor-pointer"
                        >
                          ⚡ Cara lawan malas
                        </button>
                        <button
                          onClick={() => {
                            setChatInput("Berikan trik manajemen waktu belajar jitu menyambut ujian.");
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800 font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200/50 text-left transition-colors cursor-pointer"
                        >
                          📚 Trik manajemen waktu
                        </button>
                        <button
                          onClick={() => {
                            setChatInput("Aku lagi capek dan lelah banget kuliah, boleh minta saran motivasi?");
                          }}
                          className="text-[10px] bg-slate-100 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800 font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200/50 text-left transition-colors cursor-pointer"
                        >
                          🌱 Minta motivasi lelah
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isSendingChat && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200/70 rounded-2xl rounded-tl-none p-4 shadow-xs">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
                      <span className="text-xs text-slate-500 font-sans">AI sedang mengetik saran akademik...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Footer Area */}
            <form onSubmit={handleSendMessage} className="bg-white p-3 border-t border-slate-100 flex gap-2">
              <input
                id="chat-user-message-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Diskusikan tugasmu atau tanyakan tips belajar di sini (misal: 'Bagaimana cara membagi waktu SKS?')..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800"
              />
              <button
                id="chat-send-btn"
                type="submit"
                disabled={isSendingChat || !chatInput.trim()}
                className="px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

      </main>
      </div>
    </div>
  );
}
