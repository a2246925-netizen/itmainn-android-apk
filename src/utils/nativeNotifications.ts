import { Capacitor } from '@capacitor/core';
import { LocalNotifications, type Channel } from '@capacitor/local-notifications';
import type { ReminderPeriod, ReminderSettings } from '../hooks/useReminders';
import type { ReminderToneId } from './reminderAudio';

const MORNING_NOTIFICATION_ID = 1001;
const EVENING_NOTIFICATION_ID = 1002;
const TEST_NOTIFICATION_ID = 1099;

const CHANNEL_IDS: Record<'subhanallah' | 'alhamdulillah' | 'salawat' | 'default' | 'silent', string> = {
  subhanallah: 'itmainn_subhanallah',
  alhamdulillah: 'itmainn_alhamdulillah',
  salawat: 'itmainn_salawat',
  default: 'itmainn_default',
  silent: 'itmainn_silent',
};

let channelsReady = false;

export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getChannelIdForTone(tone: ReminderToneId): string {
  if (tone === 'subhanallah') return CHANNEL_IDS.subhanallah;
  if (tone === 'alhamdulillah') return CHANNEL_IDS.alhamdulillah;
  if (tone === 'salawat') return CHANNEL_IDS.salawat;
  if (tone === 'silent') return CHANNEL_IDS.silent;
  return CHANNEL_IDS.default;
}

export async function ensureNativeChannels(): Promise<void> {
  if (!isNativeApp() || channelsReady) return;
  if (Capacitor.getPlatform() !== 'android') {
    channelsReady = true;
    return;
  }

  const channels: Channel[] = [
    {
      id: CHANNEL_IDS.subhanallah,
      name: 'أذكار — سبحان الله',
      description: 'تنبيه يومي بصوت رجل: سبحان الله وبحمده',
      sound: 'subhanallah.mp3',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#0F5132',
    },
    {
      id: CHANNEL_IDS.alhamdulillah,
      name: 'أذكار — الحمد لله',
      description: 'تنبيه يومي بصوت رجل: الحمد لله رب العالمين',
      sound: 'alhamdulillah.mp3',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#0F5132',
    },
    {
      id: CHANNEL_IDS.salawat,
      name: 'أذكار — صلّ على محمد',
      description: 'تنبيه يومي بصوت رجل: اللهم صلّ وسلّم على نبينا محمد',
      sound: 'salawat.mp3',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#0F5132',
    },
    {
      id: CHANNEL_IDS.default,
      name: 'أذكار الصباح والمساء',
      description: 'تنبيه يومي بنغمة الهاتف الافتراضية',
      importance: 4,
      visibility: 1,
      vibration: true,
      lights: true,
      lightColor: '#0F5132',
    },
    {
      id: CHANNEL_IDS.silent,
      name: 'أذكار (صامت)',
      description: 'تنبيه مرئي بدون صوت',
      importance: 2,
      visibility: 1,
      vibration: false,
    },
  ];

  for (const channel of channels) {
    try {
      await LocalNotifications.createChannel(channel);
    } catch {
      // Ignore individual channel errors so remaining channels still register
    }
  }
  channelsReady = true;
}

