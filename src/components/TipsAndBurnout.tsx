import React from 'react';
import { StudyScheduleResult, PriorityTaskResult } from '../types';
import { Flame, Star, Award, Lightbulb, ShieldAlert, Heart, ClipboardCheck, ArrowUpRight } from 'lucide-react';

interface TipsAndBurnoutProps {
  data: StudyScheduleResult;
}

export default function TipsAndBurnout({ data }: TipsAndBurnoutProps) {
  const { priorityTasks, productivityTips, burnoutWarning, motivationMessage } = data;

  const getUrgencyBadgeColor = (urg: string) => {
    switch (urg) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-100';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      default:
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* 1. Priority Tasks Panel */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
          <Award className="w-5 h-5 text-amber-500" />
          <h3 className="text-base font-bold text-slate-800 font-sans">1. Daftar Tugas Prioritas Utama</h3>
        </div>

        {priorityTasks.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center italic">
            Belum ada tugas prioritas yang dievaluasi. Hasilkan jadwal terlebih dahulu.
          </p>
        ) : (
          <div className="space-y-3.5">
            {priorityTasks.map((task, idx) => (
              <div
                id={`priority-task-card-${idx}`}
                key={idx}
                className="p-3.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2 relative"
              >
                {/* Ranking circle badge */}
                <div className="absolute top-3 right-3 flex items-center gap-1">
                  <span className="text-[10px] font-bold text-slate-400 font-mono bg-white border border-slate-200 w-5 h-5 rounded-full flex items-center justify-center">
                    #{idx + 1}
                  </span>
                </div>

                <div className="space-y-1 pr-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-200/50 px-2 py-0.5 rounded font-sans">
                      {task.courseName}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] border font-semibold ${getUrgencyBadgeColor(task.urgency)}`}>
                      Urgensi: {task.urgency === 'high' ? 'Tinggi' : task.urgency === 'medium' ? 'Sedang' : 'Rendah'}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-800 pr-5">{task.title}</h4>
                </div>

                <div className="flex items-start gap-1.5 text-xs text-slate-500">
                  <ArrowUpRight className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
                  <p className="leading-relaxed font-sans">
                    <strong>Alasan Prioritas:</strong> {task.reason}
                  </p>
                </div>

                <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1 pt-1 border-t border-slate-100/60">
                  <span>📅 Deadline Target: <strong>{task.dueDate}</strong></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Custom Productivity Tips & Burnout Warning Side */}
      <div className="space-y-6">
        
        {/* Productivity Tips Component */}
        <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-50">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-slate-800 font-sans">2. Tips Produktivitas AI (AI Advice)</h3>
          </div>

          {productivityTips.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center italic">
              AI akan memberikan rekomendasi tips belajar yang produktif setelah Anda menghasilkan jadwal.
            </p>
          ) : (
            <div className="space-y-3">
              {productivityTips.map((tip, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                  <p className="text-sm text-slate-600 leading-relaxed font-sans">{tip}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Burnout Warning Panel */}
        <div className={`rounded-xl border p-5 shadow-sm space-y-4 transition-all ${
          burnoutWarning.hasWarning && burnoutWarning.severity !== 'none'
            ? 'bg-red-50/50 border-red-100'
            : 'bg-white border-slate-100'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className={`w-5 h-5 ${
                burnoutWarning.hasWarning ? 'text-red-500 animate-bounce' : 'text-slate-400'
              }`} />
              <h3 className="text-base font-bold text-slate-800">3. Status Kelelahan & Burnout</h3>
            </div>

            {burnoutWarning.hasWarning && (
              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider font-mono ${
                burnoutWarning.severity === 'high'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-amber-150 text-amber-700'
              }`}>
                {burnoutWarning.severity === 'high' ? '⚠️ KELAHAN TINGGI' : 'KELELAHAN SEDANG'}
              </span>
            )}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed font-sans">
            {burnoutWarning.message || "Tingkat stres dan beban kerja Anda berada dalam batas normal. Tetap seimbangkan kesehatan fisik dan pengerjaan tugas."}
          </p>

          {burnoutWarning.recommendations.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-200/50">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 font-sans">
                <Heart className="w-3.5 h-3.5 text-rose-500" />
                <span>Rekomendasi Pemulihan Mental:</span>
              </div>
              <div className="space-y-2 pl-1">
                {burnoutWarning.recommendations.map((rec, idx) => (
                  <div key={idx} className="flex gap-2 text-xs text-slate-600 leading-relaxed font-sans">
                    <span className="text-rose-400 font-sans">•</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Motivation Message Card */}
        {motivationMessage && (
          <div className="bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-100/80 rounded-xl p-5 shadow-xs relative overflow-hidden">
            <div className="absolute right-0 bottom-0 text-indigo-100 select-none pointer-events-none translate-y-2">
              <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 17h3l2-4V7h-6v6h3M6 17h3l2-4V7H5v6h3z" />
              </svg>
            </div>
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase font-sans">Kata Motivasi Akademik</span>
              <p className="text-sm font-medium text-slate-700 italic leading-relaxed font-sans">
                "{motivationMessage}"
              </p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
