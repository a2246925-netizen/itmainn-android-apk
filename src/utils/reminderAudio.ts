export type ReminderToneId =
  | 'subhanallah'
  | 'alhamdulillah'
  | 'salawat'
  | 'soft_chime'
  | 'fajr_bell'
  | 'sakina_chord'
  | 'water_drop'
  | 'warm_lantern'
  | 'silent';

export interface ReminderToneOption {
  id: ReminderToneId;
  label: string;
  description: string;
  audioSrc?: string;
}

export const REMINDER_TONES: ReminderToneOption[] = [
  {
    id: 'subhanallah',
    label: 'سبحان الله',
    description: 'ذكر هادئ بصوت رجل واضح',
    audioSrc: '/audio/subhanallah.mp3',
  },
  {
    id: 'alhamdulillah',
    label: 'الحمد لله',
    description: 'ذكر هادئ بصوت رجل واضح',
    audioSrc: '/audio/alhamdulillah.mp3',
  },
  {
    id: 'salawat',
    label: 'صلّ على محمد',
    description: 'صلاة على النبي ﷺ بصوت رجل هادئ',
    audioSrc: '/audio/salawat.mp3',
  },
  {
    id: 'soft_chime',
    label: 'تنبيه خفيف',
    description: 'نغمة ناعمة قصيرة وهادئة',
  },
  {
    id: 'fajr_bell',
    label: 'رنين الفجر',
    description: 'رنة صافية رقيقة للصباح',
  },
  {
    id: 'sakina_chord',
    label: 'وتر السكينة',
    description: 'تآلف دافئ مريح للقلب',
  },
  {
    id: 'water_drop',
    label: 'قطرة ندى',
    description: 'صوت قطرة ماء هادئة',
  },
  {
    id: 'warm_lantern',
    label: 'نسيم المساء',
    description: 'نغمة دافئة متدرجة ومطمئنة',
  },
  {
    id: 'silent',
    label: 'صامت',
    description: 'تنبيه مرئي فقط بدون صوت',
  },
];

let reminderAudioCtx: AudioContext | null = null;
let currentVoiceAudio: HTMLAudioElement | null = null;
const audioCache: Partial<Record<ReminderToneId, HTMLAudioElement>> = {};

function getReminderAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!reminderAudioCtx) {
    reminderAudioCtx = new Ctx();
  }
  if (reminderAudioCtx.state === 'suspended') {
    reminderAudioCtx.resume().catch(() => {});
  }
  return reminderAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  destination: AudioNode,
  opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    startOffset: number;
    duration: number;
    peakGain: number;
    attack?: number;
  }
): void {
  const start = ctx.currentTime + opts.startOffset;
  const attack = opts.attack ?? 0.02;
  const end = start + opts.duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.freqStart, start);
  if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(opts.freqEnd, end);
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(opts.peakGain, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  osc.connect(gain);
  gain.connect(destination);

  osc.start(start);
  osc.stop(end + 0.02);
}

function playRecordedDhikr(toneId: ReminderToneId, src: string): void {
  try {
    if (currentVoiceAudio) {
      currentVoiceAudio.pause();
      currentVoiceAudio.currentTime = 0;
    }
    let audio = audioCache[toneId];
    if (!audio) {
      audio = new Audio(src);
      audio.preload = 'auto';
      audioCache[toneId] = audio;
    }
    currentVoiceAudio = audio;
    audio.currentTime = 0;
    void audio.play().catch(() => {});
  } catch {
    // Ignore autoplay restrictions gracefully
  }
}

export function playReminderTone(toneId: ReminderToneId): void {
  if (toneId === 'silent') return;

  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([20, 50, 20]);
    }

    const toneMeta = REMINDER_TONES.find((t) => t.id === toneId);
    if (toneMeta?.audioSrc) {
      playRecordedDhikr(toneId, toneMeta.audioSrc);
      return;
    }

    const ctx = getReminderAudioContext();
    if (!ctx) return;

    // Gentle low-pass filter to keep all tones warm and non-harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, ctx.currentTime);
    filter.connect(ctx.destination);

    switch (toneId) {
      case 'soft_chime': {
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 659.25,
          startOffset: 0,
          duration: 0.45,
          peakGain: 0.09,
          attack: 0.018,
        });
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 880,
          startOffset: 0.16,
          duration: 0.65,
          peakGain: 0.08,
          attack: 0.02,
        });
        break;
      }

      case 'fajr_bell': {
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 523.25,
          startOffset: 0,
          duration: 1.0,
          peakGain: 0.09,
          attack: 0.012,
        });
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 1046.5,
          startOffset: 0,
          duration: 0.55,
          peakGain: 0.03,
          attack: 0.01,
        });
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 783.99,
          startOffset: 0.24,
          duration: 0.95,
          peakGain: 0.08,
          attack: 0.015,
        });
        break;
      }

      case 'sakina_chord': {
        const notes = [293.66, 369.99, 440.0, 587.33];
        notes.forEach((freq, idx) => {
          scheduleTone(ctx, filter, {
            type: idx % 2 === 0 ? 'sine' : 'triangle',
            freqStart: freq,
            startOffset: idx * 0.14,
            duration: 0.85,
            peakGain: idx === 3 ? 0.075 : 0.06,
            attack: 0.025,
          });
        });
        break;
      }

      case 'water_drop': {
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 420,
          freqEnd: 880,
          startOffset: 0,
          duration: 0.18,
          peakGain: 0.1,
          attack: 0.01,
        });
        scheduleTone(ctx, filter, {
          type: 'sine',
          freqStart: 540,
          freqEnd: 980,
          startOffset: 0.24,
          duration: 0.22,
          peakGain: 0.075,
          attack: 0.01,
        });
        break;
      }

      case 'warm_lantern': {
        const seq = [
          { f: 440, t: 0, d: 0.35 },
          { f: 369.99, t: 0.22, d: 0.38 },
          { f: 329.63, t: 0.44, d: 0.42 },
          { f: 440, t: 0.68, d: 0.8 },
        ];
        seq.forEach((n) => {
          scheduleTone(ctx, filter, {
            type: 'sine',
            freqStart: n.f,
            startOffset: n.t,
            duration: n.d,
            peakGain: 0.08,
            attack: 0.03,
          });
        });
        break;
      }
    }
  } catch {
    // Ignore autoplay or Web Audio restrictions gracefully
  }
}
