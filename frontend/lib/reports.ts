import { fetchAPI } from './api';

export interface WeeklyReportStats {
  entry_count: number;
  avg_mood: number;
  mood_by_day: Record<string, number | null>;
  top_tags: Array<{ tag: string; count: number }>;
}

export interface WeeklyReportInsight {
  type: 'success' | 'warning' | 'stress';
  text: string;
}

export interface WeeklyReport {
  id: string;
  user_id: string;
  week_start: string; // YYYY-MM-DD
  week_end: string;   // YYYY-MM-DD
  generated_at: string;
  stats: WeeklyReportStats;
  narrative: string;
  insights: WeeklyReportInsight[];
}

/**
 * Generate or retrieve a cached weekly report.
 * @param targetDate Optional target date inside the week (YYYY-MM-DD)
 */
export async function generateWeeklyReport(targetDate?: string): Promise<WeeklyReport> {
  const url = `/api/v1/reports/weekly${targetDate ? `?target_date=${targetDate}` : ''}`;
  return fetchAPI(url, { method: 'POST' });
}

/**
 * Retrieve the full collection of historically generated weekly reports.
 */
export async function fetchWeeklyReports(): Promise<WeeklyReport[]> {
  return fetchAPI('/api/v1/reports/');
}
