import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ADHKAR_BY_CATEGORY,
  AdhkarCategory,
  TASBIH_PHRASES,
} from '../data/adhkar';
import { getTodayKey, playSoftTick } from '../utils/arabic';

export type FontScale = 'sm' | 'md' | 'lg' | 'xl';
export type DateDisplayMode = 'both' | 'hijri' | 'gregorian';

export interface DailyRecord {
  counts: Record<string, number>;
  tasbihTotal: number;
}

export interface ReaderSettings {
  theme: 'light' | 'dark';
  fontScale: FontScale;
  showVirtues: boolean;
  soundEnabled: boolean;
  autoAdvanceFocus: boolean;
  hijriOffset: number;
  customDate: string;
  dateDisplayMode: DateDisplayMode;
}

interface PersistedState {
  records: Record<string, DailyRecord>;
  favorites: string[];
  settings: ReaderSettings;
  tasbihPhraseId: string;
  tasbihCount: number;
  tasbihTarget: number; // 0 means open/unlimited
  tasbihRounds: number;
  tasbihTotal: number;
}

const STORAGE_KEY = 'sakina_adhkar_v1';

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  fontScale: 'md',
  showVirtues: true,
  soundEnabled: true,
  autoAdvanceFocus: true,
  hijriOffset: 0,
  customDate: '',
  dateDisplayMode: 'both',
};

