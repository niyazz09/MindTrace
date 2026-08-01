const parseDateString = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export function getMoodByDayOfWeek(entries) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const totals = days.reduce((acc, d) => {
    acc[d] = { sum: 0, count: 0 };
    return acc;
  }, {});

  entries.forEach(entry => {
    const date = parseDateString(entry.date);
    const dayName = days[date.getDay()];
    totals[dayName].sum += entry.mood;
    totals[dayName].count += 1;
  });

  const avgs = {};
  days.forEach(d => {
    const { sum, count } = totals[d];
    avgs[d] = count > 0 ? Number((sum / count).toFixed(1)) : 0;
  });
  return avgs;
}

export function getMoodByTag(entries) {
  const totals = {};
  entries.forEach(entry => {
    if (entry.tags && Array.isArray(entry.tags)) {
      entry.tags.forEach(tag => {
        if (!totals[tag]) {
          totals[tag] = { sum: 0, count: 0 };
        }
        totals[tag].sum += entry.mood;
        totals[tag].count += 1;
      });
    }
  });

  const avgs = {};
  Object.keys(totals).forEach(tag => {
    const { sum, count } = totals[tag];
    avgs[tag] = count > 0 ? Number((sum / count).toFixed(1)) : 0;
  });
  return avgs;
}

export function getTopInsight(entries) {
  if (!entries || entries.length === 0) return "Not enough data yet to identify emotional patterns.";

  let sundaySum = 0, sundayCount = 0;
  let otherDaysSum = 0, otherDaysCount = 0;

  entries.forEach(entry => {
    const date = parseDateString(entry.date);
    if (date.getDay() === 0) {
      sundaySum += entry.mood;
      sundayCount += 1;
    } else {
      otherDaysSum += entry.mood;
      otherDaysCount += 1;
    }
  });

  const sundayAvg = sundayCount > 0 ? sundaySum / sundayCount : 0;
  const otherDaysAvg = otherDaysCount > 0 ? otherDaysSum / otherDaysCount : 0;
  const sundayGap = otherDaysAvg - sundayAvg;

  let examDeadlineSum = 0, examDeadlineCount = 0;
  let otherTagsSum = 0, otherTagsCount = 0;

  entries.forEach(entry => {
    const isExamDeadline = entry.tags && (entry.tags.includes('exams') || entry.tags.includes('deadline'));
    if (isExamDeadline) {
      examDeadlineSum += entry.mood;
      examDeadlineCount += 1;
    } else {
      otherTagsSum += entry.mood;
      otherTagsCount += 1;
    }
  });

  const examDeadlineAvg = examDeadlineCount > 0 ? examDeadlineSum / examDeadlineCount : 0;
  const otherTagsAvg = otherTagsCount > 0 ? otherTagsSum / otherTagsCount : 0;
  const examDeadlineGap = otherTagsAvg - examDeadlineAvg;

  if (sundayGap <= 0 && examDeadlineGap <= 0) {
    return "Your emotional patterns look stable. Keep reflecting to discover deeper insights.";
  }

  if (sundayGap >= examDeadlineGap) {
    return `Your mood tends to dip on Sundays, averaging ${sundayAvg.toFixed(1)}/5 compared to ${otherDaysAvg.toFixed(1)}/5 on other days.`;
  } else {
    return `Entries tagged 'exams' or 'deadline' show a lower average mood of ${examDeadlineAvg.toFixed(1)}/5 compared to ${otherTagsAvg.toFixed(1)}/5 on other days.`;
  }
}

export function predictTodayMood(entries) {
  if (!entries || entries.length === 0) return null;

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayLongNames = {
    Sun: 'Sunday',
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday'
  };

  const today = new Date();
  const todayDayName = days[today.getDay()];

  const sameDayEntries = entries.filter(entry => {
    const d = parseDateString(entry.date);
    return days[d.getDay()] === todayDayName;
  });

  if (sameDayEntries.length < 3) return null;

  const sum = sameDayEntries.reduce((s, e) => s + e.mood, 0);
  const avgThisDay = sum / sameDayEntries.length;

  const otherEntries = entries.filter(entry => {
    const d = parseDateString(entry.date);
    return days[d.getDay()] !== todayDayName;
  });
  const otherSum = otherEntries.reduce((s, e) => s + e.mood, 0);
  const avgOtherDays = otherEntries.length > 0 ? otherSum / otherEntries.length : 0;

  const diff = avgOtherDays - avgThisDay;
  const dayNameLong = dayLongNames[todayDayName];

  if (diff >= 0.45) {
    return `${dayNameLong}s have historically been a bit heavier for you. Remember to take things slow and be gentle with yourself today.`;
  } else if (avgThisDay >= 4.0) {
    return `${dayNameLong}s tend to bring positive energy for you. Enjoy the bright vibes today!`;
  } else if (diff <= -0.45) {
    return `${dayNameLong}s are often brighter days for you compared to the rest of the week. Hope today treats you well!`;
  }
  
  return null;
}

