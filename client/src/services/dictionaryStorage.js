import { fetchDailyDictionaryApi } from './api.js';

const DEBUG_DATE_KEY = 'digital_saathi_debug_date';

export function getDictionaryUserKey(user) {
  if (!user) return 'guest';
  return user.id || user.email || user.phone || 'guest';
}

/**
 * Returns local calendar date in YYYY-MM-DD using the user's device timezone.
 * Supports optional override in localStorage (`digital_saathi_debug_date`) for automated multi-day testing.
 */
export function getLocalDateString(dateObj = new Date()) {
  try {
    const debugDate = localStorage.getItem(DEBUG_DATE_KEY);
    if (debugDate && /^\d{4}-\d{2}-\d{2}$/.test(debugDate.trim())) {
      return debugDate.trim();
    }
  } catch {
    // ignore storage access issues
  }
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStorageKey(userKey) {
  return `digital_saathi_dict_v1_${userKey || 'guest'}`;
}

export function readDictionaryRecord(userKey) {
  try {
    const raw = localStorage.getItem(getStorageKey(userKey));
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        seenIds: Array.isArray(parsed.seenIds) ? parsed.seenIds : [],
        todayDate: typeof parsed.todayDate === 'string' ? parsed.todayDate : '',
        todayIds: Array.isArray(parsed.todayIds) ? parsed.todayIds : [],
        yesterdayDate: typeof parsed.yesterdayDate === 'string' ? parsed.yesterdayDate : '',
        yesterdayIds: Array.isArray(parsed.yesterdayIds) ? parsed.yesterdayIds : [],
        learnedIds: Array.isArray(parsed.learnedIds) ? parsed.learnedIds : []
      };
    }
  } catch {
    // fallback to clean record
  }
  return {
    seenIds: [],
    todayDate: '',
    todayIds: [],
    yesterdayDate: '',
    yesterdayIds: [],
    learnedIds: []
  };
}

export function writeDictionaryRecord(userKey, record) {
  try {
    localStorage.setItem(getStorageKey(userKey), JSON.stringify(record));
  } catch {
    // ignore quota issues
  }
}

/**
 * Synchronizes Today's 8 words, Yesterday's words, and Learned words for the current local date and language.
 * Keeps the exact same 8 word IDs throughout the whole local day even when app language changes.
 */
export async function syncDailyDictionaryState(userKey, lang = 'en') {
  const localToday = getLocalDateString();
  const record = readDictionaryRecord(userKey);

  const isSameDay = record.todayDate === localToday && record.todayIds.length > 0;

  let nextYesterdayIds = record.yesterdayIds;
  let nextYesterdayDate = record.yesterdayDate;
  if (!isSameDay && record.todayIds.length > 0 && record.todayDate) {
    nextYesterdayIds = [...record.todayIds];
    nextYesterdayDate = record.todayDate;
  }

  const res = await fetchDailyDictionaryApi({
    seenIds: record.seenIds,
    existingTodayIds: isSameDay ? record.todayIds : [],
    yesterdayIds: nextYesterdayIds,
    learnedIds: record.learnedIds,
    lang,
    count: 8
  });

  if (!res || !res.success || !Array.isArray(res.todayWords)) {
    return {
      success: false,
      record,
      todayWords: [],
      wordOfTheDay: null,
      yesterdayWords: [],
      learnedWords: [],
      allTerms: [],
      totalBankCount: 0,
      unseenRemaining: 0,
      generatedByGemini: false,
      fallbackUsed: false
    };
  }

  const newTodayIds = res.todayWords.map(w => w.id);
  const newTodaySet = new Set(newTodayIds);

  // Maintain chronological order of seenIds; move any recycled oldest IDs to back if bank rolled over
  let nextSeenIds;
  if (isSameDay) {
    nextSeenIds = Array.from(new Set([...record.seenIds, ...newTodayIds]));
  } else if (res.fallbackUsed) {
    nextSeenIds = [...record.seenIds.filter(id => !newTodaySet.has(id)), ...newTodayIds];
  } else {
    nextSeenIds = [...record.seenIds];
    for (const id of newTodayIds) {
      if (!nextSeenIds.includes(id)) nextSeenIds.push(id);
    }
  }

  const updatedRecord = {
    seenIds: nextSeenIds,
    todayDate: localToday,
    todayIds: newTodayIds,
    yesterdayDate: nextYesterdayDate,
    yesterdayIds: nextYesterdayIds,
    learnedIds: record.learnedIds
  };

  writeDictionaryRecord(userKey, updatedRecord);

  return {
    success: true,
    record: updatedRecord,
    todayWords: res.todayWords,
    wordOfTheDay: res.wordOfTheDay || res.todayWords[0] || null,
    yesterdayWords: res.yesterdayWords || [],
    learnedWords: res.learnedWords || [],
    allTerms: res.allTerms || [],
    totalBankCount: res.totalBankCount || (res.allTerms ? res.allTerms.length : 0),
    unseenRemaining: res.unseenRemaining ?? 0,
    generatedByGemini: Boolean(res.generatedByGemini),
    fallbackUsed: Boolean(res.fallbackUsed)
  };
}

export function toggleLearnedWordInStorage(userKey, termId) {
  const record = readDictionaryRecord(userKey);
  const exists = record.learnedIds.includes(termId);
  const learnedIds = exists
    ? record.learnedIds.filter(id => id !== termId)
    : [termId, ...record.learnedIds];
  const updated = { ...record, learnedIds };
  writeDictionaryRecord(userKey, updated);
  return { learnedIds, added: !exists };
}

export function resetWordHistoryInStorage(userKey) {
  const record = readDictionaryRecord(userKey);
  const updated = {
    seenIds: [],
    todayDate: '',
    todayIds: [],
    yesterdayDate: '',
    yesterdayIds: [],
    learnedIds: record.learnedIds
  };
  writeDictionaryRecord(userKey, updated);
  return updated;
}