const DEFAULT_STATE: PersistedState = {
  records: {},
  favorites: ['m-kursi', 'm-sayyid-istighfar', 'e-kalimat-tammat'],
  settings: DEFAULT_SETTINGS,
  tasbihPhraseId: TASBIH_PHRASES[0].id,
  tasbihCount: 0,
  tasbihTarget: 33,
  tasbihRounds: 0,
  tasbihTotal: 0,
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const records = parsed.records ?? {};
    const migratedTotal =
      typeof parsed.tasbihTotal === 'number'
        ? parsed.tasbihTotal
        : Object.values(records).reduce(
            (sum, rec) => sum + (typeof rec?.tasbihTotal === 'number' ? rec.tasbihTotal : 0),
            0
          );
    return {
      records,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : DEFAULT_STATE.favorites,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      tasbihPhraseId: parsed.tasbihPhraseId ?? DEFAULT_STATE.tasbihPhraseId,
      tasbihCount: typeof parsed.tasbihCount === 'number' ? parsed.tasbihCount : 0,
      tasbihTarget: typeof parsed.tasbihTarget === 'number' ? parsed.tasbihTarget : 33,
      tasbihRounds: typeof parsed.tasbihRounds === 'number' ? parsed.tasbihRounds : 0,
      tasbihTotal: migratedTotal,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useAdhkarState() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());

  // Automatically roll over todayKey if the mobile app remains open past midnight
  useEffect(() => {
    const syncDay = () => {
      const nextKey = getTodayKey();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
    };
    const id = window.setInterval(syncDay, 60000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDay();
    };
    window.addEventListener('focus', syncDay);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', syncDay);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Sync dark mode class on <html> and mobile status bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    const isDark = state.settings.theme === 'dark';
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0B1310' : '#0F5132');
    }
  }, [state.settings.theme]);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const todayRecord: DailyRecord = useMemo(
    () => state.records[todayKey] ?? { counts: {}, tasbihTotal: 0 },
    [state.records, todayKey]
  );

  const getCount = useCallback(
    (id: string) => todayRecord.counts[id] ?? 0,
    [todayRecord.counts]
  );

  const incrementDhikr = useCallback(
    (id: string, target: number): { nextCount: number; justCompleted: boolean } => {
      const current = todayRecord.counts[id] ?? 0;
      if (current >= target) {
        return { nextCount: current, justCompleted: false };
      }
      const nextCount = current + 1;
      const justCompleted = nextCount === target;

      if (state.settings.soundEnabled) {
        playSoftTick(justCompleted);
      }

      setState((prev) => {
        const rec = prev.records[todayKey] ?? { counts: {}, tasbihTotal: 0 };
        const prevCount = rec.counts[id] ?? 0;
        if (prevCount >= target) return prev;
        return {
          ...prev,
          records: {
            ...prev.records,
            [todayKey]: {
              ...rec,
              counts: {
                ...rec.counts,
                [id]: prevCount + 1,
              },
            },
          },
        };
      });

      return { nextCount, justCompleted };
    },
    [state.settings.soundEnabled, todayKey, todayRecord.counts]
  );

  const resetDhikr = useCallback(
    (id: string) => {
      setState((prev) => {
        const rec = prev.records[todayKey] ?? { counts: {}, tasbihTotal: 0 };
        const nextCounts = { ...rec.counts };
        delete nextCounts[id];
        return {
          ...prev,
          records: {
            ...prev.records,
            [todayKey]: {
              ...rec,
              counts: nextCounts,
            },
          },
        };
      });
    },
    [todayKey]
  );

  const resetCategory = useCallback(
    (category: AdhkarCategory) => {
      const ids = new Set(ADHKAR_BY_CATEGORY[category].map((item) => item.id));
      setState((prev) => {
        const rec = prev.records[todayKey] ?? { counts: {}, tasbihTotal: 0 };
        const nextCounts: Record<string, number> = {};
        for (const [k, v] of Object.entries(rec.counts)) {
          if (!ids.has(k)) {
            nextCounts[k] = v;
          }
        }
        return {
          ...prev,
          records: {
            ...prev.records,
            [todayKey]: {
              ...rec,
              counts: nextCounts,
            },
          },
        };
      });
    },
    [todayKey]
  );

  const toggleFavorite = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(id);
      return {
        ...prev,
        favorites: exists
          ? prev.favorites.filter((f) => f !== id)
          : [...prev.favorites, id],
      };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<ReaderSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  // Tasbih handlers
  const incrementTasbih = useCallback(() => {
    const reachedTarget = state.tasbihTarget > 0 && state.tasbihCount + 1 >= state.tasbihTarget;
    if (state.settings.soundEnabled) {
      playSoftTick(reachedTarget);
    }

    setState((prev) => {
      const rec = prev.records[todayKey] ?? { counts: {}, tasbihTotal: 0 };
      const nextRaw = prev.tasbihCount + 1;
      const done = prev.tasbihTarget > 0 && nextRaw >= prev.tasbihTarget;

      return {
        ...prev,
        tasbihCount: done ? 0 : nextRaw,
        tasbihRounds: done ? prev.tasbihRounds + 1 : prev.tasbihRounds,
        tasbihTotal: prev.tasbihTotal + 1,
        records: {
          ...prev.records,
          [todayKey]: {
            ...rec,
            tasbihTotal: rec.tasbihTotal + 1,
          },
        },
      };
    });
  }, [state.settings.soundEnabled, state.tasbihCount, state.tasbihTarget, todayKey]);

  const resetTasbihCurrent = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tasbihCount: 0,
      tasbihRounds: 0,
      tasbihTotal: 0,
    }));
  }, []);

  const setTasbihPhrase = useCallback((phraseId: string) => {
    setState((prev) => ({
      ...prev,
      tasbihPhraseId: phraseId,
    }));
  }, []);

  const setTasbihTarget = useCallback((target: number) => {
    setState((prev) => ({
      ...prev,
      tasbihTarget: target,
    }));
  }, []);

  const getCategoryProgress = useCallback(
    (category: AdhkarCategory, dateKey: string = todayKey) => {
      const items = ADHKAR_BY_CATEGORY[category];
      const rec = state.records[dateKey]?.counts ?? {};
      let completedItems = 0;
      let totalTapsDone = 0;
      let totalTapsTarget = 0;

      for (const item of items) {
        const done = Math.min(rec[item.id] ?? 0, item.count);
        totalTapsDone += done;
        totalTapsTarget += item.count;
        if (done >= item.count) {
          completedItems += 1;
        }
      }

      const percent = items.length > 0 ? Math.round((completedItems / items.length) * 100) : 0;
      return {
        completedItems,
        totalItems: items.length,
        totalTapsDone,
        totalTapsTarget,
        percent,
        isComplete: completedItems === items.length && items.length > 0,
      };
    },
    [state.records, todayKey]
  );

  const hasActivityOnDate = useCallback(
    (dateKey: string) => {
      const rec = state.records[dateKey];
      if (!rec) return { morning: false, evening: false, any: false };
      const mDone = ADHKAR_BY_CATEGORY.morning.some((i) => (rec.counts[i.id] ?? 0) > 0);
      const eDone = ADHKAR_BY_CATEGORY.evening.some((i) => (rec.counts[i.id] ?? 0) > 0);
      const anyCount =
        Object.values(rec.counts).some((v) => v > 0) || rec.tasbihTotal > 0;
      return { morning: mDone, evening: eDone, any: anyCount };
    },
    [state.records]
  );

  const streakDays = useMemo(() => {
    let streak = 0;
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = getTodayKey(d);
      const act = hasActivityOnDate(key);
      if (act.any) {
        streak += 1;
      } else if (i > 0) {
        break;
      }
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }, [hasActivityOnDate]);

  return {
    todayKey,
    todayRecord,
    favorites: state.favorites,
    settings: state.settings,
    tasbih: {
      phraseId: state.tasbihPhraseId,
      count: state.tasbihCount,
      target: state.tasbihTarget,
      rounds: state.tasbihRounds,
      todayTotal: state.tasbihTotal,
    },
    getCount,
    incrementDhikr,
    resetDhikr,
    resetCategory,
    toggleFavorite,
    updateSettings,
    incrementTasbih,
    resetTasbihCurrent,
    setTasbihPhrase,
    setTasbihTarget,
    getCategoryProgress,
    hasActivityOnDate,
    streakDays,
  };
}
