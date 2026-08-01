/**
 * Single source of truth for wellbeing tags supported by the FastAPI backend validation schemas.
 */
export const WELLBEING_TAGS = [
  'work',
  'sleep',
  'social',
  'family',
  'exams',
  'health',
  'other'
] as const;

export type WellbeingTag = typeof WELLBEING_TAGS[number];
