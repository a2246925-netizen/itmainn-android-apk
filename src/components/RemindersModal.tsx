import { useEffect, useState } from 'react';
import { BellRing, CalendarPlus, Check, Moon, Sun, Volume2, X } from 'lucide-react';
import {
  formatTimeArabic,
  NotificationPermissionState,
  ReminderPeriod,
  ReminderSettings,
} from '../hooks/useReminders';
import {
  playReminderTone,
  REMINDER_TONES,
  ReminderToneId,
} from '../utils/reminderAudio';
import { downloadAdhkarCalendarFile } from '../utils/calendarReminder';

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  reminders: ReminderSettings;
  permission: NotificationPermissionState;
  onRequestPermission: () => Promise<NotificationPermissionState>;
  onTogglePeriod: (period: ReminderPeriod) => Promise<void>;
  onToggleBoth: (enable: boolean) => Promise<void>;
  onUpdateTime: (period: ReminderPeriod, time: string) => void;
  onSelectTone: (tone: ReminderToneId) => void;
  onSendTest: (period: ReminderPeriod) => Promise<void>;
}

export function RemindersModal({
  isOpen,
  onClose,
  reminders,
  permission,
  onRequestPermission,
  onTogglePeriod,
  onToggleBoth,
  onUpdateTime,
  onSelectTone,
}: RemindersModalProps) {
  const bothEnabled = reminders.morningEnabled && reminders.eveningEnabled;
  const [calendarSaved, setCalendarSaved] = useState(false);

  const handleExportCalendar = () => {
    const ok = downloadAdhkarCalendarFile({
      morningTime: reminders.morningTime,
      eveningTime: reminders.eveningTime,
      includeMorning: true,
      includeEvening: true,
    });
    if (ok) {
      setCalendarSaved(true);
      window.setTimeout(() => setCalendarSaved(false), 3500);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminders-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#121D19] border border-[#DCE4DF] dark:border-[#1F3129] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#CFD8D2] dark:bg-[#273A32]" />
        </div>

        {/* Header */}
        <div className="px-5 py-4 border-b border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
          <h2
            id="reminders-modal-title"
            className="text-base font-bold text-[#14201A] dark:text-[#EDF2EE]"
          >
            التنبيهات اليومية
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التنبيهات"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#5E7267] dark:text-[#8EA398] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Compact Body */}
        <div className="p-5 space-y-4">
          {permission === 'default' && (
            <button
              type="button"
              onClick={() => void onRequestPermission()}
              className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F2F7F4] dark:bg-[#0F201A] border border-[#C6D7CD] dark:border-[#213B31] text-xs font-semibold text-[#0F5132] dark:text-[#6EE7B7] cursor-pointer"
            >
              السماح بإشعارات الجهاز
            </button>
          )}

          {/* Morning & Evening Time Rows */}
          <div className="rounded-2xl border border-[#E1E7E3] dark:border-[#1F2F28] divide-y divide-[#EDF1EE] dark:divide-[#1A2923] bg-[#FAFCFB] dark:bg-[#0E1814]">
            <div className="px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Sun className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7] shrink-0" />
                <span className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                  الصباح
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <input
                  type="time"
                  aria-label="وقت تذكير أذكار الصباح"
                  value={reminders.morningTime}
                  onChange={(e) => onUpdateTime('morning', e.target.value)}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white dark:bg-[#121D19] border border-[#DCE3DE] dark:border-[#24372F] text-sm font-semibold tabular-nums text-[#14201A] dark:text-[#EDF2EE] focus:outline-2 focus:outline-[#0F5132]"
                />
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminders.morningEnabled}
                  aria-label="تفعيل تذكير أذكار الصباح"
                  onClick={() => void onTogglePeriod('morning')}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                    reminders.morningEnabled
                      ? 'bg-[#0F5132] dark:bg-[#10B981]'
                      : 'bg-[#CFD8D2] dark:bg-[#273A32]'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                      reminders.morningEnabled ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="px-3.5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Moon className="w-4 h-4 text-[#9A742B] dark:text-[#E2BD6B] shrink-0" />
                <span className="text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                  المساء
                </span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <input
                  type="time"
                  aria-label="وقت تذكير أذكار المساء"
                  value={reminders.eveningTime}
                  onChange={(e) => onUpdateTime('evening', e.target.value)}
                  className="min-h-[36px] px-2.5 py-1 rounded-xl bg-white dark:bg-[#121D19] border border-[#DCE3DE] dark:border-[#24372F] text-sm font-semibold tabular-nums text-[#14201A] dark:text-[#EDF2EE] focus:outline-2 focus:outline-[#0F5132]"
                />
                <button
                  type="button"
                  role="switch"
                  aria-checked={reminders.eveningEnabled}
                  aria-label="تفعيل تذكير أذكار المساء"
                  onClick={() => void onTogglePeriod('evening')}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                    reminders.eveningEnabled
                      ? 'bg-[#0F5132] dark:bg-[#10B981]'
                      : 'bg-[#CFD8D2] dark:bg-[#273A32]'
                  }`}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                      reminders.eveningEnabled ? '-translate-x-6' : '-translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* One-Tap Toggle Both */}
          <button
            type="button"
            onClick={() => void onToggleBoth(!bothEnabled)}
            className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              bothEnabled
                ? 'bg-[#EFF6F2] dark:bg-[#132920] text-[#0F5132] dark:text-[#6EE7B7] border border-[#0F5132]/30 dark:border-[#34D399]/35'
                : 'bg-[#0F5132] hover:bg-[#0B3D26] dark:bg-[#10B981] dark:hover:bg-[#059669] text-white dark:text-[#062116]'
            }`}
          >
            {bothEnabled ? <Check className="w-4 h-4" /> : <BellRing className="w-4 h-4" />}
            <span>{bothEnabled ? 'إيقاف الصباح والمساء' : 'تفعيل الصباح والمساء'}</span>
          </button>

          {/* Compact Tone Select */}
          <div className="flex items-center justify-between gap-2.5">
            <label
              htmlFor="reminder-tone-select"
              className="text-xs font-semibold text-[#4B5E54] dark:text-[#9AB0A4] inline-flex items-center gap-1.5 shrink-0"
            >
              <Volume2 className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
              <span>النغمة</span>
            </label>
            <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
              <select
                id="reminder-tone-select"
                value={reminders.tone}
                onChange={(e) => {
                  const next = e.target.value as ReminderToneId;
                  onSelectTone(next);
                  if (next !== 'silent') playReminderTone(next);
                }}
                className="flex-1 min-w-0 max-w-[200px] min-h-[38px] px-3 py-1 rounded-xl bg-[#F5F8F6] dark:bg-[#0D1713] border border-[#DCE3DE] dark:border-[#24372F] text-xs font-medium text-[#14201A] dark:text-[#EDF2EE] cursor-pointer"
              >
                {REMINDER_TONES.map((tone) => (
                  <option key={tone.id} value={tone.id}>
                    {tone.label}
                  </option>
                ))}
              </select>
              {reminders.tone !== 'silent' && (
                <button
                  type="button"
                  onClick={() => playReminderTone(reminders.tone)}
                  className="min-h-[38px] px-3 py-1 rounded-xl border border-[#DCE3DE] dark:border-[#24372F] text-xs font-medium text-[#0F5132] dark:text-[#6EE7B7] hover:bg-[#EFF6F2] dark:hover:bg-[#172821] cursor-pointer whitespace-nowrap shrink-0"
                >
                  استماع
                </button>
              )}
            </div>
          </div>

          {/* One-Tap Calendar Export for Closed-App Alerts */}
          <div className="pt-3 border-t border-[#EDF1EE] dark:border-[#1A2923] space-y-2">
            <button
              type="button"
              onClick={handleExportCalendar}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#C6D7CD] dark:border-[#213B31] bg-[#F4F9F6] dark:bg-[#0F201A] hover:bg-[#E8F2EC] dark:hover:bg-[#142A22] text-[#0D3B2A] dark:text-[#EDF5F0] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {calendarSaved ? (
                <>
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                  <span>تم التحميل — افتح الملف</span>
                </>
              ) : (
                <>
                  <CalendarPlus className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                  <span>حفظ في التقويم</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-center text-[#5E7267] dark:text-[#8EA398] tabular-nums">
              يعمل يومياً حتى عند إغلاق التطبيق ({formatTimeArabic(reminders.morningTime)} · {formatTimeArabic(reminders.eveningTime)})
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
