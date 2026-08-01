'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Activity, 
  BookOpen, 
  MessageSquare, 
  Settings, 
  LogOut, 
  FileText,
  Calendar,
  Flame,
  Award,
  Zap,
  Shield,
  Heart,
  Smile,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { fetchProfileDetails, ProfileDetails } from '@/lib/profile';
import { Logo } from '@/components/ui/logo';
import { Card } from '@/components/ui/card';
import { Skeleton, LoadingSpinner } from '@/components/ui/states';
import { PageContainer } from '@/components/ui/layouts';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  unlocked: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout, isAuthenticated, loading: authLoading } = useAuth();
  
  const [details, setDetails] = useState<ProfileDetails | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load: Check Auth and Fetch Aggregated Stats
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (isAuthenticated) {
      loadProfileData();
    }
  }, [isAuthenticated, authLoading, router]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const data = await fetchProfileDetails();
      setDetails(data);
    } catch (err) {
      console.warn('Profile statistics failed to compile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  // Get user avatar initials
  const getUserInitials = () => {
    if (!user || !user.username) return 'S';
    return user.username.slice(0, 2).toUpperCase();
  };

  // Date styling formatting
  const getMemberSinceDate = () => {
    if (!user || !user.created_at) return 'July 2026';
    const date = new Date(user.created_at);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  // Compute dynamic achievements based on actual totals
  const getDynamicAchievements = (): Achievement[] => {
    if (!details || !user) return [];
    
    const longest = user.streak_cache?.longest_streak || 0;
    
    return [
      {
        id: 'first-reflection',
        title: 'First Reflection',
        description: 'Logged your very first daily reflection check-in.',
        icon: <CheckCircle className="w-4 h-4" />,
        unlocked: details.totalReflections > 0,
      },
      {
        id: 'streak-master',
        title: 'Streak Master',
        description: 'Maintained a wellbeing reflection streak of 7 days or more.',
        icon: <Flame className="w-4 h-4 fill-current" />,
        unlocked: longest >= 7,
      },
      {
        id: 'explorer',
        title: 'Reflection Explorer',
        description: 'Explored self-care patterns by logging at least 5 entries.',
        icon: <Zap className="w-4 h-4 fill-current" />,
        unlocked: details.totalReflections >= 5,
      },
      {
        id: 'positive-momentum',
        title: 'Positive Momentum',
        description: 'Achieved a positive average mood of 3.5 or higher.',
        icon: <Smile className="w-4 h-4" />,
        unlocked: details.avgMood >= 3.5 && details.totalReflections >= 3,
      },
      {
        id: 'companion-dialogues',
        title: 'Deep Seeker',
        description: 'Conversed in over 10 messages with the AI companion.',
        icon: <MessageSquare className="w-4 h-4" />,
        unlocked: details.totalConversations >= 10,
      }
    ];
  };

  const achievements = getDynamicAchievements();
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  const ease = [0.16, 1, 0.3, 1];

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="min-h-screen bg-[#090909] text-[#FAFAFA] flex items-center justify-center">
        <LoadingSpinner className="w-6 h-6 animate-spin text-[#16C47F]" />
      </div>
    );
  }

  return (
    <PageContainer glow={!loading}>
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 w-full bg-[#090909]/92 backdrop-blur-md border-b border-[#1E1E1E] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Logo />
          
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-[#16C47F] animate-pulse" />
            <span className="text-xs text-[#A1A1AA]">Seeker Workspace</span>
            <button
              onClick={handleLogout}
              className="p-2 ml-2 rounded-lg border border-[#1E1E1E] bg-[#111111] hover:bg-[#1A1A1A] text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-6xl mx-auto flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-52 shrink-0 border-r border-[#1E1E1E] py-8 px-4 gap-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] px-3 mb-3 text-[#525252]">
            Navigation
          </p>
          {[
            { label: 'Overview', icon: <Activity className="w-4 h-4" />, active: false, href: '/dashboard' },
            { label: 'Reflections', icon: <BookOpen className="w-4 h-4" />, active: false, href: '/journal' },
            { label: 'AI Companion', icon: <MessageSquare className="w-4 h-4" />, active: false, href: '/chat' },
            { label: 'Weekly Reports', icon: <FileText className="w-4 h-4" />, active: false, href: '/reports' },
            { label: 'History', icon: <Calendar className="w-4 h-4" />, active: false, href: '/history' },
          ].map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-[13px] transition-all ${
                item.active 
                  ? 'bg-[#16C47F]/8 text-[#FAFAFA] border-l-2 border-[#16C47F]' 
                  : 'text-[#A1A1AA] hover:text-[#FAFAFA] hover:bg-[#111111]'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </aside>

        {/* Profile Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {loading ? (
            <div className="space-y-6 max-w-2xl mx-auto">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-60 w-full" />
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease }}
              className="max-w-2xl mx-auto space-y-6"
            >
              {/* User Meta Card */}
              <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5 shadow-sm text-center sm:text-left">
                {/* Visual Avatar with initials */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#16C47F] to-[#5EEAD4] flex items-center justify-center text-[#090909] text-xl font-bold select-none shrink-0 shadow-[0_0_20px_rgba(22,196,127,0.15)]">
                  {getUserInitials()}
                </div>
                
                <div className="space-y-1">
                  <h1 className="text-lg font-bold text-[#FAFAFA] tracking-tight">{user?.username}</h1>
                  <p className="text-xs text-[#A1A1AA]">{user?.email}</p>
                  <p className="text-[10px] text-[#525252] pt-1">
                    Member since {getMemberSinceDate()}
                  </p>
                </div>

                <div className="sm:ml-auto">
                  <Link
                    href="/settings"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#1E1E1E] bg-[#1A1A1A] hover:bg-[#222] text-xs font-semibold text-[#A1A1AA] hover:text-[#FAFAFA] transition-all cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Manage Settings
                  </Link>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-4 flex flex-col justify-between min-h-[90px]">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">Current Streak</span>
                  <p className="text-xl font-extrabold text-[#FAFAFA] mt-2 flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500 fill-current" />
                    {user?.streak_cache?.current_streak || 0} <span className="text-[10px] font-normal text-[#A1A1AA]">days</span>
                  </p>
                </div>

                <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-4 flex flex-col justify-between min-h-[90px]">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">Longest Streak</span>
                  <p className="text-xl font-extrabold text-[#FAFAFA] mt-2 flex items-center gap-1">
                    <Award className="w-4 h-4 text-[#16C47F]" />
                    {user?.streak_cache?.longest_streak || 0} <span className="text-[10px] font-normal text-[#A1A1AA]">days</span>
                  </p>
                </div>

                <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-4 flex flex-col justify-between min-h-[90px]">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">Total Reflections</span>
                  <p className="text-xl font-extrabold text-[#FAFAFA] mt-2 flex items-center gap-1">
                    <BookOpen className="w-4 h-4 text-[#5EEAD4]" />
                    {details?.totalReflections || 0} <span className="text-[10px] font-normal text-[#A1A1AA]">logs</span>
                  </p>
                </div>

                <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-4 flex flex-col justify-between min-h-[90px]">
                  <span className="text-[9px] uppercase tracking-wider font-bold text-[#525252] block">Reports Generated</span>
                  <p className="text-xl font-extrabold text-[#FAFAFA] mt-2 flex items-center gap-1">
                    <FileText className="w-4 h-4 text-amber-500" />
                    {details?.totalReports || 0} <span className="text-[10px] font-normal text-[#A1A1AA]">weeks</span>
                  </p>
                </div>
              </div>

              {/* Dynamic Achievements Block */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252]">
                  Wellbeing Achievements ({unlockedCount} / {achievements.length})
                </h3>
                
                {unlockedCount === 0 ? (
                  <div className="bg-[#111] border border-[#1E1E1E] rounded-2xl p-8 text-center text-xs text-[#A1A1AA] leading-relaxed">
                    No achievements unlocked yet. Journal consistently to claim your first badge!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {achievements.map((ach) => (
                      <div 
                        key={ach.id}
                        className={`border rounded-xl p-4 flex gap-3.5 select-text ${
                          ach.unlocked
                            ? 'bg-[#16C47F]/8 border-[#16C47F]/20 text-[#FAFAFA]'
                            : 'bg-[#111111]/40 border-[#1E1E1E]/60 opacity-40'
                        }`}
                      >
                        <div className={`p-2 rounded-lg shrink-0 mt-0.5 border ${
                          ach.unlocked 
                            ? 'bg-[#16C47F]/10 border-[#16C47F]/10 text-[#16C47F]' 
                            : 'bg-zinc-800 border-zinc-800 text-zinc-500'
                        }`}>
                          {ach.icon}
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold block">{ach.title}</span>
                          <span className="text-[10px] leading-relaxed opacity-75">{ach.description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Personal check-in progress Goals */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252]">
                  Wellbeing Targets
                </h3>

                <Card className="space-y-4">
                  {/* Goal 1 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-semibold text-[#A1A1AA]">
                      <span>Weekly Reflections Consistency</span>
                      <span className="text-[#FAFAFA]">
                        {details ? Math.min(details.totalReflections, 5) : 0} / 5 check-ins
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-[#16C47F]" 
                        style={{ width: `${details ? Math.min((details.totalReflections / 5) * 100, 100) : 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Goal 2 */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-semibold text-[#A1A1AA]">
                      <span>AI Insights Grounding</span>
                      <span className="text-[#FAFAFA]">{details?.totalConversations || 0} / 10 dialogues</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#090909] border border-[#1E1E1E] rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-[#5EEAD4]" 
                        style={{ width: `${details ? Math.min((details.totalConversations / 10) * 100, 100) : 0}%` }}
                      />
                    </div>
                  </div>
                </Card>
              </div>

              {/* Danger Zone */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-[#525252]">
                  Danger Zone
                </h3>

                <div className="bg-rose-950/5 border border-rose-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[#FAFAFA] block">Sign Out</span>
                    <span className="text-[10px] text-[#A1A1AA] leading-relaxed">Log out of your current session on this device.</span>
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-950/20 text-xs font-semibold text-rose-400 hover:text-rose-300 rounded-lg transition-all cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out Account
                  </button>
                </div>
              </div>

            </motion.div>
          )}
        </main>
      </div>
    </PageContainer>
  );
}
