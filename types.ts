
export enum Subject {
  CHINESE = '语文',
  MATH = '数学',
  ENGLISH = '英语'
}

export interface TaskItem {
  id: string;
  subject: Subject;
  description: string;
  target?: number;
  unit?: string;
}

export interface DayRecord {
  date: string; // YYYY-MM-DD
  note?: string;
  completedTaskIds: string[];
}

export interface HolidayPlan {
  startDate: string;
  endDate: string;
  dailyTasks: TaskItem[];
}
