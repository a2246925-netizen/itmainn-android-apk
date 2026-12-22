import { useEffect, useState } from 'react';
import { BookOpen, CalendarDays, Check, Copy, MoonStar, Sparkles, Sun } from 'lucide-react';
import { FontScale } from '../hooks/useAdhkarState';
import { getRamadanInfo } from '../utils/arabic';

interface RamadanViewProps {
  baseDate: Date;
  hijriOffset: number;
  fontScale: FontScale;
  onOpenDateSettings: () => void;
}

interface PrepItem {
  id: string;
  label: string;
  note: string;
}

const RAMADAN_PREP_ITEMS: PrepItem[] = [
  {
    id: 'prep-quran',
    label: 'تحديد ورد يومي لقراءة القرآن الكريم',
    note: 'جزء يومياً لختمة كاملة أو أكثر بحسب الاستطاعة',
  },
  {
    id: 'prep-adhkar',
    label: 'المواظبة على أذكار الصباح والمساء',
    note: 'تعويد اللسان والقلب على الذكر قبل دخول الشهر المبارك',
  },
  {
    id: 'prep-fasting',
    label: 'قضاء ما فات من الصيام والتدرب بصيام النوافل',
    note: 'صيام الإثنين والخميس أو الأيام البيض استعداداً للبدن والروح',
  },
  {
    id: 'prep-qiyam',
    label: 'المحافظة على صلاة الوتر وقيام الليل',
    note: 'ولو بركعتين خفيفتين قبل النوم أو قبيل الفجر',
  },
  {
    id: 'prep-heart',
    label: 'تصفية القلب وصلة الأرحام والصدقة',
    note: 'استقبال الشهر بقلب سليم وعمل صالح متواصل',
  },
];

const RAMADAN_DUAS = [
  {
    id: 'r-dua-1',
    title: 'دعاء بلوغ رمضان',
    text: 'اللَّهُمَّ بَلِّغْنَا رَمَضَانَ، وَأَعِنَّا فِيهِ عَلَى الصِّيَامِ وَالْقِيَامِ، وَتِلَاوَةِ الْقُرْآنِ، وَاجْعَلْنَا فِيهِ مِنَ الْمَقْبُولِينَ وَالْعُتَقَاءِ مِنَ النَّارِ.',
    note: 'كان السلف يدعون الله ستة أشهر أن يبلغهم رمضان.',
  },
  {
    id: 'r-dua-2',
    title: 'دعاء رؤية الهلال',
    text: 'اللَّهُ أَكْبَرُ، اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْأَمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، وَالتَّوْفِيقِ لِمَا يُحِبُّ رَبُّنَا وَيَرْضَى، رَبُّنَا وَرَبُّكَ اللَّهُ.',
    note: 'رواه الترمذي والدارمي · يُقال عند رؤية هلال الشهر.',
  },
  {
    id: 'r-dua-4',
    title: 'دعاء التوفيق والقبول في رمضان',
    text: 'اللَّهُمَّ وَفِّقْنَا فِي رَمَضَانَ لِصَالِحِ الْأَعْمَالِ، وَارْزُقْنَا فِيهِ الْإِخْلَاصَ وَالْقَبُولَ، وَاشْرَحْ صُدُورَنَا لِذِكْرِكَ وَطَاعَتِكَ، وَاخْتِمْ لَنَا بِالرِّضْوَانِ وَالْمَغْفِرَةِ.',
    note: 'دعاء جامع للتوفيق والسداد والقبول في أيام الشهر المبارك.',
  },
  {
    id: 'r-dua-5',
    title: 'دعاء الإعانة على الذكر والعبادة',
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ.',
    note: 'رواه أبو داود والنسائي · وصية النبي ﷺ لمعاذ بن جبل رضي الله عنه.',
  },
  {
    id: 'r-dua-6',
    title: 'دعاء عند الإفطار',
    text: 'ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ.',
    note: 'رواه أبو داود · من سنن الإفطار الثابتة عن النبي ﷺ.',
  },
  {
    id: 'r-dua-3',
    title: 'دعاء ليلة القدر والعفو',
    text: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي.',
    note: 'رواه الترمذي وابن ماجه · وصية النبي ﷺ لأم المؤمنين عائشة رضي الله عنها.',
  },
];

interface RamadanHadith {
  id: string;
  title: string;
  narrator: string;
  text: string;
  source: string;
}

interface RamadanVerse {
  id: string;
  surah: string;
  text: string;
  reflection: string;
}

