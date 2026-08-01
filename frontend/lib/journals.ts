import { fetchAPI } from './api';

export interface JournalCreateInput {
  date: string; // YYYY-MM-DD
  mood: number; // 1 to 5
  tags: string[];
  note: string;
}

export interface JournalUpdateInput {
  mood?: number;
  tags?: string[];
  note?: string;
}

export interface AIAnalysis {
  emotion: string;
  stress_level: number;
  energy_level: number;
  positives: string[];
  concerns: string[];
  recommendations: string[];
}

export interface JournalEntry {
  id: string;
  user_id: string;
  date: string;
  mood: number;
  tags: string[];
  note: string;
  ai_reflection?: string;
  ai_analysis?: AIAnalysis;
  created_at: string;
  updated_at: string;
}

/**
 * Log a new daily journal check-in entry.
 */
export async function createJournalEntry(entry: JournalCreateInput): Promise<JournalEntry> {
  return fetchAPI('/api/v1/journals/', {
    method: 'POST',
    body: JSON.stringify(entry),
  });
}

/**
 * Fetch a paged list of daily journal logs.
 */
export async function fetchJournals(skip = 0, limit = 20): Promise<JournalEntry[]> {
  return fetchAPI(`/api/v1/journals/?skip=${skip}&limit=${limit}`);
}

/**
 * Check if the user has logged a check-in today.
 */
export async function fetchTodayJournal(): Promise<JournalEntry | null> {
  return fetchAPI('/api/v1/journals/today');
}

/**
 * Retrieve a specific journal entry by ID.
 */
export async function fetchJournalById(entryId: string): Promise<JournalEntry> {
  return fetchAPI(`/api/v1/journals/${entryId}`);
}

/**
 * Update details of an existing journal entry.
 */
export async function updateJournalEntry(entryId: string, updates: JournalUpdateInput): Promise<JournalEntry> {
  return fetchAPI(`/api/v1/journals/${entryId}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

/**
 * Soft-delete a specific journal entry.
 */
export async function deleteJournalEntry(entryId: string): Promise<null> {
  return fetchAPI(`/api/v1/journals/${entryId}`, {
    method: 'DELETE',
  });
}
