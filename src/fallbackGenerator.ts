import { Course, Task, UserPreferences, StudyScheduleResult, ScheduleSession, PriorityTaskResult, BurnoutWarningResult } from './types';

// Helper to calculate days from today
export function getDaysFromToday(dueDateStr: string): number {
  try {
    const today = new Date("2026-05-24"); // Sync with metadata system time
    const due = new Date(dueDateStr);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  } catch (e) {
    return 3;
  }
}

// Client-side fallback generator for offline resiliency
export function generateLocalSchedule(
  courses: Course[],
  tasks: Task[],
  preferences: UserPreferences
): StudyScheduleResult {
  // 1. Sort tasks by urgency and nearest deadline
  const activeTasks = tasks.filter(t => !t.completed);
  const sortedTasks = [...activeTasks].sort((a, b) => {
    const daysA = getDaysFromToday(a.dueDate);
    const daysB = getDaysFromToday(b.dueDate);
    
    // Nearest deadline first
    if (daysA !== daysB) return daysA - daysB;
    
    // Urgent priority
    const urgencyWeight = { high: 3, medium: 2, low: 1 };
    return urgencyWeight[b.urgency] - urgencyWeight[a.urgency];
  });

  // Calculate Priority Tasks List
  const priorityTasks: PriorityTaskResult[] = sortedTasks.slice(0, 3).map((task, index) => {
    const course = courses.find(c => c.id === task.courseId);
    const courseName = course ? course.name : "Mata Kuliah Umum";
    const daysLeft = getDaysFromToday(task.dueDate);
    
    let reason = "";
    if (index === 0) {
      reason = `Tugas ini menduduki prioritas nomor satu karena tenggat waktu tersisa ${daysLeft} hari lagi dengan urgensi ${task.urgency === 'high' ? 'sangat mendesak' : 'sedang'}. Selesaikan sebelum mulai jenuh!`;
    } else if (course?.difficulty === 'hard') {
      reason = `Subjek mata kuliah ini berkategori SULIT. Direkomendasikan mencicil pengerjaan 15-20 menit sejak awal agar materi terserap optimal.`;
    } else {
      reason = `Mengurangi beban pikiran Anda dengan menyelesaikan tugas berkesulitan menengah berjarak tenggat waktu dekat.`;
    }

    return {
      title: task.title,
      courseName,
      dueDate: task.dueDate,
      reason,
      urgency: task.urgency
    };
  });

  // 2. Schedule sessions creator (based on available study hours & fatigue)
  const styleDurationMap: Record<string, { study: number, rest: number, name: string }> = {
    pomodoro: { study: 25, rest: 5, name: "Teknik Pomodoro" },
    double_pomodoro: { study: 50, rest: 10, name: "Double Pomodoro" },
    ultradian: { study: 90, rest: 20, name: "Ritme Ultradian" },
    flexible: { study: 45, rest: 15, name: "Jadwal Kasual" }
  };

  const styleSetting = styleDurationMap[preferences.studyStyleId] || styleDurationMap.pomodoro;
  
  // Adjust study/break based on fatigue levels
  let studySecs = styleSetting.study;
  let breakSecs = styleSetting.rest;
  if (preferences.fatigueLevel >= 4) {
    // Highly exhausted: cut sessions shorter, prolong breaks
    studySecs = Math.max(20, studySecs - 5);
    breakSecs = breakSecs + 5;
  }

  const dailySchedule: ScheduleSession[] = [];
  const startHour = 19; // Default study starts at 19:00
  let currentMinutes = startHour * 60;

  const totalPossibleDuration = preferences.availableHoursPerDay * 60;
  let allocatedMinutes = 0;
  let sessionIndex = 1;

  // Distribute tasks across sessions
  let taskPtr = 0;

  while (allocatedMinutes < totalPossibleDuration && allocatedMinutes < 360) {
    // Decide subject
    let currentSubject = "Belajar Mandiri";
    let taskNameOurs = "";
    
    if (sortedTasks.length > 0) {
      const activeTask = sortedTasks[taskPtr % sortedTasks.length];
      const associatedCourse = courses.find(c => c.id === activeTask.courseId);
      currentSubject = associatedCourse ? associatedCourse.name : "Belajar Mandiri";
      taskNameOurs = activeTask.title;
    } else if (courses.length > 0) {
      const activeCourse = courses[taskPtr % courses.length];
      currentSubject = activeCourse.name;
    }

    // A. Study session
    const studyStartH = Math.floor(currentMinutes / 60);
    const studyStartM = currentMinutes % 60;
    const studyEndMinutes = currentMinutes + studySecs;
    const studyEndH = Math.floor(studyEndMinutes / 60);
    const studyEndM = studyEndMinutes % 60;

    dailySchedule.push({
      id: `s_${sessionIndex++}`,
      dayName: "Hari Ini",
      timeRange: `${studyStartH.toString().padStart(2, '0')}.${studyStartM.toString().padStart(2, '0')} - ${studyEndH.toString().padStart(2, '0')}.${studyEndM.toString().padStart(2, '0')}`,
      durationMinutes: studySecs,
      isBreak: false,
      type: "Belajar",
      subject: currentSubject,
      taskTitle: taskNameOurs || undefined,
      activityDescription: `Fokus penuh membaca literatur atau mencicil draf tugas '${taskNameOurs || currentSubject}'. Nonaktifkan smartphone.`
    });

    allocatedMinutes += studySecs;
    currentMinutes = studyEndMinutes;
    taskPtr++;

    // B. Break session (if we have time remaining)
    if (allocatedMinutes < totalPossibleDuration) {
      const breakStartH = Math.floor(currentMinutes / 60);
      const breakStartM = currentMinutes % 60;
      const breakEndMinutes = currentMinutes + breakSecs;
      const breakEndH = Math.floor(breakEndMinutes / 60);
      const breakEndM = breakEndMinutes % 60;

      dailySchedule.push({
        id: `s_${sessionIndex++}`,
        dayName: "Hari Ini",
        timeRange: `${breakStartH.toString().padStart(2, '0')}.${breakStartM.toString().padStart(2, '0')} - ${breakEndH.toString().padStart(2, '0')}.${breakEndM.toString().padStart(2, '0')}`,
        durationMinutes: breakSecs,
        isBreak: true,
        type: "Istirahat",
        subject: "Istirahat Sejenak",
        activityDescription: `Lakukan peregangan pinggang, minum segelas air mineral harian, atau cuci muka untuk menyegarkan saraf mata.`
      });

      allocatedMinutes += breakSecs;
      currentMinutes = breakEndMinutes;
    }
  }

  // 3. Productivity tips list
  const productivityTips = [
    "Singkirkan ponsel pintar Anda ke luar ruangan belajar atau aktifkan mode fokus 'Do Not Disturb' demi menghindari distraction loop.",
    "Buka botol minum ukuran besar di sebelah meja Anda. Dehidrasi ringan secara ilmiah mereduksi fokus kognitif hingga 20 persen.",
    "Lakukan review cepat pasca istirahat selama 2-3 menit terkait materi yang baru saja dikerjakan guna memperkuat retensi memori jangka panjang.",
    "Selesaikan tugas tersulit yang menguras mental Anda terlebih dahulu di sesi pertama saat energi biologis otak masih segar."
  ];

  // 4. Burnout Warning Engine evaluation
  let hasWarning = false;
  let severity: 'low' | 'medium' | 'high' | 'none' = 'none';
  let message = "Kondisi kebugaran mental Anda dinilai cukup prima. Anda siap menjalani sesi belajar terstruktur hari ini tanpa beban berlebih.";
  const recommendations: string[] = [];

  const difficultCoursesCount = courses.filter(c => c.difficulty === 'hard').length;
  const highUrgencyCount = tasks.filter(t => !t.completed && t.urgency === 'high').length;

  if (preferences.fatigueLevel >= 4 || (highUrgencyCount >= 2 && preferences.availableHoursPerDay >= 4)) {
    hasWarning = true;
    severity = 'high';
    message = "⚠️ DETEKSI KELELAHAN EKSTREM: Beban akademis atau rasa lelah fisik Anda berada di tingkat kritis. Memaksakan diri belajar berlebihan berisiko tinggi memicu depresi akademik/kejenuhan berat.";
    recommendations.push(
      "Kurangi durasi belajar hari ini sebesar minimal 40%, konversikan menjadi waktu istirahat tidur malam ekstra.",
      "Ganti metode belajar menjadi audio/video pasif alih-alih coding/menulis intensif yang melelahkan.",
      "Lakukan teknik deep breathing 4-7-8 selama tiga siklus penuh sebelum mengawali sesi belajar pertama Anda."
    );
  } else if (preferences.fatigueLevel === 3 || difficultCoursesCount >= 2) {
    hasWarning = true;
    severity = 'medium';
    message = "⚠️ PERINGATAN BEBAN SEDANG: Sinyal lelah awal mulai terdeteksi. Pengaturan jeda istirahat harus dilakukan secara disiplin penuh.";
    recommendations.push(
      "Minum teh hangat atau luangkan waktu 10 menit tanpa melihat layar monitor sama sekali.",
      "Batasi belajar kelompok jika dirasa memicu distitusi fokus verbal yang sia-sia."
    );
  } else {
    recommendations.push(
      "Tetap pertahankan konsistensi tidur malam yang stabil minimal 7 jam demi memulihkan sinapsis otak.",
      "Berikan apresiasi kecil pada diri Anda (self-reward) setelah sukses memenuhi seluruh target sesi hari ini."
    );
  }

  // 5. Academic motivation message
  const motivationMessages = [
    "Perjalanan akademis adalah lari maraton, bukan sprint 100 meter. Setiap langkah kecil mencicil tugas adalah langkah maju menuju kelulusan impianmu!",
    "Ingatlah, tidak ada yang langsung ahli dalam satu malam. Kesulitan hari ini sedang mengukir kecerdasan intelektualmu untuk masa depan yang gemilang.",
    "Progres sekecil apa pun tetaplah progres. Kamu sudah melangkah lebih jauh daripada mereka yang tidak memulai sama sekali. Semangat ya!",
    "Istirahat bukanlah kekalahan, melainkan persiapan krusial untuk melompat lebih tinggi. Percayalah pada kapasitas hebat dirimu!"
  ];
  const motivationMessage = motivationMessages[Math.floor(Math.random() * motivationMessages.length)];

  return {
    dailySchedule,
    priorityTasks,
    productivityTips,
    burnoutWarning: {
      hasWarning,
      severity,
      message,
      recommendations
    },
    motivationMessage
  };
}