const RAMADAN_HADITHS: RamadanHadith[] = [
  { id: 'r-hadith-1', title: 'فضل صيام رمضان', narrator: 'عن أبي هريرة رضي الله عنه، عن النبي ﷺ قال:', text: '«مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-2', title: 'فضل قيام رمضان', narrator: 'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:', text: '«مَنْ قَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-3', title: 'فتح أبواب الجنة في رمضان', narrator: 'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:', text: '«إِذَا جَاءَ رَمَضَانُ فُتِّحَتْ أَبْوَابُ الْجَنَّةِ، وَغُلِّقَتْ أَبْوَابُ النَّارِ، وَصُفِّدَتِ الشَّيَاطِينُ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-4', title: 'فضل قيام ليلة القدر', narrator: 'عن أبي هريرة رضي الله عنه، عن النبي ﷺ قال:', text: '«مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-5', title: 'فرحتا الصائم', narrator: 'عن أبي هريرة رضي الله عنه، قال رسول الله ﷺ:', text: '«لِلصَّائِمِ فَرْحَتَانِ يَفْرَحُهُمَا: إِذَا أَفْطَرَ فَرِحَ، وَإِذَا لَقِيَ رَبَّهُ فَرِحَ بِصَوْمِهِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-6', title: 'باب الريان للصائمين', narrator: 'عن سهل بن سعد رضي الله عنه، عن النبي ﷺ قال:', text: '«إِنَّ فِي الْجَنَّةِ بَابًا يُقَالُ لَهُ الرَّيَّانُ، يَدْخُلُ مِنْهُ الصَّائِمُونَ يَوْمَ الْقِيَامَةِ، لَا يَدْخُلُ مِنْهُ أَحَدٌ غَيْرُهُمْ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-7', title: 'بركة السحور', narrator: 'عن أنس بن مالك رضي الله عنه، قال النبي ﷺ:', text: '«تَسَحَّرُوا فَإِنَّ فِي السَّحُورِ بَرَكَةً»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-8', title: 'تعجيل الفطر', narrator: 'عن سهل بن سعد رضي الله عنه، أن رسول الله ﷺ قال:', text: '«لَا يَزَالُ النَّاسُ بِخَيْرٍ مَا عَجَّلُوا الْفِطْرَ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-9', title: 'الصيام جُنّة ووقاية', narrator: 'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:', text: '«الصِّيَامُ جُنَّةٌ، فَلَا يَرْفُثْ وَلَا يَجْهَلْ، وَإِنِ امْرُؤٌ قَاتَلَهُ أَوْ شَاتَمَهُ فَلْيَقُلْ: إِنِّي صَائِمٌ مَرَّتَيْنِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-10', title: 'خلوف فم الصائم', narrator: 'عن أبي هريرة رضي الله عنه، قال رسول الله ﷺ:', text: '«لَخُلُوفُ فَمِ الصَّائِمِ أَطْيَبُ عِنْدَ اللَّهِ مِنْ رِيحِ الْمِسْكِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-11', title: 'ترك قول الزور', narrator: 'عن أبي هريرة رضي الله عنه، قال النبي ﷺ:', text: '«مَنْ لَمْ يَدَعْ قَوْلَ الزُّورِ وَالْعَمَلَ بِهِ، فَلَيْسَ لِلَّهِ حَاجَةٌ فِي أَنْ يَدَعَ طَعَامَهُ وَشَرَابَهُ»', source: 'رواه البخاري' },
  { id: 'r-hadith-12', title: 'الصوم لي وأنا أجزي به', narrator: 'عن أبي هريرة رضي الله عنه، قال رسول الله ﷺ:', text: '«قَالَ اللَّهُ: كُلُّ عَمَلِ ابْنِ آدَمَ لَهُ إِلَّا الصِّيَامَ، فَإِنَّهُ لِي وَأَنَا أَجْزِي بِهِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-13', title: 'أجر من فطّر صائماً', narrator: 'عن زيد بن خالد الجهني رضي الله عنه، قال رسول الله ﷺ:', text: '«مَنْ فَطَّرَ صَائِمًا كَانَ لَهُ مِثْلُ أَجْرِهِ، غَيْرَ أَنَّهُ لَا يَنْقُصُ مِنْ أَجْرِ الصَّائِمِ شَيْئًا»', source: 'رواه الترمذي وابن ماجه' },
  { id: 'r-hadith-14', title: 'جود النبي ﷺ في رمضان', narrator: 'عن ابن عباس رضي الله عنهما قال:', text: '«كَانَ النَّبِيُّ ﷺ أَجْوَدَ النَّاسِ، وَأَجْوَدُ مَا يَكُونُ فِي رَمَضَانَ حِينَ يَلْقَاهُ جِبْرِيلُ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-15', title: 'عمرة في رمضان', narrator: 'عن ابن عباس رضي الله عنهما، أن النبي ﷺ قال:', text: '«فَإِنَّ عُمْرَةً فِي رَمَضَانَ تَقْضِي حَجَّةً مَعِي»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-16', title: 'شفاعة الصيام والقرآن', narrator: 'عن عبد الله بن عمرو رضي الله عنهما، أن رسول الله ﷺ قال:', text: '«الصِّيَامُ وَالْقُرْآنُ يَشْفَعَانِ لِلْعَبْدِ يَوْمَ الْقِيَامَةِ»', source: 'رواه أحمد وصححه الألباني' },
  { id: 'r-hadith-17', title: 'دعاء ليلة القدر', narrator: 'عن عائشة رضي الله عنها، أن النبي ﷺ علمها أن تقول:', text: '«اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي»', source: 'رواه الترمذي وابن ماجه' },
  { id: 'r-hadith-18', title: 'تحرّي ليلة القدر', narrator: 'عن عائشة رضي الله عنها، أن رسول الله ﷺ قال:', text: '«تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ»', source: 'رواه البخاري' },
  { id: 'r-hadith-19', title: 'قيام العشر الأواخر', narrator: 'عن عائشة رضي الله عنها قالت:', text: '«كَانَ النَّبِيُّ ﷺ إِذَا دَخَلَ الْعَشْرُ شَدَّ مِئْزَرَهُ، وَأَحْيَا لَيْلَهُ، وَأَيْقَظَ أَهْلَهُ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-20', title: 'خير الناس أنفعهم وتلاوة القرآن', narrator: 'عن عثمان بن عفان رضي الله عنه، عن النبي ﷺ قال:', text: '«خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ»', source: 'رواه البخاري' },
  { id: 'r-hadith-21', title: 'بشرى لأهل القرآن', narrator: 'عن أبي أمامة الباهلي رضي الله عنه، قال رسول الله ﷺ:', text: '«اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ»', source: 'رواه مسلم' },
  { id: 'r-hadith-22', title: 'أفضل الصدقة', narrator: 'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:', text: '«مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلَّا عِزًّا»', source: 'رواه مسلم' },
  { id: 'r-hadith-23', title: 'قيام الليل مع الإمام', narrator: 'عن أبي ذر رضي الله عنه، قال رسول الله ﷺ:', text: '«مَنْ قَامَ مَعَ الْإِمَامِ حَتَّى يَنْصَرِفَ كُتِبَ لَهُ قِيَامُ لَيْلَةٍ»', source: 'رواه أبو داود والترمذي' },
  { id: 'r-hadith-24', title: 'مضاعفة أجر تلاوة الحرف', narrator: 'عن ابن مسعود رضي الله عنه، قال رسول الله ﷺ:', text: '«مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالْحَسَنَةُ بِعَشْرِ أَمْثَالِهَا»', source: 'رواه الترمذي' },
  { id: 'r-hadith-25', title: 'الصلاة في رمضان والصلوات الخمس', narrator: 'عن أبي هريرة رضي الله عنه، أن رسول الله ﷺ قال:', text: '«الصَّلَوَاتُ الْخَمْسُ، وَالْجُمُعَةُ إِلَى الْجُمُعَةِ، وَرَمَضَانُ إِلَى رَمَضَانَ مُكَفِّرَاتٌ مَا بَيْنَهُنَّ إِذَا اجْتُنِبَتِ الْكَبَائِرُ»', source: 'رواه مسلم' },
  { id: 'r-hadith-26', title: 'أحب الأعمال أدومها', narrator: 'عن عائشة رضي الله عنها، أن النبي ﷺ قال:', text: '«أَحَبُّ الْأَعْمَالِ إِلَى اللَّهِ تَعَالَى أَدْوَمُهَا وَإِنْ قَلَّ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-27', title: 'من أدرك رمضان', narrator: 'عن جابر بن عبد الله رضي الله عنهما، أن النبي ﷺ قال:', text: '«إِنَّ لِلَّهِ عِنْدَ كُلِّ فِطْرٍ عُتَقَاءَ، وَذَلِكَ فِي كُلِّ لَيْلَةٍ»', source: 'رواه ابن ماجه وحسنه الألباني' },
  { id: 'r-hadith-28', title: 'زكاة الفطر طُهرة للصائم', narrator: 'عن ابن عباس رضي الله عنهما قال:', text: '«فَرَضَ رَسُولُ اللَّهِ ﷺ زَكَاةَ الْفِطْرِ طُهْرَةً لِلصَّائِمِ مِنَ اللَّغْوِ وَالرَّفَثِ، وَطُعْمَةً لِلْمَسَاكِينِ»', source: 'رواه أبو داود وابن ماجه' },
  { id: 'r-hadith-29', title: 'الماهر بالقرآن', narrator: 'عن عائشة رضي الله عنها، قال رسول الله ﷺ:', text: '«الْمَاهِرُ بِالْقُرْآنِ مَعَ السَّفَرَةِ الْكِرَامِ الْبَرَرَةِ»', source: 'رواه البخاري ومسلم' },
  { id: 'r-hadith-30', title: 'قبول الدعاء عند الفطر', narrator: 'عن عبد الله بن عمرو رضي الله عنهما، قال رسول الله ﷺ:', text: '«إِنَّ لِلصَّائِمِ عِنْدَ فِطْرِهِ لَدَعْوَةً مَا تُرَدُّ»', source: 'رواه ابن ماجه' },
];

