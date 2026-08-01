import { fetchDashboardData } from './dashboard';
import { fetchWeeklyReports } from './reports';
import { fetchChatSession } from './chat';

export interface ProfileDetails {
  totalReflections: number;
  totalReports: number;
  totalConversations: number;
  avgMood: number;
  favoriteTags: string[];
}

/**
 * Aggregate user statistics across dashboard, reports list, and active chats history.
 */
export async function fetchProfileDetails(): Promise<ProfileDetails> {
  try {
    // Run queries in parallel for high efficiency
    const [dashboardData, reportsList, chatSession] = await Promise.all([
      fetchDashboardData().catch(() => null),
      fetchWeeklyReports().catch(() => []),
      fetchChatSession().catch(() => null)
    ]);

    const totalReflections = dashboardData?.total_entries || 0;
    const avgMood = dashboardData?.avg_mood || 0.0;
    
    // Sort and extract top logged tags
    const topTagsList = dashboardData?.top_tags || [];
    const favoriteTags = topTagsList.slice(0, 3).map((item: any) => item.tag);

    const totalReports = reportsList.length;
    const totalConversations = chatSession?.messages ? chatSession.messages.length : 0;

    return {
      totalReflections,
      totalReports,
      totalConversations,
      avgMood,
      favoriteTags
    };
  } catch (err) {
    console.warn('Profile details aggregation failed, returning fallbacks:', err);
    return {
      totalReflections: 0,
      totalReports: 0,
      totalConversations: 0,
      avgMood: 0.0,
      favoriteTags: []
    };
  }
}
