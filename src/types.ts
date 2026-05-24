export interface Course {
  id: string;
  name: string;
  difficulty: 'easy' | 'medium' | 'hard';
  color: string;
}

export interface Task {
  id: string;
  courseId: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  urgency: 'high' | 'medium' | 'low';
  completed: boolean;
  status?: 'todo' | 'progress' | 'completed'; // Kanban status
}

export interface StudyNote {
  id: string;
  courseId: string;
  title: string;
  content: string;
  createdAt: string;
}

export interface StudyStyle {
  id: string;
  name: string;
  studyDuration: number; // in minutes
  breakDuration: number; // in minutes
  description: string;
}

export interface UserPreferences {
  availableHoursPerDay: number;
  fatigueLevel: number; // 1 to 5 (1: Segar/Energetik, 5: Sangat Lelah)
  studyStyleId: string;
}

export interface ScheduleSession {
  id: string;
  dayName: string; // e.g., "Senin", "Selasa" etc., or "Hari Ini"
  timeRange: string; // e.g., "09:00 - 09:50"
  durationMinutes: number;
  isBreak: boolean;
  type: string; // "Belajar" | "Istirahat"
  subject: string; // Course name or "Istirahat" / "Break"
  taskTitle?: string; // If specific task
  activityDescription: string;
}

export interface PriorityTaskResult {
  title: string;
  courseName: string;
  dueDate: string;
  reason: string;
  urgency: 'high' | 'medium' | 'low';
}

export interface BurnoutWarningResult {
  hasWarning: boolean;
  severity: 'low' | 'medium' | 'high' | 'none';
  message: string;
  recommendations: string[];
}

export interface StudyScheduleResult {
  dailySchedule: ScheduleSession[];
  priorityTasks: PriorityTaskResult[];
  productivityTips: string[];
  burnoutWarning: BurnoutWarningResult;
  motivationMessage: string;
}