export function calculateStreak(entries) {
  if (!entries || entries.length === 0) return 0;

  const parseDate = (dStr) => {
    const [y, m, d] = dStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const getDiffDays = (d1, d2) => {
    const oneDay = 24 * 60 * 60 * 1000;
    const date1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate());
    const date2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate());
    return Math.round(Math.abs((date1 - date2) / oneDay));
  };

  const uniqueDates = [...new Set(entries.map(e => e.date))]
    .sort((a, b) => parseDate(b) - parseDate(a));

  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  const latestDate = parseDate(uniqueDates[0]);
  const diffFromToday = getDiffDays(today, latestDate);

  if (diffFromToday > 1) return 0;

  let streak = 1;
  for (let i = 0; i < uniqueDates.length - 1; i++) {
    const curr = parseDate(uniqueDates[i]);
    const next = parseDate(uniqueDates[i + 1]);
    const diff = getDiffDays(curr, next);

    if (diff === 1) {
      streak++;
    } else if (diff > 1) {
      break;
    }
  }
  return streak;
}

export function detectEmotion(note, tags) {
  const text = (note || '').toLowerCase();
  
  const emotionKeywords = {
    Happy: ['happy', 'great', 'excellent', 'glad', 'joy', 'wonderful', 'amazing', 'good', 'content', 'pleasant'],
    Excited: ['excited', 'thrilled', 'hype', 'stoked', 'lively', 'fun'],
    Sad: ['sad', 'unhappy', 'cry', 'struggling', 'heavy', 'grief', 'lonely', 'disappointed', 'bad', 'blue', 'tears'],
    Anxious: ['anxious', 'worry', 'nervous', 'scared', 'panic', 'apprehensive', 'dread', 'jittery'],
    Stress: ['stressed', 'deadline', 'cram', 'exam', 'pressure', 'overwhelmed', 'busy', 'rush', 'exams'],
    Burnout: ['tired', 'exhausted', 'burnout', 'burnt', 'sleepy', 'draining', 'drain', 'fatigue'],
    Motivated: ['motivated', 'productive', 'complete', 'finished', 'working', 'focus', 'progress', 'goals'],
    Angry: ['angry', 'mad', 'annoyed', 'frustrated', 'hate', 'irritated']
  };

  let detected = 'Neutral';
  let maxCount = 0;

  Object.entries(emotionKeywords).forEach(([emotion, keywords]) => {
    let count = 0;
    keywords.forEach(kw => {
      const regex = new RegExp('\\b' + kw + '\\b', 'gi');
      const matches = text.match(regex);
      if (matches) {
        count += matches.length;
      }
    });

    // Tag and contextual weights
    if (emotion === 'Stress' && (tags.includes('exams') || tags.includes('deadline'))) count += 2;
    if (emotion === 'Happy' && tags.includes('social')) count += 1.5;
    if (emotion === 'Burnout' && tags.includes('sleep') && text.includes('tired')) count += 1.5;

    if (count > maxCount) {
      maxCount = count;
      detected = emotion;
    }
  });

  let confidence = 0.5;
  if (detected !== 'Neutral') {
    confidence = Math.min(0.5 + (maxCount * 0.15), 0.95);
  }

  return { emotion: detected, confidence };
}

export function getMemoryInsights(entries) {
  if (!entries || entries.length === 0) return [];

  const insights = [];

  const sundayEntries = entries.filter(e => {
    const d = parseDateString(e.date);
    return d.getDay() === 0;
  });
  const otherEntries = entries.filter(e => {
    const d = parseDateString(e.date);
    return d.getDay() !== 0;
  });

  if (sundayEntries.length > 0) {
    const sunAvg = sundayEntries.reduce((sum, e) => sum + e.mood, 0) / sundayEntries.length;
    const otherAvg = otherEntries.length > 0 ? otherEntries.reduce((sum, e) => sum + e.mood, 0) / otherEntries.length : 0;
    if (otherAvg - sunAvg >= 0.5) {
      insights.push({
        id: 'sun-dip',
        type: 'warning',
        text: `Sundays are consistently heavier for you, averaging ${sunAvg.toFixed(1)}/5 compared to ${otherAvg.toFixed(1)}/5 on other days.`
      });
    }
  }

  const examDeadlineEntries = entries.filter(e => 
    e.tags && (e.tags.includes('exams') || e.tags.includes('deadline'))
  );
  if (examDeadlineEntries.length > 0) {
    const edAvg = examDeadlineEntries.reduce((sum, e) => sum + e.mood, 0) / examDeadlineEntries.length;
    const count = examDeadlineEntries.length;
    insights.push({
      id: 'stress-trigger',
      type: 'stress',
      text: `You mentioned 'exams' or 'deadline' ${count} times, correlating with a lower average mood of ${edAvg.toFixed(1)}/5.`
    });
  }

  const socialEntries = entries.filter(e => e.tags && e.tags.includes('social'));
  if (socialEntries.length > 0) {
    const socAvg = socialEntries.reduce((sum, e) => sum + e.mood, 0) / socialEntries.length;
    insights.push({
      id: 'social-positive',
      type: 'success',
      text: `Your best days this month involved the tag 'social', averaging ${socAvg.toFixed(1)}/5.`
    });
  }

  return insights;
}
