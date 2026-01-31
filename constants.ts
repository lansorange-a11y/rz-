
import { Subject, TaskItem } from './types';

export const HOLIDAY_START = '2026-01-31';
export const HOLIDAY_END = '2026-02-28';

// No assignments during this period
export const REST_START = '2026-02-11';
export const REST_END = '2026-02-22';

export const DAILY_TASKS: TaskItem[] = [
  // 语文
  { id: 'zh-1', subject: Subject.CHINESE, description: '古诗词 (2首)' },
  { id: 'zh-2', subject: Subject.CHINESE, description: '每天一篇日记' },
  { id: 'zh-3', subject: Subject.CHINESE, description: '阅读理解/名著阅读' },
  // 数学
  { id: 'math-base', subject: Subject.MATH, description: '2篇基础题' },
  { id: 'math-var', subject: Subject.MATH, description: '4道变式题' },
  { id: 'math-2', subject: Subject.MATH, description: '2道思维拓展 (面积/应用题)' },
  // 英语
  { id: 'en-1', subject: Subject.ENGLISH, description: '2篇阅读理解' },
  { id: 'en-2', subject: Subject.ENGLISH, description: '背单词 (课内会写/会认)' },
  { id: 'en-3', subject: Subject.ENGLISH, description: '下册课文 (1篇)' },
  { id: 'en-4', subject: Subject.ENGLISH, description: '英语阅读 (1本)' },
];

export const SPECIAL_EVENTS: Record<string, string> = {
  '2026-02-05': '学而思 9:00',
  '2026-02-06': '学而思 9:00',
  '2026-02-07': '学而思 9:00',
  '2026-02-11': '回荆州 (休息开始)',
  '2026-02-15': '回深圳',
  '2026-02-17': '正月十五',
  '2026-02-22': '休息结束',
};
