import type { AppState, ExamStatus, Status, Task, Who } from '../types';
import { descendants } from '../content/mindmap';
import { isGiven } from './vaccineRules';

export const STATUSES: Status[] = ['completed', 'in_progress', 'medical_review', 'not_started'];
export interface Progress { total: number; counts: Record<Status, number>; pct: number }

export function progressOf(tasks: Task[]): Progress {
  const counts: Record<Status, number> = { not_started: 0, in_progress: 0, completed: 0, medical_review: 0 };
  tasks.forEach((t) => counts[t.status]++);
  return { total: tasks.length, counts, pct: tasks.length ? Math.round((counts.completed / tasks.length) * 100) : 0 };
}
export const byWho = (tasks: Task[], who: Who) => tasks.filter((t) => t.who === who);
export const dosesGiven = (s: AppState) => s.tasks.filter((t) => t.dose && isGiven(t)).length;
export const examsDone = (s: AppState) => s.tasks.filter((t) => t.category === 'exam' && t.status === 'completed').length;

const cache = new Map<string, Set<string>>();
/** Tiến độ của một node = các nhiệm vụ gắn với nó và mọi node con. */
export function nodeTasks(tasks: Task[], nodeId: string): Task[] {
  let ids = cache.get(nodeId);
  if (!ids) cache.set(nodeId, (ids = new Set(descendants(nodeId))));
  return tasks.filter((t) => t.nodeId && ids!.has(t.nodeId));
}
export function rollup(tasks: Task[]): Status | null {
  if (!tasks.length) return null;
  if (tasks.every((t) => t.status === 'completed')) return 'completed';
  if (tasks.some((t) => t.status === 'in_progress' || t.status === 'completed')) return 'in_progress';
  return tasks.some((t) => t.status === 'medical_review') ? 'medical_review' : 'not_started';
}

/** Trạng thái khám/xét nghiệm (6 mức) → trạng thái tổng quan (4 mức). */
export function examToStatus(e: ExamStatus, category: Task['category']): Status {
  switch (e) {
    case 'unbooked': return 'not_started';
    case 'booked': case 'awaiting': return 'in_progress';
    case 'done': return category === 'lab' ? 'in_progress' : 'completed';
    case 'resulted': return 'completed';
    case 'review': return 'medical_review';
  }
}
const STATUS_TO_EXAM: Record<Status, ExamStatus> = { not_started: 'unbooked', in_progress: 'booked', completed: 'resulted', medical_review: 'review' };

/** Mọi thay đổi trạng thái đi qua đây để status, exam và ngày hoàn thành luôn khớp nhau. */
export function withStatus(t: Task, status: Status, today: string): Task {
  return {
    ...t, status, doneDate: status === 'completed' ? t.doneDate || today : '',
    ...(t.exam ? { exam: examToStatus(t.exam, t.category) === status ? t.exam : status === 'completed' && t.category === 'exam' ? 'done' as const : STATUS_TO_EXAM[status] } : {}),
  };
}
export function withExam(t: Task, exam: ExamStatus, today: string): Task {
  return { ...withStatus(t, examToStatus(exam, t.category), today), exam };
}
