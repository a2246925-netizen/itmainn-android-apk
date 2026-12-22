import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getTodayKey } from '../utils/arabic';
import { playReminderTone, ReminderToneId } from '../utils/reminderAudio';
import {
  checkNativeNotificationPermission,
  ensureNativeChannels,
  isNativeApp,
  requestNativeNotificationPermission,
  sendNativeTestNotification,
  subscribeNativeNotificationTap,
  syncNativeDailyReminders,
} from '../utils/nativeNotifications';

export type NotificationPermissionState = NotificationPermission | 'unsupported';
export type ReminderPeriod = 'morning' | 'evening';

export interface ReminderSettings {
  morningEnabled: boolean;
  morningTime: string; // HH:MM
  eveningEnabled: boolean;
  eveningTime: string; // HH:MM
  tone: ReminderToneId;
  lastTriggeredMorning: string; // YYYY-MM-DD
  lastTriggeredEvening: string; // YYYY-MM-DD
}

export interface ActiveReminderAlert {
  id: number;
  period: ReminderPeriod;
  title: string;
  body: string;
  isTest?: boolean;
}

const REMINDERS_STORAGE_KEY = 'sakina_reminders_v1';

const DEFAULT_REMINDERS: ReminderSettings = {
  morningEnabled: false,
  morningTime: '05:30',
  eveningEnabled: false,
  eveningTime: '16:30',
  tone: 'soft_chime',
  lastTriggeredMorning: '',
  lastTriggeredEvening: '',
};

function loadReminders(): ReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_REMINDERS;
  try {
    const raw = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDERS;
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    return { ...DEFAULT_REMINDERS, ...parsed };
  } catch {
    return DEFAULT_REMINDERS;
  }
}

function getPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function parseTimeToMinutes(timeStr: string): number {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function formatTimeArabic(timeStr: string): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h < 12 ? 'ص' : 'م';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function useReminders(
  soundEnabled: boolean,
  onNavigateToPeriod: (period: ReminderPeriod) => void
) {
  const [reminders, setReminders] = useState<ReminderSettings>(loadReminders);
  const [permission, setPermission] = useState<NotificationPermissionState>(getPermissionState);
  const [activeAlert, setActiveAlert] = useState<ActiveReminderAlert | null>(null);
  const swRegRef = useRef<ServiceWorkerRegistration | null>(null);

  // Persist reminder settings
  useEffect(() => {
    try {
      window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
    } catch {
      // Ignore storage quota issues
    }
  }, [reminders]);

  // Attach to native Android notification system or unified PWA service worker
  useEffect(() => {
    if (isNativeApp()) {
      let active = true;
      let removeTap = () => {};

      void ensureNativeChannels();
      void checkNativeNotificationPermission().then((state) => {
        if (active) setPermission(state);
      });
      void subscribeNativeNotificationTap(onNavigateToPeriod).then((unsub) => {
        if (active) {
          removeTap = unsub;
        } else {
          unsub();
        }
      });

      return () => {
        active = false;
        removeTap();
      };
    }

    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

    let cancelled = false;
    navigator.serviceWorker.ready
      .then((reg) => {
        if (!cancelled) {
          swRegRef.current = reg;
        }
      })
      .catch(() => {
        // Fallback handles notifications cleanly inside the app
      });

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OPEN_ADHKAR_PERIOD') {
        const period: ReminderPeriod =
          event.data.period === 'evening' ? 'evening' : 'morning';
        onNavigateToPeriod(period);
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      cancelled = true;
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [onNavigateToPeriod]);

  // Sync repeating OS-level alarms on native Android APK so notifications ring even when app is closed
  useEffect(() => {
    if (!isNativeApp()) return;
    void syncNativeDailyReminders(reminders);
  }, [
    permission,
    reminders.eveningEnabled,
    reminders.eveningTime,
    reminders.morningEnabled,
    reminders.morningTime,
    reminders.tone,
  ]);

  const requestPermission = useCallback(async (): Promise<NotificationPermissionState> => {
    if (isNativeApp()) {
      const nativeResult = await requestNativeNotificationPermission();
      setPermission(nativeResult);
      return nativeResult;
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const current = getPermissionState();
      setPermission(current);
      return current;
    }
  }, []);

  const dispatchNotification = useCallback(
    async (period: ReminderPeriod, isTest = false) => {
      const title =
        period === 'morning' ? 'حان وقت أذكار الصباح' : 'حان وقت أذكار المساء';
      const body =
        period === 'morning'
          ? 'ابدأ يومك بحصن المسلم وطمأنينة الذكر — أذكار الصباح بانتظارك في تطبيق اطمئنّ.'
          : 'اختم نهارك بذكر الله والسكينة — أذكار المساء بانتظارك في تطبيق اطمئنّ.';

      if (reminders.tone !== 'silent') {
        playReminderTone(reminders.tone);
      }

      // Always show clean in-app reminder banner so reminders work reliably in every environment
      setActiveAlert({
        id: Date.now(),
        period,
        title: isTest ? `${title} (تنبيه تجريبي)` : title,
        body,
        isTest,
      });

      // Fire native browser/OS push notification if granted (silent so our chosen gentle tone replaces default beep)
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          if (swRegRef.current && typeof swRegRef.current.showNotification === 'function') {
            await swRegRef.current.showNotification(title, {
              body,
              lang: 'ar',
              dir: 'rtl',
              silent: true,
              tag: `sakina-${period}${isTest ? '-test' : ''}`,
              data: { period },
            });
            return;
          }
          const notif = new Notification(title, {
            body,
            lang: 'ar',
            dir: 'rtl',
            silent: true,
            tag: `sakina-${period}${isTest ? '-test' : ''}`,
          });
          notif.onclick = () => {
            window.focus();
            onNavigateToPeriod(period);
            notif.close();
          };
        } catch {
          // Fallback already shown via in-app reminder banner
        }
      }
    },
    [onNavigateToPeriod, reminders.tone]
  );

  // Periodic schedule checker (web/PWA only; native APK uses OS AlarmManager)
  useEffect(() => {
    if (isNativeApp()) return;
    const checkSchedule = () => {
      const now = new Date();
      const today = getTodayKey(now);
      const nowMinutes = now.getHours() * 60 + now.getMinutes();

      if (reminders.morningEnabled && reminders.lastTriggeredMorning !== today) {
        const targetMinutes = parseTimeToMinutes(reminders.morningTime);
        // Trigger within a 15-minute window after the scheduled time
        if (nowMinutes >= targetMinutes && nowMinutes <= targetMinutes + 15) {
          setReminders((prev) => ({ ...prev, lastTriggeredMorning: today }));
          void dispatchNotification('morning', false);
        }
      }

      if (reminders.eveningEnabled && reminders.lastTriggeredEvening !== today) {
        const targetMinutes = parseTimeToMinutes(reminders.eveningTime);
        if (nowMinutes >= targetMinutes && nowMinutes <= targetMinutes + 15) {
          setReminders((prev) => ({ ...prev, lastTriggeredEvening: today }));
          void dispatchNotification('evening', false);
        }
      }
    };

    checkSchedule();
    const intervalId = window.setInterval(checkSchedule, 15000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkSchedule();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [
    dispatchNotification,
    reminders.eveningEnabled,
    reminders.eveningTime,
    reminders.lastTriggeredEvening,
    reminders.lastTriggeredMorning,
    reminders.morningEnabled,
    reminders.morningTime,
  ]);

  const updateReminders = useCallback((patch: Partial<ReminderSettings>) => {
    setReminders((prev) => ({ ...prev, ...patch }));
  }, []);

  const togglePeriodReminder = useCallback(
    async (period: ReminderPeriod) => {
      const currentlyEnabled =
        period === 'morning' ? reminders.morningEnabled : reminders.eveningEnabled;
      const nextEnabled = !currentlyEnabled;

      if (nextEnabled && permission === 'default') {
        await requestPermission();
      }

      setReminders((prev) =>
        period === 'morning'
          ? { ...prev, morningEnabled: nextEnabled }
          : { ...prev, eveningEnabled: nextEnabled }
      );
    },
    [permission, reminders.eveningEnabled, reminders.morningEnabled, requestPermission]
  );

  const sendTestNotification = useCallback(
    async (period: ReminderPeriod) => {
      if (permission === 'default') {
        await requestPermission();
      }
      if (isNativeApp()) {
        const sent = await sendNativeTestNotification(period, reminders.tone);
        if (sent) {
          const title =
            period === 'morning' ? 'حان وقت أذكار الصباح (تنبيه تجريبي)' : 'حان وقت أذكار المساء (تنبيه تجريبي)';
          setActiveAlert({
            id: Date.now(),
            period,
            title,
            body: 'تم إرسال إشعار حقيقي من نظام الهاتف بصوتك المختار.',
            isTest: true,
          });
          return;
        }
      }
      await dispatchNotification(period, true);
    },
    [dispatchNotification, permission, reminders.tone, requestPermission]
  );

  const dismissAlert = useCallback(() => setActiveAlert(null), []);

  const anyEnabled = reminders.morningEnabled || reminders.eveningEnabled;

  const nextReminderLabel = useMemo(() => {
    if (!anyEnabled) return 'التنبيهات متوقفة';
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const candidates: { period: ReminderPeriod; mins: number; time: string; tomorrow: boolean }[] = [];
    if (reminders.morningEnabled) {
      const m = parseTimeToMinutes(reminders.morningTime);
      candidates.push({
        period: 'morning',
        mins: m > nowMins ? m : m + 1440,
        time: reminders.morningTime,
        tomorrow: m <= nowMins,
      });
    }
    if (reminders.eveningEnabled) {
      const e = parseTimeToMinutes(reminders.eveningTime);
      candidates.push({
        period: 'evening',
        mins: e > nowMins ? e : e + 1440,
        time: reminders.eveningTime,
        tomorrow: e <= nowMins,
      });
    }

    candidates.sort((a, b) => a.mins - b.mins);
    const next = candidates[0];
    if (!next) return 'التنبيهات متوقفة';
    const periodName = next.period === 'morning' ? 'الصباح' : 'المساء';
    return `${periodName} ${formatTimeArabic(next.time)}`;
  }, [anyEnabled, reminders.eveningEnabled, reminders.eveningTime, reminders.morningEnabled, reminders.morningTime]);

  return {
    reminders,
    permission,
    activeAlert,
    anyEnabled,
    nextReminderLabel,
    requestPermission,
    updateReminders,
    togglePeriodReminder,
    sendTestNotification,
    dismissAlert,
  };
}