export async function checkNativeNotificationPermission(): Promise<'granted' | 'denied' | 'default'> {
  if (!isNativeApp()) return 'default';
  try {
    const status = await LocalNotifications.checkPermissions();
    if (status.display === 'granted') return 'granted';
    if (status.display === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'default';
  }
}

export async function requestNativeNotificationPermission(): Promise<'granted' | 'denied' | 'default'> {
  if (!isNativeApp()) return 'default';
  try {
    const status = await LocalNotifications.requestPermissions();
    if (status.display === 'granted') return 'granted';
    if (status.display === 'denied') return 'denied';
    return 'default';
  } catch {
    return 'default';
  }
}

function parseHourMinute(timeStr: string): { hour: number; minute: number } {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number.parseInt(hStr ?? '0', 10);
  const m = Number.parseInt(mStr ?? '0', 10);
  return {
    hour: Number.isNaN(h) ? 0 : Math.min(23, Math.max(0, h)),
    minute: Number.isNaN(m) ? 0 : Math.min(59, Math.max(0, m)),
  };
}

export async function syncNativeDailyReminders(settings: ReminderSettings): Promise<void> {
  if (!isNativeApp()) return;
  try {
    await ensureNativeChannels();

    await LocalNotifications.cancel({
      notifications: [
        { id: MORNING_NOTIFICATION_ID },
        { id: EVENING_NOTIFICATION_ID },
      ],
    });

    if (!settings.morningEnabled && !settings.eveningEnabled) {
      return;
    }

    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return;

    const channelId = getChannelIdForTone(settings.tone);
    const soundFile =
      settings.tone === 'subhanallah' ||
      settings.tone === 'alhamdulillah' ||
      settings.tone === 'salawat'
        ? `${settings.tone}.mp3`
        : undefined;

    const notifications = [];

    if (settings.morningEnabled) {
      const { hour, minute } = parseHourMinute(settings.morningTime);
      notifications.push({
        id: MORNING_NOTIFICATION_ID,
        title: 'حان وقت أذكار الصباح',
        body: 'ابدأ يومك بحصن المسلم وطمأنينة الذكر — أذكار الصباح بانتظارك في تطبيق اطمئنّ.',
        channelId,
        sound: soundFile,
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: { period: 'morning' as ReminderPeriod },
      });
    }

    if (settings.eveningEnabled) {
      const { hour, minute } = parseHourMinute(settings.eveningTime);
      notifications.push({
        id: EVENING_NOTIFICATION_ID,
        title: 'حان وقت أذكار المساء',
        body: 'اختم نهارك بذكر الله والسكينة — أذكار المساء بانتظارك في تطبيق اطمئنّ.',
        channelId,
        sound: soundFile,
        schedule: {
          on: { hour, minute },
          repeats: true,
          allowWhileIdle: true,
        },
        extra: { period: 'evening' as ReminderPeriod },
      });
    }

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
  } catch {
    // Keep UI responsive even if exact alarm permission is pending
  }
}

export async function sendNativeTestNotification(
  period: ReminderPeriod,
  tone: ReminderToneId
): Promise<boolean> {
  if (!isNativeApp()) return false;
  try {
    await ensureNativeChannels();
    const channelId = getChannelIdForTone(tone);
    const soundFile =
      tone === 'subhanallah' || tone === 'alhamdulillah' || tone === 'salawat'
        ? `${tone}.mp3`
        : undefined;
    const title =
      period === 'morning' ? 'حان وقت أذكار الصباح (تجربة)' : 'حان وقت أذكار المساء (تجربة)';
    const body =
      period === 'morning'
        ? 'سيصلك هذا التنبيه يومياً بهذا الصوت حتى والتطبيق مغلق.'
        : 'سيصلك هذا التنبيه يومياً بهذا الصوت حتى والتطبيق مغلق.';

    await LocalNotifications.schedule({
      notifications: [
        {
          id: TEST_NOTIFICATION_ID,
          title,
          body,
          channelId,
          sound: soundFile,
          schedule: {
            at: new Date(Date.now() + 1000),
            allowWhileIdle: true,
          },
          extra: { period },
        },
      ],
    });
    return true;
  } catch {
    return false;
  }
}

export async function subscribeNativeNotificationTap(
  onOpenPeriod: (period: ReminderPeriod) => void
): Promise<() => void> {
  if (!isNativeApp()) return () => {};
  try {
    const handle = await LocalNotifications.addListener(
      'localNotificationActionPerformed',
      (event) => {
        const rawPeriod = event.notification?.extra?.period;
        const period: ReminderPeriod = rawPeriod === 'evening' ? 'evening' : 'morning';
        onOpenPeriod(period);
      }
    );
    return () => {
      void handle.remove();
    };
  } catch {
    return () => {};
  }
}