const RAMADAN_VERSES: RamadanVerse[] = [
  { id: 'rv-1', surah: 'سورة البقرة: ١٨٣', text: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ', reflection: 'الغاية العظمى من الصيام هي تربية القلب على التقوى ومراقبة الله.' },
  { id: 'rv-2', surah: 'سورة البقرة: ١٨٥', text: 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ وَبَيِّنَاتٍ مِّنَ الْهُدَىٰ وَالْفُرْقَانِ', reflection: 'رمضان شهر القرآن؛ فأكثر من تلاوته وتدبّره آناء الليل وأطراف النهار.' },
  { id: 'rv-3', surah: 'سورة البقرة: ١٨٦', text: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ', reflection: 'جاءت آية القرب والدعاء بين آيات الصيام لبيان عظم إجابة دعاء الصائم.' },
  { id: 'rv-4', surah: 'سورة القدر: ١-٣', text: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ ۝ وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ ۝ لَيْلَةُ الْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ', reflection: 'ليلةٌ واحدة مباركة يعادل العمل الصالح فيها عبادة أكثر من ثلاثٍ وثمانين سنة.' },
  { id: 'rv-5', surah: 'سورة البقرة: ١٨٤', text: 'وَأَن تَصُومُوا خَيْرٌ لَّكُمْ ۖ إِن كُنتُمْ تَعْلَمُونَ', reflection: 'في الصيام خيرٌ للروح والقلب والجسد يعلمه من أقبل عليه محتسباً.' },
  { id: 'rv-6', surah: 'سورة الذاريات: ١٧-١٨', text: 'كَانُوا قَلِيلًا مِّنَ اللَّيْلِ مَا يَهْجَعُونَ ۝ وَبِالْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ', reflection: 'وقت السحر من أثمن لحظات القرب والاستغفار وقبول الدعاء.' },
  { id: 'rv-7', surah: 'سورة آل عمران: ١٣٣', text: 'وَسَارِعُوا إِلَىٰ مَغْفِرَةٍ مِّن رَّبِّكُمْ وَجَنَّةٍ عَرْضُهَا السَّمَاوَاتُ وَالْأَرْضُ أُعِدَّتْ لِلْمُتَّقِينَ', reflection: 'رمضان موسم المسارعة إلى الخيرات والتوبة قبل انقضاء أيامه المعدودات.' },
  { id: 'rv-8', surah: 'سورة الإسراء: ٩', text: 'إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ وَيُبَشِّرُ الْمُؤْمِنِينَ', reflection: 'القرآن الكريم هو البوصلة التي تهدي القلب إلى أهدأ الطرق وأقومها.' },
  { id: 'rv-9', surah: 'سورة الزمر: ٥٣', text: 'لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ', reflection: 'أعظم بشرى للتائبين في ليالي المغفرة والعتق من النار.' },
  { id: 'rv-10', surah: 'سورة المزمل: ٢٠', text: 'فَاقْرَءُوا مَا تَيَسَّرَ مِنَ الْقُرْآنِ ۚ وَأَقِيمُوا الصَّلَاةَ وَآتُوا الزَّكَاةَ', reflection: 'تيسيرٌ ربانيّ يجمع أركان القرب في رمضان: القرآن والصلاة والصدقة.' },
  { id: 'rv-11', surah: 'سورة الإنسان: ٨-٩', text: 'وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا ۝ إِنَّمَا نُطْعِمُكُمْ لِوَجْهِ اللَّهِ', reflection: 'إطعام الطعام وإفطار الصائمين إخلاصاً لوجه الله من أحب القربات.' },
  { id: 'rv-12', surah: 'سورة السجدة: ١٦', text: 'تَتَجَافَىٰ جُنُوبُهُمْ عَنِ الْمَضَاجِعِ يَدْعُونَ رَبَّهُمْ خَوْفًا وَطَمَعًا', reflection: 'لحظات قيام الليل في هدوء السكون تمنح القلب سكينةً لا تُوصف.' },
  { id: 'rv-13', surah: 'سورة محمد: ٢٤', text: 'أَفَلَا يَتَدَبَّرُونَ الْقُرْآنَ أَمْ عَلَىٰ قُلُوبٍ أَقْفَالُهَا', reflection: 'غاية قراءة القرآن في رمضان أن يبلغ القلب تدبّراً وعملاً.' },
  { id: 'rv-14', surah: 'سورة فاطر: ٢٩', text: 'إِنَّ الَّذِينَ يَتْلُونَ كِتَابَ اللَّهِ وَأَقَامُوا الصَّلَاةَ وَأَنفَقُوا مِمَّا رَزَقْنَاهُمْ سِرًّا وَعَلَانِيَةً يَرْجُونَ تِجَارَةً لَّن تَبُورَ', reflection: 'تلاوة القرآن والصلاة والإنفاق تجارةٌ رابحةٌ مع الله لا تعرف الخسارة.' },
  { id: 'rv-15', surah: 'سورة البقرة: ٢٦١', text: 'مَّثَلُ الَّذِينَ يُنفِقُونَ أَمْوَالَهُمْ فِي سَبِيلِ اللَّهِ كَمَثَلِ حَبَّةٍ أَنبَتَتْ سَبْعَ سَنَابِلَ', reflection: 'الصدقة في رمضان تُضاعف بركتها وأجرها أضعافاً كثيرة.' },
  { id: 'rv-16', surah: 'سورة آل عمران: ١٧', text: 'الصَّابِرِينَ وَالصَّادِقِينَ وَالْقَانِتِينَ وَالْمُنفِقِينَ وَالْمُسْتَغْفِرِينَ بِالْأَسْحَارِ', reflection: 'صفاتٌ جامعة يتمرّن عليها المؤمن كل يومٍ وليلةٍ في شهر رمضان.' },
  { id: 'rv-17', surah: 'سورة نوح: ١٠-١١', text: 'فَقُلْتُ اسْتَغْفِرُوا رَبَّكُمْ إِنَّهُ كَانَ غَفَّارًا ۝ يُرْسِلِ السَّمَاءَ عَلَيْكُم مِّدْرَارًا', reflection: 'الاستغفار مفتاح المغفرة والرزق والبركة في الدنيا والآخرة.' },
  { id: 'rv-18', surah: 'سورة البقرة: ١٥٢', text: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ', reflection: 'املأ يوم صومك بذكر الله وشكره ليذكرك الله في الملأ الأعلى.' },
  { id: 'rv-19', surah: 'سورة الأحزاب: ٣٥', text: 'وَالذَّاكِرِينَ اللَّهَ كَثِيرًا وَالذَّاكِرَاتِ أَعَدَّ اللَّهُ لَهُم مَّغْفِرَةً وَأَجْرًا عَظِيمًا', reflection: 'أعظم الذخر أن يظلّ اللسان رطباً بذكر الله في الصيام والقيام.' },
  { id: 'rv-20', surah: 'سورة الشرح: ٥-٦', text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا', reflection: 'مع مشقة الصبر والقيام يُنزِل الله اليسر وانشراح الصدر.' },
  { id: 'rv-21', surah: 'سورة الرعد: ٢٨', text: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ', reflection: 'روح رمضان أن يعود القلب إلى ربّه ساكناً مطمئنّاً بذكره.' },
  { id: 'rv-22', surah: 'سورة ص: ٢٩', text: 'كِتَابٌ أَنزَلْنَاهُ إِلَيْكَ مُبَارَكٌ لِّيَدَّبَّرُوا آيَاتِهِ وَلِيَتَذَكَّرَ أُولُو الْأَلْبَابِ', reflection: 'الوقوف عند آيةٍ واحدة بتدبّر يفتح للقلب آفاقاً من الهداية والبركة.' },
  { id: 'rv-23', surah: 'سورة الدخان: ٣-٤', text: 'إِنَّا أَنزَلْنَاهُ فِي لَيْلَةٍ مُّبَارَكَةٍ ۚ إِنَّا كُنَّا مُنذِرِينَ ۝ فِيهَا يُفْرَقُ كُلُّ أَمْرٍ حَكِيمٍ', reflection: 'في العشر الأواخر تُكتب أقدار العام؛ فاجتهد فيها بالدعاء والذكر.' },
  { id: 'rv-24', surah: 'سورة ق: ٣٩', text: 'فَاصْبِرْ عَلَىٰ مَا يَقُولُونَ وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ الْغُرُوبِ', reflection: 'أذكار الفجر وقبل الغروب زاد الروح اليومي وثبات الصائم.' },
  { id: 'rv-25', surah: 'سورة المؤمنون: ١-٢', text: 'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ۝ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ', reflection: 'الخشوع في الصلاة والتراويح ثمرةٌ عظيمة لصفاء القلب في رمضان.' },
  { id: 'rv-26', surah: 'سورة طه: ١٣٠', text: 'وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا ۖ وَمِنْ آنَاءِ اللَّيْلِ فَسَبِّحْ', reflection: 'وصيةٌ ربانية تملأ اليوم والليلة بالتسبيح والسكينة.' },
  { id: 'rv-27', surah: 'سورة هود: ١١٤', text: 'إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ ۚ ذَٰلِكَ ذِكْرَىٰ لِلذَّاكِرِينَ', reflection: 'كل طاعة وذكرٍ في رمضان يمحو ما قبله ويُجدّد نور القلب.' },
  { id: 'rv-28', surah: 'سورة التحريم: ٨', text: 'يَا أَيُّهَا الَّذِينَ آمَنُوا تُوبُوا إِلَى اللَّهِ تَوْبَةً نَّصُوحًا', reflection: 'التوبة الصادقة قبل ختام الشهر بابُ بدايةٍ جديدة مع الله.' },
  { id: 'rv-29', surah: 'سورة البقرة: ٤٥', text: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ', reflection: 'الصوم صبرٌ جميل والصلاة صلةٌ دائمة بالله تعين على كل خير.' },
  { id: 'rv-30', surah: 'سورة البقرة: ١٨٥', text: 'وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ', reflection: 'ختام رمضان شكرٌ وتكبيرٌ وحمدٌ لله على نعمة البلوغ والهداية.' },
];

const STATIC_RAMADAN_HADITHS: RamadanHadith[] = [
  RAMADAN_HADITHS[0],
  RAMADAN_HADITHS[1],
  RAMADAN_HADITHS[2],
  RAMADAN_HADITHS[5],
  RAMADAN_HADITHS[6],
  RAMADAN_HADITHS[29],
];

const PREP_STORAGE_KEY = 'sakina_ramadan_prep_v1';

const DUA_FONT_SIZE: Record<FontScale, string> = {
  sm: 'text-[17px] leading-[1.9]',
  md: 'text-[19px] leading-[1.95]',
  lg: 'text-[22px] leading-[2]',
  xl: 'text-[25px] leading-[2.05]',
};

function getDaysUnitLabel(days: number): string {
  if (days === 1) return 'يوم';
  if (days === 2) return 'يومان';
  if (days >= 3 && days <= 10) return 'أيام';
  return 'يوماً';
}

function CornerOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={`absolute w-7 h-7 pointer-events-none text-[#B89242]/50 dark:text-[#D9B664]/40 ${className}`}
      fill="none"
    >
      <path d="M2 2 H20 C12 2 8 6 8 14 V2" stroke="currentColor" strokeWidth="1" />
      <path d="M2 2 V20 C2 12 6 8 14 8 H2" stroke="currentColor" strokeWidth="1" />
      <path d="M2 2 L12 12" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <polygon points="14,11 17,14 14,17 11,14" fill="currentColor" opacity="0.75" />
    </svg>
  );
}

export function RamadanView({
  baseDate,
  hijriOffset,
  fontScale,
  onOpenDateSettings,
}: RamadanViewProps) {
  const [liveNow, setLiveNow] = useState<Date>(() => new Date());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(PREP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Quiet 1-minute refresh (days-only countdown needs no per-second ticking)
  useEffect(() => {
    const id = window.setInterval(() => setLiveNow(new Date()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREP_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedIds]);

  const effectiveNow = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    liveNow.getHours(),
    liveNow.getMinutes(),
    liveNow.getSeconds()
  );

  const info = getRamadanInfo(effectiveNow, hijriOffset);
  const ramadanDayIndex = info.isRamadan ? Math.max(0, info.currentRamadanDay - 1) : 0;

  const togglePrep = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const prepCompleted = checkedIds.length;
  const featuredHadith = RAMADAN_HADITHS[ramadanDayIndex % RAMADAN_HADITHS.length];
  const featuredVerse = RAMADAN_VERSES[ramadanDayIndex % RAMADAN_VERSES.length];
  const dayBadge = `اليوم ${info.currentRamadanDay} من رمضان`;

  const ringR = 112;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (Math.max(0, Math.min(100, info.progressPercent)) / 100) * ringC;

  return (
    <div className="space-y-4">
      {/* Circular Ramadan Days Medallion Card — matches Tasbih & Asma Al-Husna design */}
      <section
        aria-label={info.isRamadan ? 'الأيام المتبقية حتى عيد الفطر' : 'الأيام المتبقية لشهر رمضان'}
        className="relative max-w-[460px] mx-auto overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFFFFF] via-[#F5F9F6] to-[#EBF2EE] dark:from-[#0E1E18] dark:via-[#0B1713] dark:to-[#08120F] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/28 dark:ring-[#D9B664]/20 px-4 py-4 sm:px-5 sm:py-5 text-center space-y-3 shadow-xs"
      >
        <CornerOrnament className="top-2 right-2 -scale-x-100" />
        <CornerOrnament className="top-2 left-2" />
        <CornerOrnament className="bottom-2 right-2 -scale-x-100 -scale-y-100" />
        <CornerOrnament className="bottom-2 left-2 -scale-y-100" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#B89242]/55 to-transparent"
        />

        {/* Ornamental Title */}
        <div className="relative z-10 flex items-center justify-center gap-2.5">
          <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="h-px w-5 sm:w-8 bg-gradient-to-r from-[#B89242]/75 to-transparent" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B89242]/80" />
          </span>
          <h2 className="font-sans text-[13px] sm:text-[14.5px] font-bold leading-relaxed tracking-normal text-[#0D3B2A] dark:text-[#EDF5F0] inline-flex items-center justify-center gap-1.5 text-center">
            <MoonStar className="w-4 h-4 text-[#B89242] dark:text-[#E2BD6B] shrink-0" />
            <span>اللهم بارك لنا في رجب وشعبان وبلّغنا رمضان بأحسن حال.</span>
          </h2>
          <span className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B89242]/80" />
            <span className="h-px w-5 sm:w-8 bg-gradient-to-l from-[#B89242]/75 to-transparent" />
          </span>
        </div>

        {/* Time-Aware Greeting — during Ramadan or Day of Arafah */}
        {(info.isRamadan || info.isArafah) && info.timeGreeting && (
          <div className="relative z-10 inline-flex items-center gap-1.5 text-sm font-dhikr font-bold text-[#0F5132] dark:text-[#6EE7B7]">
            {info.isDaytimeFasting ? (
              <Sun className="w-3.5 h-3.5 text-[#9A742B] dark:text-[#E2BD6B] shrink-0" />
            ) : (
              <MoonStar className="w-3.5 h-3.5 text-[#0F5132] dark:text-[#6EE7B7] shrink-0" />
            )}
            <span>{info.timeGreeting}</span>
          </div>
        )}

        {/* Deep Emerald Circular Medallion */}
        <div className="flex justify-center relative z-10">
          <div className="relative w-[198px] h-[198px] sm:w-[212px] sm:h-[212px] rounded-full flex items-center justify-center">
            <svg
              viewBox="0 0 260 260"
              className="w-full h-full block overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="ramadanMedallionBg" cx="50%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#14563F" />
                  <stop offset="62%" stopColor="#0C3B2B" />
                  <stop offset="100%" stopColor="#07261B" />
                </radialGradient>
                <linearGradient id="ramadanGoldArc" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F9E7AE" />
                  <stop offset="55%" stopColor="#CFA042" />
                  <stop offset="100%" stopColor="#9E7622" />
                </linearGradient>
              </defs>

              <circle
                cx="130"
                cy="130"
                r="122"
                fill="none"
                className="stroke-[#B89242]/24 dark:stroke-[#D9B664]/20"
                strokeWidth="0.9"
                strokeDasharray="2 5"
              />
              <circle
                cx="130"
                cy="130"
                r={ringR}
                fill="none"
                className="stroke-[#CEDCD3] dark:stroke-[#213A30]"
                strokeWidth="5.5"
              />
              <g transform="rotate(-90 130 130)">
                <circle
                  cx="130"
                  cy="130"
                  r={ringR}
                  fill="none"
                  stroke="url(#ramadanGoldArc)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 300ms ease-out' }}
                />
              </g>
              <circle
                cx="130"
                cy="130"
                r="98"
                fill="url(#ramadanMedallionBg)"
                stroke="#C9A24B"
                strokeOpacity="0.65"
                strokeWidth="1.25"
              />
            </svg>

            {info.isEid || info.isRamadan || info.isArafah ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
                <span className="font-dhikr text-[28px] sm:text-[32px] font-bold leading-tight text-[#FAF6EC]">
                  {info.medallionTitle}
                </span>
                <span className="mt-1.5 text-sm sm:text-[15px] font-bold tabular-nums text-[#E9C97B]">
                  {info.medallionSub}
                </span>
                {info.medallionNote && (
                  <span className="mt-0.5 text-[11px] font-medium text-[#D6E6DD]/90">
                    {info.medallionNote}
                  </span>
                )}
              </div>
            ) : info.isCountingToEidAdha ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
                <span className="text-[52px] sm:text-[58px] font-bold leading-none tabular-nums text-[#FAF6EC]">
                  {info.daysToEidAdha}
                </span>
                <span className="mt-1.5 text-sm font-bold text-[#E9C97B]">
                  {getDaysUnitLabel(info.daysToEidAdha)}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#D6E6DD]/90">
                  على عيد الأضحى المبارك
                </span>
              </div>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
                <span className="text-[52px] sm:text-[58px] font-bold leading-none tabular-nums text-[#FAF6EC]">
                  {info.days}
                </span>
                <span className="mt-1.5 text-sm font-bold text-[#E9C97B]">
                  {getDaysUnitLabel(info.days)}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#D6E6DD]/90">
                  على رمضان {info.targetGregorianYear} م
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Date caption & moon-sighting button footer */}
        <p className="relative z-10 text-xs text-[#486255] dark:text-[#A4BDB1] px-2">
          {info.isEid
            ? 'كل عام وأنتم إلى الله أقرب · عساكم من عواده'
            : info.isArafah
            ? '«صيام يوم عرفة أحتسب على الله أن يكفّر السنة التي قبله والسنة التي بعده» — رواه مسلم'
            : info.isDhulHijjahFirstTen
            ? `يوم عرفة بعد ${info.daysToArafah} ${getDaysUnitLabel(info.daysToArafah)} (يُسنّ صيامه) · عيد الأضحى بإذن الله ${info.eidAdhaDateFormatted}`
            : info.isCountingToEidAdha
            ? `أهلاً بالعيد القادم · عيد الأضحى بإذن الله ${info.eidAdhaDateFormatted}`
            : info.isRamadan
            ? `المتبقي حتى عيد الفطر المبارك: ${info.days} ${getDaysUnitLabel(info.days)} · ${info.targetGregorianFormatted}`
            : info.isApproachingRamadan
            ? `اقترب الشهر الكريم · يبدأ بإذن الله رمضان ${info.targetHijriYear} هـ (${info.targetGregorianFormatted})`
            : `يبدأ بإذن الله رمضان ${info.targetHijriYear} هـ · ${info.targetGregorianFormatted}`}
        </p>

        <div className="relative z-10 pt-2.5 border-t border-[#D8E3DC] dark:border-[#1C3229] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-[#5E7267] dark:text-[#8EA398]">
            وفق تقويم أم القرى · قابل للضبط
          </span>
          <button
            type="button"
            onClick={onOpenDateSettings}
            className="min-h-[32px] px-3 py-1 rounded-xl border border-[#CBDAD1] dark:border-[#243E34] bg-white/80 dark:bg-[#11221C] text-xs font-medium text-[#0F5132] dark:text-[#6EE7B7] hover:bg-white dark:hover:bg-[#172E26] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>ضبط رؤية الهلال</span>
          </button>
        </div>
      </section>

      {/* Smart Daily Rotating Verse & Hadith — shown ONLY during Ramadan */}
      {info.isRamadan && (
        <section className="space-y-3" aria-label="آية وحديث اليوم من رمضان">
          <div className="px-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              <Sparkles className="w-4 h-4 text-[#B89242] dark:text-[#E2BD6B] shrink-0" />
              <span>آية وحديث اليوم من رمضان</span>
            </div>
            <span className="text-xs font-semibold text-[#7A6331] dark:text-[#E2BD6B]">
              {dayBadge}
            </span>
          </div>

          <article className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#FFFFFF] via-[#F6FAF7] to-[#EDF4F0] dark:from-[#0F201A] dark:via-[#0C1914] dark:to-[#091310] border border-[#C6D7CD] dark:border-[#213B31] ring-1 ring-inset ring-[#B89242]/24 dark:ring-[#D9B664]/18 px-4 sm:px-5 py-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-3 border-b border-[#DCE7E0] dark:border-[#1E342B] pb-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5E7267] dark:text-[#8EA398]">
                <span className="text-xs sm:text-sm font-bold text-[#0D3B2A] dark:text-[#EDF5F0]">
                  {featuredVerse.surah}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#7A6331] dark:text-[#E2BD6B]">
                  آية اليوم
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    featuredVerse.id,
                    `﴿${featuredVerse.text}﴾ — ${featuredVerse.surah}`
                  )
                }
                aria-label={`نسخ آية من ${featuredVerse.surah}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-white/80 dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
              >
                {copiedId === featuredVerse.id ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p
              className={`font-dhikr text-center ${DUA_FONT_SIZE[fontScale]} text-[#0D3B2A] dark:text-[#F2F7F4]`}
            >
              ﴿{featuredVerse.text}﴾
            </p>
            <div className="pt-2 border-t border-dashed border-[#D6E4DC] dark:border-[#1E332A] text-center">
              <p className="font-dhikr text-[14px] sm:text-[15px] leading-[1.8] text-[#4C6558] dark:text-[#9DB6A9]">
                <span className="font-bold text-[#9A742B] dark:text-[#E2BD6B] ml-1">
                  تأمّل:
                </span>
                {featuredVerse.reflection}
              </p>
            </div>
          </article>

          <article className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-4 sm:px-5 py-3.5 space-y-2">
            <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5E7267] dark:text-[#8EA398]">
                <span className="text-xs sm:text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                  {featuredHadith.title}
                </span>
                <span aria-hidden="true">·</span>
                <span>حديث اليوم</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `daily-${featuredHadith.id}`,
                    `${featuredHadith.narrator} ${featuredHadith.text} (${featuredHadith.source})`
                  )
                }
                aria-label={`نسخ حديث ${featuredHadith.title}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
              >
                {copiedId === `daily-${featuredHadith.id}` ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-[#5A6E63] dark:text-[#92A79C]">
              {featuredHadith.narrator}
            </p>
            <p
              className={`font-dhikr ${DUA_FONT_SIZE[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
            >
              {featuredHadith.text}
            </p>
            <p className="text-[11px] font-medium text-[#7A6331] dark:text-[#D9B86C]">
              {featuredHadith.source}
            </p>
          </article>
        </section>
      )}

      {/* Ramadan Preparation Interactive Checklist */}
      <section className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#EDF1EE] dark:border-[#1A2923] flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-[#14201A] dark:text-[#EDF2EE]">
              خطة الاستعداد لرمضان
            </h3>
            <p className="text-xs text-[#64786D] dark:text-[#8BA095]">
              خطوات عملية بسيطة تهيّئ قلبك ووقتك للشهر الكريم
            </p>
          </div>
          <span className="text-xs font-semibold text-[#0F5132] dark:text-[#6EE7B7] tabular-nums whitespace-nowrap">
            {prepCompleted} / {RAMADAN_PREP_ITEMS.length}
          </span>
        </div>

        <div className="divide-y divide-[#EDF1EE] dark:divide-[#1A2923]">
          {RAMADAN_PREP_ITEMS.map((item) => {
            const isChecked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => togglePrep(item.id)}
                aria-pressed={isChecked}
                className="w-full min-h-[54px] px-5 py-3 flex items-start gap-3 text-right hover:bg-[#F7FAF8] dark:hover:bg-[#16241F] transition-colors cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? 'bg-[#0F5132] dark:bg-[#10B981] border-[#0F5132] dark:border-[#10B981] text-white dark:text-[#062116]'
                      : 'border-[#C7D3CC] dark:border-[#2C4238]'
                  }`}
                >
                  {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                </span>
                <div className="space-y-0.5 min-w-0">
                  <div
                    className={`text-sm font-medium transition-colors ${
                      isChecked
                        ? 'line-through text-[#6E8277] dark:text-[#789185]'
                        : 'text-[#14201A] dark:text-[#EDF2EE]'
                    }`}
                  >
                    {item.label}
                  </div>
                  <div className="text-xs text-[#64786D] dark:text-[#8BA095]">
                    {item.note}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Static Supplications for Tawfiq & Welcoming Ramadan */}
      <section className="space-y-3">
        <div className="px-1 text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
          أدعية التوفيق واستقبال رمضان
        </div>
        {RAMADAN_DUAS.map((dua) => (
          <article
            key={dua.id}
            className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-4 sm:px-5 py-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
              <span className="text-xs sm:text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                {dua.title}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy(dua.id, dua.text)}
                aria-label={`نسخ ${dua.title}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer"
              >
                {copiedId === dua.id ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p
              className={`font-dhikr ${DUA_FONT_SIZE[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
            >
              {dua.text}
            </p>
            <p className="text-[11px] text-[#5E7267] dark:text-[#8EA398]">{dua.note}</p>
          </article>
        ))}
      </section>

      {/* Static Curated Hadiths About Ramadan */}
      <section className="space-y-3">
        <div className="px-1 flex items-center gap-2 text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
          <BookOpen className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7] shrink-0" />
          <span>أحاديث نبوية عن شهر رمضان</span>
        </div>
        {STATIC_RAMADAN_HADITHS.map((hadith) => (
          <article
            key={`static-${hadith.id}`}
            className="rounded-2xl bg-white dark:bg-[#121D19] border border-[#E1E7E3] dark:border-[#1F2F28] px-4 sm:px-5 py-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EDF1EE] dark:border-[#1A2923] pb-2">
              <span className="text-xs sm:text-sm font-semibold text-[#14201A] dark:text-[#EDF2EE]">
                {hadith.title}
              </span>
              <button
                type="button"
                onClick={() =>
                  void handleCopy(
                    `static-${hadith.id}`,
                    `${hadith.narrator} ${hadith.text} (${hadith.source})`
                  )
                }
                aria-label={`نسخ حديث ${hadith.title}`}
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#677B70] dark:text-[#889D92] hover:bg-[#F2F5F3] dark:hover:bg-[#192822] transition-colors cursor-pointer shrink-0"
              >
                {copiedId === `static-${hadith.id}` ? (
                  <Check className="w-4 h-4 text-[#0F5132] dark:text-[#6EE7B7]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-[#5A6E63] dark:text-[#92A79C]">
              {hadith.narrator}
            </p>
            <p
              className={`font-dhikr ${DUA_FONT_SIZE[fontScale]} text-[#14201A] dark:text-[#F1F5F2]`}
            >
              {hadith.text}
            </p>
            <p className="text-[11px] font-medium text-[#7A6331] dark:text-[#D9B86C]">
              {hadith.source}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
