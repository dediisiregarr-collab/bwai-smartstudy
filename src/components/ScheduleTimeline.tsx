import React, { useState, useEffect, useRef } from 'react';
import { ScheduleSession } from '../types';
import { Play, Pause, RotateCcw, Check, Clock, Coffee, Sparkles, Volume2, Award, Music } from 'lucide-react';
import { ambientSynth } from '../utils/audioSynth';

interface ScheduleTimelineProps {
  schedule: ScheduleSession[];
}

export default function ScheduleTimeline({ schedule }: ScheduleTimelineProps) {
  const [completedSessions, setCompletedSessions] = useState<Record<string, boolean>>({});
  
  // Active Timer state
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  // Ambient backdrops state
  const [activeAmbient, setActiveAmbient] = useState<'none' | 'rain' | 'waves' | 'beats' | 'white'>('none');

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timer and ambient audio on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      ambientSynth.stop();
    };
  }, []);

  // Update timer tick
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            triggerCompletionAlert();
            if (activeSessionId) {
              setCompletedSessions((c) => ({ ...c, [activeSessionId]: true }));
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft, activeSessionId]);

  // Sythesize a pleasant double-chime finishing alert using Web Audio API
  const triggerCompletionAlert = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const playChime = (time: number, freq: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        
        gainNode.gain.setValueAtTime(0, time);
        gainNode.gain.linearRampToValueAtTime(0.3, time + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.6);
        
        osc.start(time);
        osc.stop(time + 0.6);
      };

      const now = ctx.currentTime;
      playChime(now, 523.25); // C5
      playChime(now + 0.15, 659.25); // E5
      playChime(now + 0.3, 783.99); // G5
    } catch (e) {
      console.warn("Could not produce synthetic audio chime:", e);
    }
  };

  const startSessionTimer = (session: ScheduleSession) => {
    setActiveSessionId(session.id);
    setTimeLeft(session.durationMinutes * 60);
    setIsRunning(true);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    if (activeSessionId) {
      const activeSes = schedule.find((s) => s.id === activeSessionId);
      if (activeSes) {
        setTimeLeft(activeSes.durationMinutes * 60);
        setIsRunning(false);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleCompleted = (id: string) => {
    setCompletedSessions((prev) => {
      const isFin = !prev[id];
      // If toggled finished and currently running in timer, stop timer
      if (isFin && activeSessionId === id) {
        setIsRunning(false);
      }
      return { ...prev, [id]: isFin };
    });
  };

  // Stats calculation
  const totalSessionsCount = schedule.length;
  const breakSessions = schedule.filter((s) => s.isBreak);
  const studySessions = schedule.filter((s) => !s.isBreak);
  const completedStudyCount = studySessions.filter((s) => completedSessions[s.id]).length;
  const progressPercent = studySessions.length > 0
    ? Math.round((completedStudyCount / studySessions.length) * 100)
    : 0;

  const activeSessionData = activeSessionId ? schedule.find((s) => s.id === activeSessionId) : null;

  return (
    <div className="space-y-6">
      {/* Target/Goal Focus Panel */}
      {schedule.length > 0 && (
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" />
              <h3 className="font-semibold text-slate-800 text-base font-sans">Progres Belajar Hari Ini</h3>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Menyelesaikan <strong>{completedStudyCount}</strong> dari {studySessions.length} sesi belajar fokus ({breakSessions.length} sesi istirahat)
            </p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-48 bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-sm font-bold text-indigo-700 min-w-[3rem] text-right">
              {progressPercent}%
            </span>
          </div>
        </div>
      )}

      {/* Focus Timer Dashboard Overlay */}
      {activeSessionData && (
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl p-5 shadow-md border border-slate-800">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${activeSessionData.isBreak ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                {activeSessionData.isBreak ? <Coffee className="w-6 h-6 animate-bounce" /> : <Clock className="w-6 h-6 animate-pulse" />}
              </div>
              <div>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-indigo-300">
                  {activeSessionData.isBreak ? 'Sesi Istirahat Aktif' : 'Sesi Fokus Aktif'}
                </span>
                <h4 className="text-base font-bold truncate max-w-xs">{activeSessionData.subject}</h4>
                <p className="text-xs text-slate-300 line-clamp-1">{activeSessionData.activityDescription}</p>
              </div>
            </div>

            {/* Timer digits & controls */}
            <div className="flex flex-col items-end gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-4">
                <div className="text-3xl font-mono font-bold tracking-tight text-white bg-slate-800/80 px-4 py-2 rounded-lg border border-slate-700">
                  {formatTime(timeLeft)}
                </div>

                <div className="flex gap-1.5 bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                  <button
                    id="timer-play-pause-btn"
                    onClick={toggleTimer}
                    className={`p-2 rounded-md font-semibold transition-colors text-white ${isRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                    title={isRunning ? 'Jeda' : 'Mulai'}
                  >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    id="timer-reset-btn"
                    onClick={resetTimer}
                    className="p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition-colors text-slate-200"
                    title="Ulangi Sesi"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    id="timer-audio-toggle"
                    onClick={() => setSoundEnabled((s) => !s)}
                    className={`p-2 rounded-md transition-colors ${soundEnabled ? 'bg-slate-700 text-indigo-400 hover:text-indigo-300' : 'bg-slate-700/50 text-slate-500 hover:text-slate-400'}`}
                    title={soundEnabled ? 'Matikan Suara Selesai' : 'Aktifkan Suara Selesai'}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Synthetic ambient focus sound controls */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-800/80 border border-slate-700 p-1 rounded-lg">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider px-2 flex items-center gap-1 font-sans">
                  <Music className="w-3 h-3 text-indigo-400" /> Audio Fokus:
                </span>
                {[
                  { id: 'none', label: '🔇 Senyap' },
                  { id: 'rain', label: '🌧️ Hujan' },
                  { id: 'waves', label: '🌊 Ombak' },
                  { id: 'beats', label: '🧠 Alpha' },
                  { id: 'white', label: '⚡ Noise' }
                ].map((sound) => (
                  <button
                    id={`soundboard-select-${sound.id}`}
                    key={sound.id}
                    type="button"
                    onClick={() => {
                      const soundId = sound.id as any;
                      setActiveAmbient(soundId);
                      ambientSynth.play(soundId);
                    }}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold transition-all cursor-pointer ${
                      activeAmbient === sound.id
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {sound.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Actual Timeline */}
      <div className="relative border-l border-slate-200 ml-4 pl-6 space-y-6">
        {schedule.map((session, index) => {
          const isFinished = completedSessions[session.id] || false;
          const isCurrentlyTimer = activeSessionId === session.id;

          return (
            <div
              id={`session-block-${session.id}`}
              key={session.id}
              className={`relative transition-all duration-300 ${isFinished ? 'opacity-60' : ''}`}
            >
              {/* Vertical line node circle indicator */}
              <button
                id={`session-checkbox-${session.id}`}
                onClick={() => handleToggleCompleted(session.id)}
                className={`absolute -left-[35px] top-1 w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center transition-colors focus:outline-none z-10 ${
                  isFinished
                    ? 'bg-indigo-600 border-indigo-600 text-white'
                    : 'bg-white border-slate-300 text-transparent hover:border-indigo-500'
                }`}
              >
                <Check className="w-3 h-3 hover:text-indigo-600" strokeWidth={3} />
              </button>

              <div className={`p-4 rounded-xl border transition-all ${
                isCurrentlyTimer
                  ? 'bg-slate-50 border-indigo-200 shadow-sm ring-1 ring-indigo-100'
                  : 'bg-white border-slate-100 hover:border-slate-200'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-400 font-mono">
                        {session.timeRange}
                      </span>
                      <span className="text-xs text-slate-300">•</span>
                      <span className="text-xs font-semibold text-slate-500 font-mono">
                        {session.durationMinutes} mnt
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase font-sans ${
                          session.isBreak
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-indigo-50 text-indigo-600'
                        }`}
                      >
                        {session.type}
                      </span>
                    </div>

                    <h4 className={`text-base font-bold text-slate-800 ${isFinished ? 'line-through text-slate-400 font-sans' : ''}`}>
                      {session.subject}
                    </h4>

                    {session.taskTitle && (
                      <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-medium">
                        <Award className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>Kategori Tugas: {session.taskTitle}</span>
                      </div>
                    )}

                    <p className={`text-sm text-slate-600 leading-relaxed font-sans ${isFinished ? 'text-slate-400 font-sans' : ''}`}>
                      {session.activityDescription}
                    </p>
                  </div>

                  {/* Actions (start timer / finish checklist) */}
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {!isFinished && (
                      <button
                        id={`btn-start-timer-${session.id}`}
                        onClick={() => startSessionTimer(session)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          isCurrentlyTimer
                            ? 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        {isCurrentlyTimer ? 'Sedang Dipakai' : 'Mulai Sesi Fokus'}
                      </button>
                    )}

                    <button
                      id={`btn-toggle-done-${session.id}`}
                      onClick={() => handleToggleCompleted(session.id)}
                      className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all border ${
                        isFinished
                          ? 'bg-slate-50 text-slate-400 border-slate-200'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {isFinished ? 'Batal Selesai' : 'Tandai Selesai'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
