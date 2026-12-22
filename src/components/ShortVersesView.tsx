import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Sparkles } from 'lucide-react';
import {
  PATIENCE_TRUST_HADITHS,
  SHORT_VERSES,
  ShortVerseTopic,
  VERSE_TOPICS,
} from '../data/adhkar';
import { FontScale } from '../hooks/useAdhkarState';
import { normalizeArabic } from '../utils/arabic';

interface ShortVersesViewProps {
  fontScale: FontScale;
  searchQuery: string;
}

const VERSE_FONT_SIZE: Record<FontScale, string> = {
  sm: 'text-[17px] leading-[1.9]',
  md: 'text-[19px] leading-[1.95]',
  lg: 'text-[22px] leading-[2]',
  xl: 'text-[25px] leading-[2.05]',
};

/** Computes a day seed that rolls over automatically every morning at 5:00 AM local time. */
function getMorningDaySeed(date: Date): number {
  const adjusted = new Date(date.getTime());
  if (adjusted.getHours() < 5) {
    adjusted.setDate(adjusted.getDate() - 1);
  }
  const start = new Date(adjusted.getFullYear(), 0, 0);
  return Math.floor((adjusted.getTime() - start.getTime()) / 86400000);
}

export function ShortVersesView({ fontScale, searchQuery }: ShortVersesViewProps) {
  const [activeTopic, setActiveTopic] = useState<ShortVerseTopic | 'all'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [daySeed, setDaySeed] = useState(() => getMorningDaySeed(new Date()));

  // Automatically switch to the next morning's verse & hadith if the app stays open past 5:00 AM
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getMorningDaySeed(new Date());
      setDaySeed((prev) => (prev === next ? prev : next));
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  const dailyVerse = SHORT_VERSES[daySeed % SHORT_VERSES.length];
  const dailyHadith = PATIENCE_TRUST_HADITHS[daySeed % PATIENCE_TRUST_HADITHS.length];

  const filteredVerses = useMemo(() => {
    const q = normalizeArabic(searchQuery);
    const matching = SHORT_VERSES.filter((v) => {
      if (activeTopic !== 'all' && v.topic !== activeTopic) return false;
      if (!q) return true;
      return normalizeArabic(`${v.text} ${v.surah} ${v.reflection}`).includes(q);
    });
    if (q || activeTopic !== 'all' || matching.length === 0) return matching;
    const startIdx = daySeed % matching.length;
    return [...matching.slice(startIdx), ...matching.slice(0, startIdx)];
  }, [activeTopic, daySeed, searchQuery]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Topic filter segmented bar — placed directly under the hero image */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#586C61] dark:text-[#92A79C]">
          <span className="font-semibold text-[#14201A] dark:text-[#EDF2EE]">
            آيات قرآنية قصيرة
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{filteredVerses.length} آية ومقطع</span>
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28]">
          <button
            type="button"
            onClick={() => setActiveTopic('all')}
            className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTopic === 'all'
                ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] font-semibold'
                : 'text-[#5A6E63] dark:text-[#8EA398] hover:text-[#14201A] dark:hover:text-white'
            }`}
          >
            الكل
          </button>
          {(Object.entries(VERSE_TOPICS) as [ShortVerseTopic, string][]).map(
            ([topicKey, topicLabel]) => (
              <button
                key={topicKey}
                type="button"
                onClick={() => setActiveTopic(topicKey)}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeTopic === topicKey
                    ? 'bg-[#0F5132] dark:bg-[#10B981] text-white dark:text-[#062116] font-semibold'
                    : 'text-[#5A6E63] dark:text-[#8EA398] hover:text-[#14201A] dark:hover:text-white'
                }`}
              >
                {topicLabel}
              </button>
            )
          )}
        </div>
      </div>

      {/* Automatic Every-Morning Verse & Patience/Trust Hadith Spotlights (no manual refresh button) */}
      {!searchQuery.trim() && (
        <div className="space-y-3">
          {/* Daily Verse */}
          <section
            aria-label="آية الصباح"
            className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#F6FAF7] to-[#EDF4F0] dark:from-[#0F201A] dark:via-[#0C1914] dark:to-[#091310] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/24 dark:ring-[#D9B664]/18 px-4 sm:px-5 py-4 space-y-2.5"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-[#B89242]/55 to-transparent"
            />
            <div className="flex items-center justify-between gap-3 border-b border-[#DCE7E0] dark:border-[#1E342B] pb-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#556E61] dark:text-[#96AEA2]">
                <Sparkles className="w-3.5 h-3.5 text-[#B89242] dark:text-[#E2BD6B] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-[#0D3B2A] dark:text-[#EDF5F0]">
                  آية الصباح
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#7A6331] dark:text-[#E2BD6B]">
                  {dailyVerse.surah}
                </span>
                <span aria-hidden="true">·</span>
                <span>تتجدّد كل صباح</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `daily-${dailyVerse.id}`,
                    `﴿${dailyVerse.text}﴾ — ${dailyVerse.surah}`
                  )
                }
                aria-label={`نسخ آية من ${dailyVerse.surah}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#5E7469] dark:text-[#8FA89C] hover:bg-white/80 dark:hover:bg-[#172B23] transition-colors cursor-pointer shrink-0"
              >
                {copiedId === `daily-${dailyVerse.id}` ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <p
              className={`font-dhikr text-center ${VERSE_FONT_SIZE[fontScale]} text-[#0D3B2A] dark:text-[#F2F7F4]`}
            >
              ﴿{dailyVerse.text}﴾
            </p>

            <div className="pt-2 border-t border-dashed border-[#D6E4DC] dark:border-[#1E332A] text-center">
              <p className="font-dhikr text-[14px] sm:text-[15px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9]">
                <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
                  تأمّل:
                </span>
                {dailyVerse.reflection}
              </p>
            </div>
          </section>

          {/* Daily Hadith about Patience & Trust */}
          <section
            aria-label="حديث الصبر والتوكل"
            className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#DCE5DF] dark:border-[#1F3129] px-4 sm:px-5 py-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#556E61] dark:text-[#96AEA2]">
                <BookOpen className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#6EE7B7] shrink-0" />
                <span className="text-xs sm:text-sm font-bold text-[#14201A] dark:text-[#EDF2EE]">
                  {dailyHadith.title}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#7A6331] dark:text-[#E2BD6B]">
                  {dailyHadith.topic === 'patience' ? 'الصبر' : 'التوكل'}
                </span>
                <span aria-hidden="true">·</span>
                <span>يتجدّد كل صباح</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `daily-h-${dailyHadith.id}`,
                    `${dailyHadith.narrator} ${dailyHadith.text} (${dailyHadith.source})`
                  )
                }
                aria-label={`نسخ حديث ${dailyHadith.title}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
              >
                {copiedId === `daily-h-${dailyHadith.id}` ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>

            <p className="text-xs text-[#5A6E63] dark:text-[#92A79C] text-center">
              {dailyHadith.narrator}
            </p>

            <p
              className={`font-dhikr text-center ${VERSE_FONT_SIZE[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
            >
              {dailyHadith.text}
            </p>

            <p className="text-[11px] font-medium text-[#7A6331] dark:text-[#D9B86C] text-center">
              {dailyHadith.source}
            </p>
          </section>
        </div>
      )}

      {/* Verses Manuscript List */}
      {filteredVerses.length > 0 ? (
        <div className="space-y-3">
          {filteredVerses.map((verse, idx) => (
            <article
              key={verse.id}
              className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-4 sm:px-5 py-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5E7267] dark:text-[#8EA398]">
                  <span className="font-semibold tabular-nums text-[#7C8F84] dark:text-[#7E9689]">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                    {verse.surah}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{VERSE_TOPICS[verse.topic]}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    void handleCopy(verse.id, `﴿${verse.text}﴾ — ${verse.surah}`)
                  }
                  aria-label={`نسخ آية من ${verse.surah}`}
                  className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
                >
                  {copiedId === verse.id ? (
                    <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <p
                className={`font-dhikr text-center sm:text-right ${VERSE_FONT_SIZE[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
              >
                ﴿{verse.text}﴾
              </p>

              <div className="pt-2 border-t border-dashed border-[#DFEAE3] dark:border-[#1E332A]">
                <p className="font-dhikr text-[14px] sm:text-[15px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9]">
                  <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
                    تأمّل:
                  </span>
                  {verse.reflection}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-6 py-10 text-center text-sm text-[#5E7267] dark:text-[#8EA398]">
          لا توجد آيات مطابقة لبحثك الحالي.
        </div>
      )}
    </div>
  );
}
