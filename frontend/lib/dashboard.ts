import { fetchAPI } from './api';

export interface JournalEntry {
  id: string;
  user_id: string;
  date: string;
  mood: number;
  tags: string[];
  note: string;
  emotion: string;
  confidence: number;
  ai_reflection: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

export interface MoodDistribution {
  mood_1: number;
  mood_2: number;
  mood_3: number;
  mood_4: number;
  mood_5: number;
}

export interface TagFrequency {
  tag: string;
  count: number;
}

export interface DashboardData {
  streak: number;
  longest_streak: number;
  average_mood: number;
  recent_entries: JournalEntry[];
  mood_distribution: MoodDistribution;
  top_tags: TagFrequency[];
}

/**
 * Service to retrieve the user's dashboard statistics from the FastAPI backend.
 */
export async function fetchDashboardData(): Promise<DashboardData> {
  return fetchAPI('/api/v1/dashboard/');
}
