import type {
  PixelAccessoryStyle,
  PixelAvatarConfig,
  PixelBgPattern,
  PixelEyeStyle,
  PixelGender,
  PixelHairStyle,
  PixelOutfitStyle,
} from './pixelAvatar';
import type {CompanionId} from './companions';
import type {MoodKey} from './planner';

export type AppLang = 'ar' | 'en' | 'tr' | 'es';
export type AppTheme =
  | 'pink'
  | 'lavender'
  | 'peach'
  | 'sea_breeze'
  | 'pistachio'
  | 'lemon'
  | 'sakura'
  | 'clouds'
  | 'berry'
  | 'mocha'
  | 'mint'
  | 'cotton_candy'
  | 'green'
  | 'yellow'
  | 'blue'
  | 'purple';
export type AnimalKind =
  | 'cat'
  | 'sheep'
  | 'rabbit'
  | 'bear'
  | 'panda'
  | 'frog';
export type AccessoryKind =
  | 'none'
  | 'glasses'
  | 'flower_crown'
  | 'bow'
  | 'hat'
  | 'crown';

export interface UserPreferences {
  animal: AnimalKind;
  accessory: AccessoryKind;
  accessoryColor: string;
  bgColor: string;
  lang: AppLang;
  theme: AppTheme;
  displayName?: string;
  pixelAvatar?: PixelAvatarConfig;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  animal: 'cat',
  accessory: 'none',
  accessoryColor: '#ff7eb0',
  bgColor: '#ffd6e7',
  lang: 'ar',
  theme: 'pink',
  displayName: '',
};

export const ACCESSORY_COLORS = [
  '#ff5c9c',
  '#ffb703',
  '#7c4dff',
  '#38bdf8',
  '#4caf50',
  '#f97316',
  '#1f2937',
  '#ffffff',
];

export const AVATAR_BG_COLORS = [
  '#ffd6e7',
  '#ffe8cc',
  '#fff494',
  '#bbd69b',
  '#d1e7ff',
  '#dcc8ff',
  '#b52d6b',
  '#f1f5f9',
];

export const THEME_OPTIONS: Array<{
  id: AppTheme;
  swatch: string;
  metaColor: string;
}> = [
  {id: 'pink', swatch: 'linear-gradient(135deg, #ffdce8, #ffc0d6)', metaColor: '#ffdce8'},
  {id: 'lavender', swatch: 'linear-gradient(135deg, #e8e0ff, #d3c2ff)', metaColor: '#e8e0ff'},
  {id: 'peach', swatch: 'linear-gradient(135deg, #ffe5d6, #ffc7a8)', metaColor: '#ffe5d6'},
  {id: 'sea_breeze', swatch: 'linear-gradient(135deg, #d4f1f4, #b0e3ea)', metaColor: '#d4f1f4'},
  {id: 'pistachio', swatch: 'linear-gradient(135deg, #e0f0cc, #c7e2a4)', metaColor: '#e0f0cc'},
  {id: 'lemon', swatch: 'linear-gradient(135deg, #fff6bd, #ffea85)', metaColor: '#fff6bd'},
  {id: 'sakura', swatch: 'linear-gradient(135deg, #ffe8f0, #ffcede)', metaColor: '#ffe8f0'},
  {id: 'clouds', swatch: 'linear-gradient(135deg, #eaf3ff, #d1e4ff)', metaColor: '#eaf3ff'},
  {id: 'berry', swatch: 'linear-gradient(135deg, #f3d9eb, #e3b5d6)', metaColor: '#f3d9eb'},
  {id: 'mocha', swatch: 'linear-gradient(135deg, #eee2d6, #dac5b2)', metaColor: '#eee2d6'},
  {id: 'mint', swatch: 'linear-gradient(135deg, #d4f7e7, #acecd0)', metaColor: '#d4f7e7'},
  {id: 'cotton_candy', swatch: 'linear-gradient(135deg, #fce0f5, #d6ebff)', metaColor: '#fce0f5'},
];

export const LANG_OPTIONS: Array<{id: AppLang; label: string; locale: string}> = [
  {id: 'ar', label: 'العربية', locale: 'ar-SA-u-ca-gregory'},
  {id: 'en', label: 'English', locale: 'en-US'},
  {id: 'tr', label: 'Türkçe', locale: 'tr-TR'},
  {id: 'es', label: 'Español', locale: 'es-ES'},
];

export interface TranslationDict {
  appName: string;
  loadingApp: string;
  loadingCloud: string;
  saveError: string;
  prev: string;
  next: string;
  today: string;
  back: string;
  save: string;
  saved: string;
  close: string;
  done: string;
  add: string;
  delete: string;
  undo: string;
  logout: string;
  logoutTitle: string;
  installBtn: string;
  installTitle: string;
  installIOS: string[];
  installAndroid: string[];
  gotIt: string;
  offlineToast: string;
  backupExport: string;
  backupImport: string;
  backupExported: string;
  backupExportFail: string;
  backupInvalid: string;
  backupRestored: string;
  backupRestoreFail: string;
  tabs: Record<string, string>;
  // Hero
  heroSubtitle: string;
  // Say card
  sayTitle: string;
  sayPlaceholder: string;
  sayPlaceholderDiary: string;
  sayOrganize: string;
  sayMarkHabits: string;
  micStart: string;
  micStop: string;
  micHint: string;
  micHintDiary: string;
  // Today
  habitsTitle: string;
  newHabitPlaceholder: string;
  habitLabels: Record<string, string>;
  topTasksTitle: string;
  taskPlaceholder: (n: number) => string;
  yesterdayPlanTitle: string;
  noYesterdayPlan: string;
  streaksTitle: string;
  consecutiveDays: string;
  smallWinTitle: string;
  writeHere: string;
  // Health
  waterTitle: string;
  cupsOf8: string;
  litersOf2: string;
  dragGlassHint: string;
  plusCup: string;
  plusHalfLiter: string;
  walkTitle: string;
  stepsWord: string;
  stepsExactPlaceholder: string;
  walkDone: string;
  walkHint: string;
  gymTitle: string;
  minsPlaceholder: string;
  minuteUnit: string;
  sleepTitle: string;
  hoursPlaceholder: string;
  sleptOnTime: string;
  mealsTitle: string;
  mealNames: Record<string, string>;
  mealPlaceholder: string;
  selfCareTitle: string;
  selfCareItems: Record<string, string>;
  dialPrompt: string;
  sleepQuality: [string, string, string, string, string];
  gymQuality: [string, string, string, string];
  // Deen
  adhkarMorning: string;
  adhkarEvening: string;
  completedCheck: string;
  tapToRead: string;
  checklistTitle: string;
  deenItems: Record<string, string>;
  gardenTitle: string;
  gardenCount: (bloomed: number, total: number) => string;
  adhkarRemaining: (n: number) => string;
  adhkarDoneItem: string;
  once: string;
  times: (n: number) => string;
  cancelComplete: string;
  // My Time
  myTimeToday: string;
  myTimePlaceholder: string;
  durationPlaceholder: string;
  minutesLabel: string;
  hoursLabel: string;
  myTimeEmpty: string;
  totalMyTime: string;
  plusHalfHour: string;
  plusHour: string;
  minusHalfHour: string;
  dailyGoalTitle: string;
  hoursUnit: string;
  thisWeekTotal: (n: number) => string;
  // Money
  remainingMonthTitle: string;
  moneySummary: (inc: number, exp: number, sav: number) => string;
  savingsGoalTitle: string;
  targetAmountPlaceholder: string;
  savingsProgress: (saved: number, left: number) => string;
  logAmountTitle: string;
  txKinds: Record<string, string>;
  amountPlaceholder: string;
  txNotePlaceholder: string;
  recordBtn: string;
  // Diary
  moodTitle: string;
  tomorrowPlanTitle: string;
  // Goals
  newGoalTitle: string;
  writeGoalPlaceholder: string;
  // Rewards
  monthlyPointsTitle: string;
  pointsFormula: string;
  rewardNames: Record<string, string>;
  rewardEarned: string;
  rewardRemaining: (n: number) => string;
  // Review
  weeklyReviewTitle: string;
  weeklyChecks: Record<string, string>;
  lifeBalance: string;
  thisWeek: string;
  thisMonth: string;
  reviewStats: {
    myTime: string;
    walkDays: string;
    gymDays: string;
    water: string;
    avgSleep: string;
    expenses: string;
    liter: string;
    min: string;
    hr: string;
  };
  // Settings
  settingsTitle: string;
  accountSection: string;
  chooseAnimal: string;
  animals: Record<AnimalKind, string>;
  chooseAccessory: string;
  accessories: Record<AccessoryKind, string>;
  accessoryColorLabel: string;
  bgColorLabel: string;
  languageSection: string;
  themeSection: string;
  themes: Record<AppTheme, string>;
  settingsSaved: string;
  logoutKeepData: string;
  resetPasswordBtn: string;
  resetPasswordSent: string;
  resetPasswordError: string;
  privacyTitle: string;
  privacyIntro: string;
  privacyItems: Array<{title: string; body: string}>;
  privacyFooter: string;
  deleteAccountBtn: string;
  deleteAccountTitle: string;
  deleteAccountConfirmMsg: string;
  deleteAccountPasswordLabel: string;
  deleteAccountPasswordPlaceholder: string;
  deleteAccountGoogleHint: string;
  deleteAccountCancel: string;
  deleteAccountConfirmBtn: string;
  deleteAccountBusy: string;
  deleteAccountPasswordRequired: string;
  deleteAccountWrongPassword: string;
  deleteAccountRecentLogin: string;
  deleteAccountPopupClosed: string;
  deleteAccountGenericError: string;
  emailUnverifiedBanner: string;
  emailVerifyResend: string;
  emailVerifyRefresh: string;
  emailVerifySent: string;
  emailVerifyError: string;
  emailVerifiedBadge: string;
  navPlanner: string;
  navTimer: string;
  navMe: string;
  navProgress: string;
  timerEmptyHint: string;
  progressEmptyHint: string;
  displayNameLabel: string;
  displayNamePlaceholder: string;
  profileSaved: string;
  designCharTitle: string;
  randomizeBtn: string;
  genders: Record<PixelGender, string>;
  designerTabs: {
    skin: string;
    eyes: string;
    hair: string;
    outfit: string;
    accessory: string;
    bg: string;
  };
  eyeStyles: Record<PixelEyeStyle, string>;
  hairStyles: Record<PixelHairStyle, string>;
  outfitStyles: Record<PixelOutfitStyle, string>;
  pixelAccessories: Record<PixelAccessoryStyle, string>;
  bgPatterns: Record<PixelBgPattern, string>;
  colorLabel: string;
  patternLabel: string;
  // Focus timer
  timerFocusMode: string;
  timerBreakMode: string;
  timerStart: string;
  timerPause: string;
  timerReset: string;
  timerResume: string;
  timerCustomLabel: string;
  timerCustomPlaceholder: string;
  timerApply: string;
  timerMinutesUnit: string;
  timerTodayFocus: string;
  timerBreakReadyMsg: string;
  timerFocusDoneMsgs: string[];
  timerBreakDoneMsg: string;
  timerStudyingStatus: string;
  timerRestingStatus: string;
  timerPausedStatus: string;
  timerReadyStatus: string;
  timerSkipToBreak: string;
  timerSkipToFocus: string;
  timerSoundLabel: string;
  timerPresetLabel: string;
  // Mood orbs
  moodLabels: Record<MoodKey, string>;
  // Habit CRUD
  habitAddNewBtn: string;
  habitAddTitle: string;
  habitEditTitle: string;
  habitNameLabel: string;
  habitNamePlaceholder: string;
  habitIconLabel: string;
  habitGoalLabel: string;
  habitGoalHint: string;
  habitUnitLabel: string;
  habitUnitPlaceholder: string;
  habitUnitPresets: string[];
  habitDeleteConfirmTitle: string;
  habitDeleteConfirmMsg: (name: string) => string;
  habitEditAria: string;
  habitDeleteAria: string;
  habitConfirmDeleteBtn: string;
  habitNoGoalLabel: string;
  // Progress page
  progStreakTitle: string;
  progStreakDays: string;
  progBestStreak: string;
  progStreakRuleHint: string;
  progChartTitle: string;
  progWeekly: string;
  progMonthly: string;
  progCatDeen: string;
  progCatHealth: string;
  progCatTasks: string;
  progCatStudy: string;
  progChartEmpty: string;
  progCalendarTitle: string;
  progDayDetailsTitle: string;
  progDayEmpty: string;
  progNoMood: string;
  progDoneCount: (done: number, total: number) => string;
  progFocusMinsLabel: (mins: number) => string;
  progHealthWater: string;
  progHealthWalk: string;
  progHealthSleep: string;
  progHealthGym: string;
  progTasksLabel: string;
  progHabitsLabel: string;
  shopTitle: string;
  shopRuleHint: string;
  shopBalanceLabel: string;
  shopPointsWord: string;
  shopCatAnimals: string;
  shopCatHorses: string;
  shopCatPrincesses: string;
  shopRarityLegendary: string;
  shopEquipped: string;
  shopEquipBtn: string;
  shopRemoveActive: string;
  shopBuyConfirmTitle: string;
  shopBuyConfirmDesc: (price: number, remaining: number) => string;
  shopNotEnoughPoints: (missing: number) => string;
  shopConfirmBuyBtn: string;
  shopBoughtMsg: (name: string) => string;
  companionNames: Record<CompanionId, string>;
  updateAvailableMsg: string;
  updateBtnLabel: string;
}

export const TRANSLATIONS: Record<AppLang, TranslationDict> = {
  ar: {
    appName: 'خطتي اليومية',
    loadingApp: 'جاري تحميل خطتي اليومية…',
    loadingCloud:
      'نحمّل بياناتك السحابية… لا تسجلي شي لين تختفي هذي الرسالة. إذا طولت، حدّثي الصفحة.',
    saveError: 'ما انحفظ آخر تعديل. تأكدي من الاتصال وعدّلي مرة ثانية.',
    prev: 'السابق',
    next: 'التالي',
    today: 'اليوم',
    back: 'رجوع',
    save: 'حفظ',
    saved: 'تم الحفظ ✓',
    close: 'إغلاق',
    done: 'تم',
    add: 'أضيفي',
    delete: 'حذف',
    undo: 'تراجع',
    logout: 'تسجيل الخروج',
    logoutTitle: 'تسجيل الخروج مع بقاء بياناتك محفوظة في الحساب',
    installBtn: 'تثبيت خطتي اليومية',
    installTitle: 'تثبيت تطبيق خطتي اليومية',
    installIOS: [
      'اضغطي على زر المشاركة (Share) في شريط Safari.',
      'اختاري إضافة إلى الشاشة الرئيسية.',
      'سيظهر التطبيق باسم خطتي اليومية ويعمل بدون إنترنت مع حفظ بياناتك ومزامنتها تلقائياً.',
    ],
    installAndroid: [
      'افتحي القائمة (⋮) في أعلى متصفح Chrome على جهاز Android.',
      'اختاري تثبيت التطبيق أو الإضافة إلى الشاشة الرئيسية.',
      'سيظهر التطبيق باسم خطتي اليومية وبأيقونته الخاصة مع حفظ بياناتك ومزامنتها سحابياً.',
    ],
    gotIt: 'فهمت',
    offlineToast: 'وضع عدم الاتصال — التغييرات تُحفظ مؤقتاً وتُزامن عند عودة الإنترنت',
    backupExport: 'حفظ نسخة احتياطية',
    backupImport: 'استعادة نسخة',
    backupExported: 'تم تنزيل نسخة احتياطية من بياناتك.',
    backupExportFail: 'تعذر تنزيل النسخة الاحتياطية.',
    backupInvalid: 'ملف النسخة الاحتياطية غير صالح.',
    backupRestored: 'تمت استعادة بياناتك إلى حسابك السحابي بنجاح.',
    backupRestoreFail: 'تعذر قراءة أو رفع ملف النسخة الاحتياطية.',
    tabs: {
      اليوم: 'اليوم',
      صحتي: 'صحتي',
      ديني: 'ديني',
      وقتي: 'وقتي',
      فلوسي: 'فلوسي',
      يومياتي: 'يومياتي',
      أهدافي: 'أهدافي',
      المكافآت: 'المكافآت',
      المراجعة: 'المراجعة',
    },
    heroSubtitle: 'درجات عالية واستقرار وصحة وثقة',
    sayTitle: 'قولي لي عن يومك',
    sayPlaceholder: 'اكتبي بكلامك العادي، مثلًا: مشيت وشربت موية',
    sayPlaceholderDiary: 'مثلًا: مشيت وشربت موية',
    sayOrganize: 'رتّبيه لي',
    sayMarkHabits: 'علّمي عاداتي',
    micStart: '🎙 سجّلي بصوتك',
    micStop: 'وقّفي التسجيل',
    micHint: 'للكتابة بالصوت استخدمي مايك الكيبورد.',
    micHintDiary: 'التسجيل الصوتي مو متاح هنا. استخدمي زر المايك في كيبورد جهازك.',
    habitsTitle: 'عادات اليوم',
    newHabitPlaceholder: 'عادة جديدة',
    habitLabels: {
      ماء: 'ماء',
      المشي: 'المشي',
      'ساعات النوم': 'ساعات النوم',
    },
    topTasksTitle: 'أهم ٣ مهام',
    taskPlaceholder: (n) => `المهمة ${n}`,
    yesterdayPlanTitle: 'خطتي من أمس',
    noYesterdayPlan: 'ما كتبتي خطة أمس. اكتبيها الليلة من «يومياتي».',
    streaksTitle: 'سلاسلك',
    consecutiveDays: 'أيام متتالية',
    smallWinTitle: 'إنجاز صغير اليوم؟',
    writeHere: 'اكتبيه هنا',
    waterTitle: 'الماء',
    cupsOf8: 'من ٨ أكواب',
    litersOf2: 'من ٢ لتر',
    dragGlassHint: '(المسي الكوب واسحبي إصبعك لفوق)',
    plusCup: '+ كوب',
    plusHalfLiter: '+ قارورة نصف لتر',
    walkTitle: 'المشي',
    stepsWord: 'خطوة',
    stepsExactPlaceholder: 'أو اكتبي العدد بالضبط',
    walkDone: 'حققتي هدف المشي ✓',
    walkHint: 'حركي الشريط، الهدف ٦٠٠٠ خطوة',
    gymTitle: 'كم دقيقة تمرنتي؟',
    minsPlaceholder: 'أو اكتبي عدد الدقايق',
    minuteUnit: 'دقيقة',
    sleepTitle: 'النوم',
    hoursPlaceholder: 'أو اكتبي عدد الساعات',
    sleptOnTime: 'نمت بوقت مناسب',
    mealsTitle: 'أكلي اليوم',
    mealNames: {
      الفطور: 'الفطور',
      الغداء: 'الغداء',
      العشاء: 'العشاء',
      سناك: 'سناك',
    },
    mealPlaceholder: 'وش أكلتي؟',
    selfCareTitle: 'نفسي',
    selfCareItems: {
      'أخذت وقت لنفسي': 'أخذت وقت لنفسي',
      'قلت لنفسي كلام حلو': 'قلت لنفسي كلام حلو',
    },
    dialPrompt: 'اسحبي المؤشر',
    sleepQuality: ['سيء', 'مقبول', 'كويس', 'ممتاز', 'نوم طويل'],
    gymQuality: ['خفيف', 'مقبول', 'كويس', 'ممتاز'],
    adhkarMorning: 'أذكار الصباح',
    adhkarEvening: 'أذكار المساء',
    completedCheck: 'مكتملة ✓',
    tapToRead: 'اضغطي للقراءة',
    checklistTitle: 'قائمة الإنجاز',
    deenItems: {
      'd:fajr': 'الفجر',
      'd:dhuhr': 'الظهر',
      'd:asr': 'العصر',
      'd:maghrib': 'المغرب',
      'd:isha': 'العشاء',
      'd:quran': 'قراءة صفحتين من القرآن',
      'd:tahseen': 'التحصين',
    },
    gardenTitle: 'مشتل الورد',
    gardenCount: (b, total) => `تفتحت ${b} من ${total}`,
    adhkarRemaining: (n) => `التكرار المتبقي: ${n}`,
    adhkarDoneItem: '✓ اكتمل',
    once: 'مرة واحدة',
    times: (n) => `${n} مرات`,
    cancelComplete: 'إلغاء الإكمال',
    myTimeToday: 'وقتي اليوم',
    myTimePlaceholder: 'كيف تقضي وقتك اليوم؟',
    durationPlaceholder: 'المدة',
    minutesLabel: 'دقيقة',
    hoursLabel: 'ساعة',
    myTimeEmpty: 'اكتبي أي نشاط تبينه وحطي الوقت اللي يناسبك.',
    totalMyTime: 'إجمالي وقتي',
    plusHalfHour: '+ نصف ساعة',
    plusHour: '+ ساعة',
    minusHalfHour: '− نصف',
    dailyGoalTitle: 'هدفي اليومي',
    hoursUnit: 'ساعة',
    thisWeekTotal: (n) => `هذا الأسبوع: ${n} ساعة`,
    remainingMonthTitle: 'الباقي لي هذا الشهر',
    moneySummary: (inc, exp, sav) =>
      `الدخل ${inc}، المصروف ${exp}، الادخار ${sav}`,
    savingsGoalTitle: 'هدف الادخار',
    targetAmountPlaceholder: 'المبلغ المستهدف',
    savingsProgress: (saved, left) => `ادخرتي ${saved}، وباقي ${left}`,
    logAmountTitle: 'سجّلي مبلغ',
    txKinds: {مصروف: 'مصروف', دخل: 'دخل', ادخار: 'ادخار'},
    amountPlaceholder: 'المبلغ',
    txNotePlaceholder: 'على إيش؟',
    recordBtn: 'سجّلي',
    moodTitle: 'مزاجي',
    tomorrowPlanTitle: 'خطة بكرة',
    newGoalTitle: 'هدف جديد',
    writeGoalPlaceholder: 'اكتبي الهدف',
    monthlyPointsTitle: 'نقاط هذا الشهر',
    pointsFormula:
      'كل عادة ١٠، كل مهمة ٥، واليوم الكامل ٢٠ زيادة، والتمرين ١٠. تتصفر أول كل شهر.',
    rewardNames: {
      'اشتري شي بسيط احبه': 'اشتري شي بسيط احبه',
      'هدية صغيرة لنفسي': 'هدية صغيرة لنفسي',
      'يوم دلال': 'يوم دلال',
      'هدية كبيرة لنفسي': 'هدية كبيرة لنفسي',
    },
    rewardEarned: 'استحقيتيها 🎉',
    rewardRemaining: (n) => `باقي ${n} نقطة`,
    weeklyReviewTitle: 'مراجعة الأسبوع',
    weeklyChecks: {
      'راجعت دروسي': 'راجعت دروسي',
      'خططت للأسبوع الجاي': 'خططت للأسبوع الجاي',
      'راجعت مصروفاتي': 'راجعت مصروفاتي',
      'تابعت أهدافي': 'تابعت أهدافي',
    },
    lifeBalance: 'التوازن بين دراستي وحياتي',
    thisWeek: 'هذا الأسبوع',
    thisMonth: 'هذا الشهر',
    reviewStats: {
      myTime: 'وقتي',
      walkDays: 'أيام المشي',
      gymDays: 'أيام التمرين',
      water: 'الماء',
      avgSleep: 'متوسط النوم',
      expenses: 'المصروفات',
      liter: 'لتر',
      min: 'دقيقة',
      hr: 'ساعة',
    },
    settingsTitle: 'الإعدادات',
    accountSection: 'الحساب',
    chooseAnimal: 'اختاري الشخصية',
    animals: {
      cat: 'قطة',
      sheep: 'خروف',
      rabbit: 'أرنب',
      bear: 'دب',
      panda: 'باندا',
      frog: 'ضفدع',
    },
    chooseAccessory: 'الإكسسوارات',
    accessories: {
      none: 'بدون',
      glasses: 'نظارات',
      flower_crown: 'تاج ورد',
      bow: 'فيونكة',
      hat: 'قبعة',
      crown: 'تاج ملكة',
    },
    accessoryColorLabel: 'لون الإكسسوار',
    bgColorLabel: 'لون الخلفية',
    languageSection: 'اللغة',
    themeSection: 'الثيم',
    themes: {
      pink: 'وردي',
      lavender: 'لافندر',
      peach: 'خوخي',
      sea_breeze: 'نسيم البحر',
      pistachio: 'فستق',
      lemon: 'ليموني',
      sakura: 'ساكورا',
      clouds: 'غيوم',
      berry: 'توت',
      mocha: 'موكا',
      mint: 'نعناع',
      cotton_candy: 'غزل البنات',
      green: 'فستق',
      yellow: 'ليموني',
      blue: 'نسيم البحر',
      purple: 'لافندر',
    },
    settingsSaved: 'تم حفظ إعدادات حسابك بنجاح.',
    logoutKeepData: 'بياناتك ستبقى محفوظة في حسابك السحابي عند تسجيل الخروج.',
    resetPasswordBtn: 'إعادة تعيين كلمة المرور',
    resetPasswordSent: 'تم إرسال رابط تغيير كلمة المرور إلى بريدك الإلكتروني.',
    resetPasswordError: 'تعذر إرسال رابط استعادة كلمة المرور الآن. حاولي مرة أخرى.',
    privacyTitle: 'سياسة الخصوصية',
    privacyIntro:
      'نحترم خصوصيتك. تُحفظ بياناتك فقط لتشغيل البلانر الخاص بك ومزامنته بين أجهزتك، ولا يتم بيعها أو مشاركتها مع أي جهة إعلانية.',
    privacyItems: [
      {
        title: 'بيانات الحساب',
        body: 'نحفظ بريدك الإلكتروني ومعرّف حسابك فقط لتسجيل الدخول وفصل بياناتك تماماً عن باقي المستخدمين. كلمات المرور تُدار وتُشفّر بواسطة Firebase Authentication ولا نطلع عليها أو نخزنها في قاعدة البيانات.',
      },
      {
        title: 'محتوى البلانر اليومي',
        body: 'العادات، المهام، الماء، المشي، التمرين، النوم، الوجبات، العناية بالنفس، حالة إنجاز الأذكار وقائمة «ديني»، سجلات «وقتي»، الدخل والمصروفات والادخار، المزاج، اليوميات، خطة الغد، الإنجاز الصغير، والمراجعة الأسبوعية.',
      },
      {
        title: 'الأهداف والإعدادات',
        body: 'أهدافك الشخصية ونسب تقدمها، هدف الساعات اليومي، هدف الادخار، الشخصية الكرتونية والإكسسوارات والألوان، اللغة، والثيم.',
      },
      {
        title: 'التخزين المحلي والعمل بدون إنترنت',
        body: 'يحتفظ المتصفح بنسخة مؤقتة محلية من بياناتك فقط ليعمل التطبيق بدون إنترنت ثم يزامنها تلقائياً عند عودة الاتصال.',
      },
      {
        title: 'الخصوصية والأمان',
        body: 'قواعد قاعدة البيانات تسمح لك فقط بقراءة وتعديل بيانات حسابك، وترفض أي وصول من أي حساب آخر أو زائر غير مسجل. نصوص الأذكار ثابتة داخل التطبيق ولا تُرسل لأي ذكاء اصطناعي أو تتبع خارجي.',
      },
      {
        title: 'تحكمك في بياناتك',
        body: 'يمكنك تنزيل نسخة احتياطية من بياناتك أو استعادتها في أي وقت، كما يمكنك تسجيل الخروج أو طلب رابط تغيير كلمة المرور من الإعدادات. ويمكنك حذف حسابك وكل بياناتك نهائياً من صفحة الحساب.',
      },
    ],
    privacyFooter: 'للاستفسار أو حذف الحساب بالكامل، يمكنك التواصل مع مطوّرة التطبيق.',
    deleteAccountBtn: 'حذف الحساب',
    deleteAccountTitle: 'حذف الحساب',
    deleteAccountConfirmMsg:
      'هل أنتِ متأكدة؟ سيتم حذف حسابك وكل بياناتك نهائياً ولا يمكن استرجاعها.',
    deleteAccountPasswordLabel: 'أدخلي كلمة المرور للتأكيد',
    deleteAccountPasswordPlaceholder: '••••••••',
    deleteAccountGoogleHint:
      'سيُطلب منك تأكيد الدخول بحساب Google قبل الحذف النهائي.',
    deleteAccountCancel: 'إلغاء',
    deleteAccountConfirmBtn: 'حذف نهائي',
    deleteAccountBusy: 'جاري الحذف…',
    deleteAccountPasswordRequired: 'يرجى إدخال كلمة المرور للتأكيد.',
    deleteAccountWrongPassword: 'كلمة المرور غير صحيحة. لم يتم حذف الحساب.',
    deleteAccountRecentLogin:
      'انتهت صلاحية الجلسة. يرجى تسجيل الخروج والدخول مرة أخرى ثم إعادة المحاولة.',
    deleteAccountPopupClosed:
      'تم إلغاء نافذة التحقق من Google. لم يتم حذف الحساب.',
    deleteAccountGenericError:
      'تعذر حذف الحساب الآن. تأكدي من الاتصال بالإنترنت وحاولي مرة أخرى.',
    emailUnverifiedBanner:
      'بريدك الإلكتروني غير موثق بعد. افتحي رسالة التفعيل في بريدك لتأمين حسابك.',
    emailVerifyResend: 'إعادة إرسال رابط التفعيل',
    emailVerifyRefresh: 'تحديث الحالة',
    emailVerifySent: 'تم إرسال رابط تفعيل البريد الإلكتروني.',
    emailVerifyError: 'تعذر إرسال رابط التفعيل الآن. حاولي بعد دقيقة.',
    emailVerifiedBadge: 'البريد موثق ✓',
    navPlanner: 'البلانر',
    navTimer: 'المؤقت',
    navMe: 'أنا',
    navProgress: 'الإنجاز',
    timerEmptyHint: 'قريباً… ستجدين المؤقت هنا.',
    progressEmptyHint: 'قريباً… ستجدين ملخص إنجازك هنا.',
    displayNameLabel: 'الاسم',
    displayNamePlaceholder: 'اكتبي اسمك هنا',
    profileSaved: 'تم حفظ ملفك الشخصي بنجاح.',
    designCharTitle: 'صمّمي شخصيتك',
    randomizeBtn: 'عشوائي',
    genders: {girl: 'بنت', boy: 'ولد'},
    designerTabs: {
      skin: 'البشرة',
      eyes: 'العيون',
      hair: 'الشعر',
      outfit: 'الملابس',
      accessory: 'إكسسوار',
      bg: 'الخلفية',
    },
    eyeStyles: {
      sparkle: 'لامعة',
      round: 'واسعة',
      sleepy: 'ناعسة',
      happy: 'مبتسمة',
      cat: 'قططية',
    },
    hairStyles: {
      short: 'قصير',
      long: 'طويل',
      wavy: 'مموج',
      braids: 'ضفائر',
      hijab: 'حجاب',
    },
    outfitStyles: {
      cardigan: 'كارديجان',
      hoodie: 'هودي',
      dress: 'فستان',
      sweater: 'كنزة',
      shirt: 'قميص',
      vest: 'سترة',
    },
    pixelAccessories: {
      none: 'بدون',
      glasses: 'نظارات',
      bow: 'فيونكة',
      flower_crown: 'تاج ورد',
      headphones: 'سماعات',
      hat: 'قبعة',
    },
    bgPatterns: {
      none: 'سادة',
      stars: 'نجوم',
      dots: 'نقاط',
      hearts: 'قلوب',
    },
    colorLabel: 'اللون',
    patternLabel: 'النقشة',
    timerFocusMode: 'تركيز',
    timerBreakMode: 'راحة ٥ دقائق',
    timerStart: 'ابدأ',
    timerPause: 'إيقاف مؤقت',
    timerReset: 'إعادة',
    timerResume: 'متابعة',
    timerCustomLabel: 'وقت مخصص',
    timerCustomPlaceholder: 'دقائق (١ - ١٨٠)',
    timerApply: 'تطبيق',
    timerMinutesUnit: 'دقيقة',
    timerTodayFocus: 'دقائق التركيز اليوم',
    timerBreakReadyMsg: 'خذي راحة خفيفة ٥ دقائق، ثم نرجع بهدوء.',
    timerFocusDoneMsgs: [
      'أحسنتِ! أنجزتِ جلسة تركيز كاملة بكل هدوء ✨',
      'رائعة! كل دقيقة تركيز تقرّبك من هدفك 🌸',
      'فخورة فيك! خذي نفس عميق واستمتعي بالراحة ☁️',
      'ممتازة! استمراريتك هي سر إنجازك الجميل 🎀',
    ],
    timerBreakDoneMsg: 'انتهت الراحة! جاهزة لجلسة تركيز لطيفة جديدة؟ 🌷',
    timerStudyingStatus: 'مركّزة في الدراسة…',
    timerRestingStatus: 'وقت راحة هادئ',
    timerPausedStatus: 'متوقف مؤقتاً للراحة',
    timerReadyStatus: 'جاهزة نبدأ؟',
    timerSkipToBreak: 'الانتقال للراحة',
    timerSkipToFocus: 'العودة للتركيز',
    timerSoundLabel: 'الصوت',
    timerPresetLabel: 'اختاري المدة',
    moodLabels: {
      happy: 'سعيدة',
      sad: 'حزينة',
      angry: 'غاضبة',
      anxious: 'قلقة',
      scared: 'خائفة',
      embarrassed: 'محرجة',
      bored: 'ملل',
      annoyed: 'منزعجة',
    },
    habitAddNewBtn: 'عادة جديدة',
    habitAddTitle: 'إضافة عادة جديدة',
    habitEditTitle: 'تعديل العادة',
    habitNameLabel: 'اسم العادة',
    habitNamePlaceholder: 'مثلاً: قراءة، ماء، تمارين',
    habitIconLabel: 'الأيقونة',
    habitGoalLabel: 'الهدف (اختياري)',
    habitGoalHint: 'اتركيه فارغاً لعادة بنعم/لا، أو اكتبي رقماً مثل 8 أكواب أو 6000 خطوة.',
    habitUnitLabel: 'الوحدة',
    habitUnitPlaceholder: 'أكواب / خطوة / ساعات',
    habitUnitPresets: ['أكواب', 'خطوة', 'ساعات', 'دقائق', 'صفحات', 'مرات'],
    habitDeleteConfirmTitle: 'حذف العادة',
    habitDeleteConfirmMsg: (name) =>
      `هل أنتِ متأكدة من حذف عادة «${name}»؟ لن يتم مسح أي سجل من الأيام السابقة.`,
    habitEditAria: 'تعديل',
    habitDeleteAria: 'حذف',
    habitConfirmDeleteBtn: 'نعم، احذفي',
    habitNoGoalLabel: 'بدون هدف رقمي',
    progStreakTitle: 'أيام الالتزام المتتالية',
    progStreakDays: 'يوم',
    progBestStreak: 'أفضل رقم',
    progStreakRuleHint: 'يُحسب اليوم إذا أنجزتِ نصف مهامه وعاداته على الأقل.',
    progChartTitle: 'مخطط الالتزام',
    progWeekly: 'أسبوعي',
    progMonthly: 'شهري',
    progCatDeen: 'ديني',
    progCatHealth: 'صحة',
    progCatTasks: 'مهام',
    progCatStudy: 'دراسة',
    progChartEmpty: 'لا توجد بيانات مسجلة في هذه الفترة بعد.',
    progCalendarTitle: 'تقويم المزاج الشهري',
    progDayDetailsTitle: 'تفاصيل اليوم',
    progDayEmpty: 'لا توجد بيانات مسجلة لهذا اليوم.',
    progNoMood: 'لم يُسجّل مزاج',
    progDoneCount: (done, total) => `${done} / ${total}`,
    progFocusMinsLabel: (mins) => `${mins} دقيقة تركيز`,
    progHealthWater: 'الماء',
    progHealthWalk: 'المشي',
    progHealthSleep: 'النوم',
    progHealthGym: 'التمرين',
    progTasksLabel: 'المهام',
    progHabitsLabel: 'العادات',
    shopTitle: 'متجر الأصدقاء',
    shopRuleHint: 'كل عادة أو مهمة منجزة تعطي 10 نقاط (وتنقص لو أُلغيت). رصيد منفصل عن مكافآت الشهر ولا يتصفّر.',
    shopBalanceLabel: 'رصيد المتجر',
    shopPointsWord: 'نقطة',
    shopCatAnimals: 'حيوانات عادية',
    shopCatHorses: 'أحصنة خيالية',
    shopCatPrincesses: 'أميرات أسطورية',
    shopRarityLegendary: 'نادر',
    shopEquipped: 'مرافقك',
    shopEquipBtn: 'اختيار',
    shopRemoveActive: 'إزالة',
    shopBuyConfirmTitle: 'تأكيد الشراء',
    shopBuyConfirmDesc: (price, remaining) =>
      `سيتم خصم ${price} نقطة لفتح هذا الرفيق. سيتبقى لديك ${remaining} نقطة.`,
    shopNotEnoughPoints: (missing) =>
      `ينقصك ${missing} نقطة لفتح هذا الرفيق. أكملي مهامك وعاداتك لجمعها!`,
    shopConfirmBuyBtn: 'تأكيد الشراء',
    shopBoughtMsg: (name) => `مبروك! تم فتح «${name}» وإضافته لأصدقائك.`,
    companionNames: {
      cat: 'قطة',
      rabbit: 'أرنب',
      frog: 'ضفدع',
      dog: 'كلب',
      ghost: 'شبح لطيف',
      jellyfish: 'قنديل',
      dragon: 'تنين صغير',
      cloud_pony: 'مهر الغيمة',
      star_unicorn: 'يونيكورن النجوم',
      sky_pegasus: 'بيجاسوس السماء',
      moon_steed: 'حصان القمر',
      rainbow_alicorn: 'حصان قوس قزح',
      star_princess: 'أميرة النجوم الوردية',
      moon_princess: 'أميرة القمر الأسطورية',
    },
    updateAvailableMsg: 'تتوفر نسخة جديدة من التطبيق',
    updateBtnLabel: 'تحديث',
  },
  en: {
    appName: 'My Daily Plan',
    loadingApp: 'Loading My Daily Plan…',
    loadingCloud:
      'Loading your cloud data… Please wait until this message disappears.',
    saveError: 'Could not save the last change. Check your connection and try again.',
    prev: 'Prev',
    next: 'Next',
    today: 'Today',
    back: 'Back',
    save: 'Save',
    saved: 'Saved ✓',
    close: 'Close',
    done: 'Done',
    add: 'Add',
    delete: 'Delete',
    undo: 'Undo',
    logout: 'Log out',
    logoutTitle: 'Log out while keeping your data safe in your account',
    installBtn: 'Install App',
    installTitle: 'Install My Daily Plan',
    installIOS: [
      'Tap the Share button in Safari.',
      'Choose Add to Home Screen.',
      'The app will appear on your home screen with automatic cloud sync.',
    ],
    installAndroid: [
      'Open the menu (⋮) in Chrome on your Android device.',
      'Tap Install app or Add to Home screen.',
      'The app will appear with its icon and sync your data automatically.',
    ],
    gotIt: 'Got it',
    offlineToast: 'Offline — Changes are cached and will sync when back online',
    backupExport: 'Export backup',
    backupImport: 'Import backup',
    backupExported: 'Backup downloaded.',
    backupExportFail: 'Failed to export backup.',
    backupInvalid: 'Invalid backup file.',
    backupRestored: 'Backup restored to your cloud account.',
    backupRestoreFail: 'Failed to read or upload backup file.',
    tabs: {
      اليوم: 'Today',
      صحتي: 'Health',
      ديني: 'Faith',
      وقتي: 'My Time',
      فلوسي: 'Money',
      يومياتي: 'Journal',
      أهدافي: 'Goals',
      المكافآت: 'Rewards',
      المراجعة: 'Review',
    },
    heroSubtitle: 'High grades, balance, health & confidence',
    sayTitle: 'Tell me about your day',
    sayPlaceholder: 'Write naturally, e.g., I walked and drank water',
    sayPlaceholderDiary: 'e.g., I walked and drank water',
    sayOrganize: 'Organize it',
    sayMarkHabits: 'Update habits',
    micStart: '🎙 Voice note',
    micStop: 'Stop recording',
    micHint: 'Use your keyboard mic for voice typing.',
    micHintDiary: 'Voice dictation is unavailable here. Use your keyboard mic.',
    habitsTitle: 'Daily Habits',
    newHabitPlaceholder: 'New habit',
    habitLabels: {
      ماء: 'Water',
      المشي: 'Walking',
      'ساعات النوم': 'Sleep',
    },
    topTasksTitle: 'Top 3 Tasks',
    taskPlaceholder: (n) => `Task ${n}`,
    yesterdayPlanTitle: "Yesterday's Plan",
    noYesterdayPlan: "No plan from yesterday. Write tonight's plan in Journal.",
    streaksTitle: 'Your Streaks',
    consecutiveDays: 'days in a row',
    smallWinTitle: 'Small win today?',
    writeHere: 'Write it here',
    waterTitle: 'Water',
    cupsOf8: 'of 8 cups',
    litersOf2: 'of 2 L',
    dragGlassHint: '(Tap and drag the glass upward)',
    plusCup: '+ Cup',
    plusHalfLiter: '+ 0.5 L bottle',
    walkTitle: 'Walking',
    stepsWord: 'steps',
    stepsExactPlaceholder: 'Or enter exact steps',
    walkDone: 'Walking goal reached ✓',
    walkHint: 'Slide the bar, goal is 6,000 steps',
    gymTitle: 'Workout minutes',
    minsPlaceholder: 'Or enter minutes',
    minuteUnit: 'min',
    sleepTitle: 'Sleep',
    hoursPlaceholder: 'Or enter hours',
    sleptOnTime: 'Slept on time',
    mealsTitle: 'Meals Today',
    mealNames: {
      الفطور: 'Breakfast',
      الغداء: 'Lunch',
      العشاء: 'Dinner',
      سناك: 'Snack',
    },
    mealPlaceholder: 'What did you eat?',
    selfCareTitle: 'Self Care',
    selfCareItems: {
      'أخذت وقت لنفسي': 'Took time for myself',
      'قلت لنفسي كلام حلو': 'Said kind words to myself',
    },
    dialPrompt: 'Drag the dial',
    sleepQuality: ['Poor', 'Fair', 'Good', 'Great', 'Long sleep'],
    gymQuality: ['Light', 'Fair', 'Good', 'Great'],
    adhkarMorning: 'Morning Adhkar',
    adhkarEvening: 'Evening Adhkar',
    completedCheck: 'Completed ✓',
    tapToRead: 'Tap to read',
    checklistTitle: 'Checklist',
    deenItems: {
      'd:fajr': 'Fajr',
      'd:dhuhr': 'Dhuhr',
      'd:asr': 'Asr',
      'd:maghrib': 'Maghrib',
      'd:isha': 'Isha',
      'd:quran': 'Read 2 pages of Quran',
      'd:tahseen': 'Protection (Tahseen)',
    },
    gardenTitle: 'Flower Garden',
    gardenCount: (b, total) => `${b} of ${total} bloomed`,
    adhkarRemaining: (n) => `Remaining: ${n}`,
    adhkarDoneItem: '✓ Done',
    once: 'Once',
    times: (n) => `${n} times`,
    cancelComplete: 'Unmark',
    myTimeToday: 'My Time Today',
    myTimePlaceholder: 'How are you spending your time today?',
    durationPlaceholder: 'Duration',
    minutesLabel: 'min',
    hoursLabel: 'hr',
    myTimeEmpty: 'Write any activity and set the duration you like.',
    totalMyTime: 'Total Time',
    plusHalfHour: '+ 30 min',
    plusHour: '+ 1 hr',
    minusHalfHour: '− 30 min',
    dailyGoalTitle: 'Daily Goal',
    hoursUnit: 'hr',
    thisWeekTotal: (n) => `This week: ${n} hr`,
    remainingMonthTitle: 'Left This Month',
    moneySummary: (inc, exp, sav) =>
      `Income ${inc}, Expense ${exp}, Savings ${sav}`,
    savingsGoalTitle: 'Savings Goal',
    targetAmountPlaceholder: 'Target amount',
    savingsProgress: (saved, left) => `Saved ${saved}, remaining ${left}`,
    logAmountTitle: 'Log Entry',
    txKinds: {مصروف: 'Expense', دخل: 'Income', ادخار: 'Savings'},
    amountPlaceholder: 'Amount',
    txNotePlaceholder: 'What for?',
    recordBtn: 'Save',
    moodTitle: 'Mood',
    tomorrowPlanTitle: "Tomorrow's Plan",
    newGoalTitle: 'New Goal',
    writeGoalPlaceholder: 'Write goal',
    monthlyPointsTitle: 'Points This Month',
    pointsFormula:
      '10 per habit, 5 per task, +20 bonus for a full day, 10 for workout. Resets monthly.',
    rewardNames: {
      'اشتري شي بسيط احبه': 'Buy something small I love',
      'هدية صغيرة لنفسي': 'A small gift for myself',
      'يوم دلال': 'Pamper day',
      'هدية كبيرة لنفسي': 'A big gift for myself',
    },
    rewardEarned: 'Earned it! 🎉',
    rewardRemaining: (n) => `${n} points left`,
    weeklyReviewTitle: 'Weekly Review',
    weeklyChecks: {
      'راجعت دروسي': 'Reviewed my lessons',
      'خططت للأسبوع الجاي': 'Planned next week',
      'راجعت مصروفاتي': 'Reviewed my expenses',
      'تابعت أهدافي': 'Checked my goals',
    },
    lifeBalance: 'Study / life balance',
    thisWeek: 'This Week',
    thisMonth: 'This Month',
    reviewStats: {
      myTime: 'My Time',
      walkDays: 'Walking days',
      gymDays: 'Workout days',
      water: 'Water',
      avgSleep: 'Avg sleep',
      expenses: 'Expenses',
      liter: 'L',
      min: 'min',
      hr: 'hr',
    },
    settingsTitle: 'Settings',
    accountSection: 'Account',
    chooseAnimal: 'Choose your character',
    animals: {
      cat: 'Cat',
      sheep: 'Sheep',
      rabbit: 'Rabbit',
      bear: 'Bear',
      panda: 'Panda',
      frog: 'Frog',
    },
    chooseAccessory: 'Accessories',
    accessories: {
      none: 'None',
      glasses: 'Glasses',
      flower_crown: 'Flower crown',
      bow: 'Bow',
      hat: 'Hat',
      crown: 'Crown',
    },
    accessoryColorLabel: 'Accessory color',
    bgColorLabel: 'Background color',
    languageSection: 'Language',
    themeSection: 'Theme',
    themes: {
      pink: 'Pink',
      lavender: 'Lavender',
      peach: 'Peach',
      sea_breeze: 'Sea Breeze',
      pistachio: 'Pistachio',
      lemon: 'Lemon',
      sakura: 'Sakura',
      clouds: 'Clouds',
      berry: 'Berry',
      mocha: 'Mocha',
      mint: 'Mint',
      cotton_candy: 'Cotton Candy',
      green: 'Pistachio',
      yellow: 'Lemon',
      blue: 'Sea Breeze',
      purple: 'Lavender',
    },
    settingsSaved: 'Your settings have been saved.',
    logoutKeepData: 'Your data stays safely stored in your cloud account.',
    resetPasswordBtn: 'Reset password',
    resetPasswordSent: 'A password reset link has been sent to your email.',
    resetPasswordError: 'Could not send reset link right now. Please try again.',
    privacyTitle: 'Privacy Policy',
    privacyIntro:
      'We respect your privacy. Your data is stored solely to run and sync your personal planner across your devices and is never sold or shared with advertisers.',
    privacyItems: [
      {
        title: 'Account info',
        body: 'We store your email address and unique account ID strictly to sign you in and isolate your workspace. Passwords are handled and encrypted by Firebase Authentication and are never stored in the database.',
      },
      {
        title: 'Daily planner entries',
        body: 'Habits, tasks, water, walking, workouts, sleep, meals, self-care, faith checklist and adhkar completion status, My Time logs, income/expenses/savings, mood, journal, tomorrow plan, small wins, and weekly reviews.',
      },
      {
        title: 'Goals & preferences',
        body: 'Custom goals and progress, daily time goal, savings goal, avatar character, accessories, colors, language, and theme.',
      },
      {
        title: 'Offline cache',
        body: 'Your browser keeps a local encrypted-session cache so the planner works offline and syncs automatically when you reconnect.',
      },
      {
        title: 'Security & isolation',
        body: 'Firestore security rules allow only your signed-in account to read or edit your records and block everyone else. There are no ad trackers or AI services reading your journal.',
      },
      {
        title: 'Your control',
        body: 'You can export or restore a backup file anytime, sign out safely, or request a password reset link from Settings. You can also permanently delete your account and all your data from the Account page.',
      },
    ],
    privacyFooter: 'To request full account deletion, contact the app owner.',
    deleteAccountBtn: 'Delete Account',
    deleteAccountTitle: 'Delete Account',
    deleteAccountConfirmMsg:
      'Are you sure? Your account and all your data will be permanently deleted and cannot be recovered.',
    deleteAccountPasswordLabel: 'Enter your password to confirm',
    deleteAccountPasswordPlaceholder: '••••••••',
    deleteAccountGoogleHint:
      'You will be asked to verify your Google sign-in before permanent deletion.',
    deleteAccountCancel: 'Cancel',
    deleteAccountConfirmBtn: 'Delete Permanently',
    deleteAccountBusy: 'Deleting…',
    deleteAccountPasswordRequired: 'Please enter your password to confirm.',
    deleteAccountWrongPassword:
      'Incorrect password. Your account was not deleted.',
    deleteAccountRecentLogin:
      'Your session expired. Please log out, sign back in, and try again.',
    deleteAccountPopupClosed:
      'Google verification was cancelled. Your account was not deleted.',
    deleteAccountGenericError:
      'Could not delete your account right now. Check your connection and try again.',
    emailUnverifiedBanner:
      'Your email is not verified yet. Open the verification link in your inbox to secure your account.',
    emailVerifyResend: 'Resend verification email',
    emailVerifyRefresh: 'Refresh status',
    emailVerifySent: 'Verification email sent.',
    emailVerifyError: 'Could not send verification email right now. Try again in a minute.',
    emailVerifiedBadge: 'Email verified ✓',
    navPlanner: 'Planner',
    navTimer: 'Timer',
    navMe: 'Me',
    navProgress: 'Progress',
    timerEmptyHint: 'Coming soon… your timer will appear here.',
    progressEmptyHint: 'Coming soon… your progress summary will appear here.',
    displayNameLabel: 'Name',
    displayNamePlaceholder: 'Enter your name',
    profileSaved: 'Your profile has been saved.',
    designCharTitle: 'Design your character',
    randomizeBtn: 'Random',
    genders: {girl: 'Girl', boy: 'Boy'},
    designerTabs: {
      skin: 'Skin',
      eyes: 'Eyes',
      hair: 'Hair',
      outfit: 'Outfit',
      accessory: 'Accessory',
      bg: 'Backdrop',
    },
    eyeStyles: {
      sparkle: 'Sparkle',
      round: 'Round',
      sleepy: 'Sleepy',
      happy: 'Happy',
      cat: 'Cat',
    },
    hairStyles: {
      short: 'Short',
      long: 'Long',
      wavy: 'Wavy',
      braids: 'Braids',
      hijab: 'Hijab',
    },
    outfitStyles: {
      cardigan: 'Cardigan',
      hoodie: 'Hoodie',
      dress: 'Dress',
      sweater: 'Sweater',
      shirt: 'Shirt',
      vest: 'Vest',
    },
    pixelAccessories: {
      none: 'None',
      glasses: 'Glasses',
      bow: 'Bow',
      flower_crown: 'Flower crown',
      headphones: 'Headphones',
      hat: 'Beret',
    },
    bgPatterns: {
      none: 'Solid',
      stars: 'Stars',
      dots: 'Dots',
      hearts: 'Hearts',
    },
    colorLabel: 'Color',
    patternLabel: 'Pattern',
    timerFocusMode: 'Focus',
    timerBreakMode: '5 min Break',
    timerStart: 'Start',
    timerPause: 'Pause',
    timerReset: 'Reset',
    timerResume: 'Resume',
    timerCustomLabel: 'Custom time',
    timerCustomPlaceholder: 'Min (1–180)',
    timerApply: 'Apply',
    timerMinutesUnit: 'min',
    timerTodayFocus: 'Focus minutes today',
    timerBreakReadyMsg: 'Enjoy a cozy 5-minute break before the next session.',
    timerFocusDoneMsgs: [
      'Well done! You completed a calm focus session ✨',
      'Amazing! Every focused minute brings you closer 🌸',
      'So proud of you! Take a deep breath and rest ☁️',
      'Lovely work! Steady effort adds up gently 🎀',
    ],
    timerBreakDoneMsg: 'Break is over! Ready for a fresh focus session? 🌷',
    timerStudyingStatus: 'Focused on studying…',
    timerRestingStatus: 'Peaceful break time',
    timerPausedStatus: 'Paused & resting',
    timerReadyStatus: 'Ready to begin?',
    timerSkipToBreak: 'Take break',
    timerSkipToFocus: 'Back to focus',
    timerSoundLabel: 'Sound',
    timerPresetLabel: 'Choose duration',
    moodLabels: {
      happy: 'Happy',
      sad: 'Sad',
      angry: 'Angry',
      anxious: 'Anxious',
      scared: 'Scared',
      embarrassed: 'Embarrassed',
      bored: 'Bored',
      annoyed: 'Annoyed',
    },
    habitAddNewBtn: 'New habit',
    habitAddTitle: 'Add new habit',
    habitEditTitle: 'Edit habit',
    habitNameLabel: 'Habit name',
    habitNamePlaceholder: 'e.g., Read, Water, Stretch',
    habitIconLabel: 'Icon',
    habitGoalLabel: 'Goal (optional)',
    habitGoalHint: 'Leave empty for a simple checkbox, or enter a number like 8 cups or 6000 steps.',
    habitUnitLabel: 'Unit',
    habitUnitPlaceholder: 'cups / steps / hours',
    habitUnitPresets: ['cups', 'steps', 'hours', 'min', 'pages', 'times'],
    habitDeleteConfirmTitle: 'Delete habit',
    habitDeleteConfirmMsg: (name) =>
      `Are you sure you want to delete "${name}"? Past days' records will not be deleted.`,
    habitEditAria: 'Edit',
    habitDeleteAria: 'Delete',
    habitConfirmDeleteBtn: 'Yes, delete',
    habitNoGoalLabel: 'Simple check',
    progStreakTitle: 'Day Streak',
    progStreakDays: 'days',
    progBestStreak: 'Best',
    progStreakRuleHint: 'A day counts when you complete at least half of its items.',
    progChartTitle: 'Commitment Chart',
    progWeekly: 'Weekly',
    progMonthly: 'Monthly',
    progCatDeen: 'Faith',
    progCatHealth: 'Health',
    progCatTasks: 'Tasks',
    progCatStudy: 'Study',
    progChartEmpty: 'No saved data for this period yet.',
    progCalendarTitle: 'Monthly Mood Calendar',
    progDayDetailsTitle: 'Day Details',
    progDayEmpty: 'No data recorded for this day.',
    progNoMood: 'No mood logged',
    progDoneCount: (done, total) => `${done} / ${total}`,
    progFocusMinsLabel: (mins) => `${mins} focus min`,
    progHealthWater: 'Water',
    progHealthWalk: 'Walking',
    progHealthSleep: 'Sleep',
    progHealthGym: 'Workout',
    progTasksLabel: 'Tasks',
    progHabitsLabel: 'Habits',
    shopTitle: 'Friends Shop',
    shopRuleHint: 'Each completed habit or task gives 10 points (removed if unchecked). Separate from monthly rewards & never resets.',
    shopBalanceLabel: 'Shop balance',
    shopPointsWord: 'pts',
    shopCatAnimals: 'Animals',
    shopCatHorses: 'Fantasy Horses',
    shopCatPrincesses: 'Legendary Princesses',
    shopRarityLegendary: 'Rare',
    shopEquipped: 'Active',
    shopEquipBtn: 'Equip',
    shopRemoveActive: 'Remove',
    shopBuyConfirmTitle: 'Confirm Purchase',
    shopBuyConfirmDesc: (price, remaining) =>
      `${price} points will be used to unlock this companion. You will have ${remaining} points left.`,
    shopNotEnoughPoints: (missing) =>
      `You need ${missing} more points to unlock this companion.`,
    shopConfirmBuyBtn: 'Confirm Buy',
    shopBoughtMsg: (name) => `Congrats! "${name}" is now unlocked.`,
    companionNames: {
      cat: 'Kitty',
      rabbit: 'Bunny',
      frog: 'Frog',
      dog: 'Puppy',
      ghost: 'Cute Ghost',
      jellyfish: 'Jellyfish',
      dragon: 'Baby Dragon',
      cloud_pony: 'Cloud Pony',
      star_unicorn: 'Star Unicorn',
      sky_pegasus: 'Sky Pegasus',
      moon_steed: 'Moon Steed',
      rainbow_alicorn: 'Rainbow Alicorn',
      star_princess: 'Pink Star Princess',
      moon_princess: 'Moon Legend Princess',
    },
    updateAvailableMsg: 'A new version is available',
    updateBtnLabel: 'Update',
  },
  tr: {
    appName: 'Günlük Planım',
    loadingApp: 'Günlük Planım yükleniyor…',
    loadingCloud:
      'Bulut verileriniz yükleniyor… Lütfen bu mesaj kaybolana kadar bekleyin.',
    saveError: 'Son değişiklik kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.',
    prev: 'Önceki',
    next: 'Sonraki',
    today: 'Bugün',
    back: 'Geri',
    save: 'Kaydet',
    saved: 'Kaydedildi ✓',
    close: 'Kapat',
    done: 'Tamam',
    add: 'Ekle',
    delete: 'Sil',
    undo: 'Geri al',
    logout: 'Çıkış yap',
    logoutTitle: 'Verileriniz hesabınızda güvende kalarak çıkış yapın',
    installBtn: 'Uygulamayı yükle',
    installTitle: 'Günlük Planım Kurulumu',
    installIOS: [
      'Safari alt çubuğunda Paylaş düğmesine dokunun.',
      'Ana Ekrana Ekle seçeneğini seçin.',
      'Uygulama otomatik bulut senkronizasyonu ile ana ekranınızda görünecektir.',
    ],
    installAndroid: [
      'Android Chrome tarayıcısında menüyü (⋮) açın.',
      'Uygulamayı yükle veya Ana ekrana ekle seçeneğine dokunun.',
      'Uygulama kendi simgesiyle yüklenecek ve verileriniz eşitlenecektir.',
    ],
    gotIt: 'Anladım',
    offlineToast: 'Çevrimdışı — Değişiklikler saklanıyor ve bağlantı gelince eşitlenecek',
    backupExport: 'Yedek al',
    backupImport: 'Yedek yükle',
    backupExported: 'Yedek indirildi.',
    backupExportFail: 'Yedek alınamadı.',
    backupInvalid: 'Geçersiz yedek dosyası.',
    backupRestored: 'Yedek bulut hesabınıza geri yüklendi.',
    backupRestoreFail: 'Yedek dosyası okunamadı.',
    tabs: {
      اليوم: 'Bugün',
      صحتي: 'Sağlık',
      ديني: 'İbadet',
      وقتي: 'Zamanım',
      فلوسي: 'Bütçe',
      يومياتي: 'Günlük',
      أهدافي: 'Hedefler',
      المكافآت: 'Ödüller',
      المراجعة: 'Özet',
    },
    heroSubtitle: 'Yüksek notlar, denge, sağlık ve özgüven',
    sayTitle: 'Günün nasıl geçti?',
    sayPlaceholder: 'Örn: Yürüdüm ve su içtim',
    sayPlaceholderDiary: 'Örn: Yürüdüm ve su içtim',
    sayOrganize: 'Düzenle',
    sayMarkHabits: 'Alışkanlıkları işaretle',
    micStart: '🎙 Sesli kaydet',
    micStop: 'Kaydı durdur',
    micHint: 'Sesle yazmak için klavye mikrofonunu kullanın.',
    micHintDiary: 'Sesle dikte burada kullanılamıyor. Klavye mikrofonunu kullanın.',
    habitsTitle: 'Günlük Alışkanlıklar',
    newHabitPlaceholder: 'Yeni alışkanlık',
    habitLabels: {
      ماء: 'Su',
      المشي: 'Yürüyüş',
      'ساعات النوم': 'Uyku',
    },
    topTasksTitle: 'Önemli 3 Görev',
    taskPlaceholder: (n) => `Görev ${n}`,
    yesterdayPlanTitle: 'Dünkü Planım',
    noYesterdayPlan: 'Dünden plan yok. Bu gece Günlük sekmesinden yazabilirsin.',
    streaksTitle: 'Seriler',
    consecutiveDays: 'gün üst üste',
    smallWinTitle: 'Bugünün küçük başarısı?',
    writeHere: 'Buraya yaz',
    waterTitle: 'Su',
    cupsOf8: '/ 8 bardak',
    litersOf2: '/ 2 L',
    dragGlassHint: '(Bardağa dokunup yukarı sürükle)',
    plusCup: '+ Bardak',
    plusHalfLiter: '+ 0.5 L şişe',
    walkTitle: 'Yürüyüş',
    stepsWord: 'adım',
    stepsExactPlaceholder: 'Veya tam adım sayısını yaz',
    walkDone: 'Yürüyüş hedefine ulaşıldı ✓',
    walkHint: 'Çubuğu kaydır, hedef 6.000 adım',
    gymTitle: 'Egzersiz süresi',
    minsPlaceholder: 'Veya dakika yaz',
    minuteUnit: 'dk',
    sleepTitle: 'Uyku',
    hoursPlaceholder: 'Veya saat yaz',
    sleptOnTime: 'Zamanında uyudum',
    mealsTitle: 'Bugünkü Öğünler',
    mealNames: {
      الفطور: 'Kahvaltı',
      الغداء: 'Öğle',
      العشاء: 'Akşam',
      سناك: 'Atıştırmalık',
    },
    mealPlaceholder: 'Ne yedin?',
    selfCareTitle: 'Kendime Zaman',
    selfCareItems: {
      'أخذت وقت لنفسي': 'Kendime zaman ayırdım',
      'قلت لنفسي كلام حلو': 'Kendime güzel sözler söyledim',
    },
    dialPrompt: 'Kadranı sürükle',
    sleepQuality: ['Kötü', 'Orta', 'İyi', 'Harika', 'Uzun uyku'],
    gymQuality: ['Hafif', 'Orta', 'İyi', 'Harika'],
    adhkarMorning: 'Sabah Zikirleri',
    adhkarEvening: 'Akşam Zikirleri',
    completedCheck: 'Tamamlandı ✓',
    tapToRead: 'Okumak için dokun',
    checklistTitle: 'Yapılacaklar',
    deenItems: {
      'd:fajr': 'Sabah namazı',
      'd:dhuhr': 'Öğle namazı',
      'd:asr': 'İkindi namazı',
      'd:maghrib': 'Akşam namazı',
      'd:isha': 'Yatsı namazı',
      'd:quran': '2 sayfa Kur’an okuma',
      'd:tahseen': 'Korunma duası',
    },
    gardenTitle: 'Çiçek Bahçesi',
    gardenCount: (b, total) => `${b} / ${total} açtı`,
    adhkarRemaining: (n) => `Kalan: ${n}`,
    adhkarDoneItem: '✓ Tamam',
    once: '1 kez',
    times: (n) => `${n} kez`,
    cancelComplete: 'Geri al',
    myTimeToday: 'Bugünkü Zamanım',
    myTimePlaceholder: 'Bugün zamanını nasıl geçiriyorsun?',
    durationPlaceholder: 'Süre',
    minutesLabel: 'dk',
    hoursLabel: 'saat',
    myTimeEmpty: 'İstediğin aktiviteyi ve süreyi ekle.',
    totalMyTime: 'Toplam Süre',
    plusHalfHour: '+ 30 dk',
    plusHour: '+ 1 saat',
    minusHalfHour: '− 30 dk',
    dailyGoalTitle: 'Günlük Hedef',
    hoursUnit: 'saat',
    thisWeekTotal: (n) => `Bu hafta: ${n} saat`,
    remainingMonthTitle: 'Bu Ay Kalan',
    moneySummary: (inc, exp, sav) =>
      `Gelir ${inc}, Gider ${exp}, Birikim ${sav}`,
    savingsGoalTitle: 'Birikim Hedefi',
    targetAmountPlaceholder: 'Hedef tutar',
    savingsProgress: (saved, left) => `Biriken ${saved}, kalan ${left}`,
    logAmountTitle: 'Tutar Ekle',
    txKinds: {مصروف: 'Gider', دخل: 'Gelir', ادخار: 'Birikim'},
    amountPlaceholder: 'Tutar',
    txNotePlaceholder: 'Açıklama',
    recordBtn: 'Kaydet',
    moodTitle: 'Ruh Halim',
    tomorrowPlanTitle: 'Yarının Planı',
    newGoalTitle: 'Yeni Hedef',
    writeGoalPlaceholder: 'Hedefini yaz',
    monthlyPointsTitle: 'Bu Ayki Puanlar',
    pointsFormula:
      'Her alışkanlık 10, görev 5, tam gün +20, egzersiz 10 puan. Her ay sıfırlanır.',
    rewardNames: {
      'اشتري شي بسيط احبه': 'Sevdiğim küçük bir şey al',
      'هدية صغيرة لنفسي': 'Kendime küçük bir hediye',
      'يوم دلال': 'Kendini şımartma günü',
      'هدية كبيرة لنفسي': 'Kendime büyük bir hediye',
    },
    rewardEarned: 'Hak ettin 🎉',
    rewardRemaining: (n) => `${n} puan kaldı`,
    weeklyReviewTitle: 'Haftalık Değerlendirme',
    weeklyChecks: {
      'راجعت دروسي': 'Derslerimi gözden geçirdim',
      'خططت للأسبوع الجاي': 'Gelecek haftayı planladım',
      'راجعت مصروفاتي': 'Harcamalarımı inceledim',
      'تابعت أهدافي': 'Hedeflerimi takip ettim',
    },
    lifeBalance: 'Ders / hayat dengesi',
    thisWeek: 'Bu Hafta',
    thisMonth: 'Bu Ay',
    reviewStats: {
      myTime: 'Zamanım',
      walkDays: 'Yürüyüş günü',
      gymDays: 'Egzersiz günü',
      water: 'Su',
      avgSleep: 'Ort. uyku',
      expenses: 'Giderler',
      liter: 'L',
      min: 'dk',
      hr: 'saat',
    },
    settingsTitle: 'Ayarlar',
    accountSection: 'Hesap',
    chooseAnimal: 'Karakter seç',
    animals: {
      cat: 'Kedi',
      sheep: 'Koyun',
      rabbit: 'Tavşan',
      bear: 'Ayı',
      panda: 'Panda',
      frog: 'Kurbağa',
    },
    chooseAccessory: 'Aksesuarlar',
    accessories: {
      none: 'Yok',
      glasses: 'Gözlük',
      flower_crown: 'Çiçek tacı',
      bow: 'Fiyonk',
      hat: 'Şapka',
      crown: 'Kraliçe tacı',
    },
    accessoryColorLabel: 'Aksesuar rengi',
    bgColorLabel: 'Arka plan rengi',
    languageSection: 'Dil',
    themeSection: 'Tema',
    themes: {
      pink: 'Pembe',
      lavender: 'Lavanta',
      peach: 'Şeftali',
      sea_breeze: 'Deniz Esintisi',
      pistachio: 'Fıstık',
      lemon: 'Limon',
      sakura: 'Sakura',
      clouds: 'Bulutlar',
      berry: 'Böğürtlen',
      mocha: 'Moka',
      mint: 'Nane',
      cotton_candy: 'Pamuk Şeker',
      green: 'Fıstık',
      yellow: 'Limon',
      blue: 'Deniz Esintisi',
      purple: 'Lavanta',
    },
    settingsSaved: 'Ayarlarınız kaydedildi.',
    logoutKeepData: 'Çıkış yaptığınızda verileriniz bulutta güvende kalır.',
    resetPasswordBtn: 'Şifreyi sıfırla',
    resetPasswordSent: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.',
    resetPasswordError: 'Bağlantı şu an gönderilemedi. Lütfen tekrar deneyin.',
    privacyTitle: 'Gizlilik Politikası',
    privacyIntro:
      'Gizliliğinize saygı duyuyoruz. Verileriniz yalnızca kişisel planlayıcınızı çalıştırmak ve cihazlarınız arasında eşitlemek için saklanır.',
    privacyItems: [
      {
        title: 'Hesap bilgileri',
        body: 'E-posta adresiniz ve hesap kimliğiniz yalnızca giriş yapmak ve verilerinizi diğer hesaplardan ayırmak için saklanır. Şifreler Firebase Authentication tarafından güvenle yönetilir.',
      },
      {
        title: 'Günlük planlayıcı kayıtları',
        body: 'Alışkanlıklar, görevler, su, yürüyüş, egzersiz, uyku, öğünler, öz bakım, ibadet listesi ve zikir tamamlanma durumu, Zamanım kayıtları, gelir/gider/birikim, ruh hali, günlük, yarın planı ve haftalık özet.',
      },
      {
        title: 'Hedefler ve tercihler',
        body: 'Kişisel hedefler, günlük süre hedefi, birikim hedefi, karakter, aksesuar, renkler, dil ve tema.',
      },
      {
        title: 'Çevrimdışı önbellek',
        body: 'Uygulamanın internet olmadan çalışabilmesi için tarayıcınızda geçici yerel önbellek kullanılır ve bağlantı geldiğinde otomatik eşitlenir.',
      },
      {
        title: 'Güvenlik ve izolasyon',
        body: 'Veritabanı kuralları yalnızca sizin hesabınızın kendi verilerini okumasına ve düzenlemesine izin verir; reklam takibi veya yapay zeka veri paylaşımı yoktur.',
      },
      {
        title: 'Kontrol sizde',
        body: 'İstediğiniz zaman yedek indirebilir veya geri yükleyebilir, güvenli çıkış yapabilir ve şifre sıfırlama bağlantısı isteyebilirsiniz. Hesabınızı ve tüm verilerinizi Hesap sayfasından kalıcı olarak silebilirsiniz.',
      },
    ],
    privacyFooter: 'Hesabınızın tamamen silinmesi için uygulama sahibiyle iletişime geçebilirsiniz.',
    deleteAccountBtn: 'Hesabı Sil',
    deleteAccountTitle: 'Hesabı Sil',
    deleteAccountConfirmMsg:
      'Emin misiniz? Hesabınız ve tüm verileriniz kalıcı olarak silinecek ve geri getirilemeyecektir.',
    deleteAccountPasswordLabel: 'Onaylamak için şifrenizi girin',
    deleteAccountPasswordPlaceholder: '••••••••',
    deleteAccountGoogleHint:
      'Kalıcı silme işleminden önce Google ile yeniden doğrulama istenecektir.',
    deleteAccountCancel: 'İptal',
    deleteAccountConfirmBtn: 'Kalıcı Olarak Sil',
    deleteAccountBusy: 'Siliniyor…',
    deleteAccountPasswordRequired: 'Onaylamak için lütfen şifrenizi girin.',
    deleteAccountWrongPassword: 'Şifre yanlış. Hesabınız silinmedi.',
    deleteAccountRecentLogin:
      'Oturum süresi doldu. Lütfen çıkış yapıp tekrar giriş yaparak yeniden deneyin.',
    deleteAccountPopupClosed:
      'Google doğrulama penceresi kapatıldı. Hesabınız silinmedi.',
    deleteAccountGenericError:
      'Hesap şu anda silinemedi. Bağlantınızı kontrol edip tekrar deneyin.',
    emailUnverifiedBanner:
      'E-posta adresiniz henüz doğrulanmadı. Hesabınızı güvence altına almak için gelen kutunuzdaki bağlantıya tıklayın.',
    emailVerifyResend: 'Doğrulama e-postasını tekrar gönder',
    emailVerifyRefresh: 'Durumu yenile',
    emailVerifySent: 'Doğrulama e-postası gönderildi.',
    emailVerifyError: 'Şu an gönderilemedi. Bir dakika sonra tekrar deneyin.',
    emailVerifiedBadge: 'E-posta doğrulandı ✓',
    navPlanner: 'Planlayıcı',
    navTimer: 'Zamanlayıcı',
    navMe: 'Ben',
    navProgress: 'Başarı',
    timerEmptyHint: 'Yakında… zamanlayıcı burada olacak.',
    progressEmptyHint: 'Yakında… başarı özetin burada olacak.',
    displayNameLabel: 'İsim',
    displayNamePlaceholder: 'Adını yaz',
    profileSaved: 'Profilin kaydedildi.',
    designCharTitle: 'Karakterini tasarla',
    randomizeBtn: 'Rastgele',
    genders: {girl: 'Kız', boy: 'Erkek'},
    designerTabs: {
      skin: 'Ten',
      eyes: 'Gözler',
      hair: 'Saç',
      outfit: 'Kıyafet',
      accessory: 'Aksesuar',
      bg: 'Arka plan',
    },
    eyeStyles: {
      sparkle: 'Parlak',
      round: 'Yuvarlak',
      sleepy: 'Uykulu',
      happy: 'Mutlu',
      cat: 'Kedi',
    },
    hairStyles: {
      short: 'Kısa',
      long: 'Uzun',
      wavy: 'Dalgalı',
      braids: 'Örgü',
      hijab: 'Başörtüsü',
    },
    outfitStyles: {
      cardigan: 'Hırka',
      hoodie: 'Kapüşonlu',
      dress: 'Elbise',
      sweater: 'Kazak',
      shirt: 'Gömlek',
      vest: 'Yelek',
    },
    pixelAccessories: {
      none: 'Yok',
      glasses: 'Gözlük',
      bow: 'Fiyonk',
      flower_crown: 'Çiçek tacı',
      headphones: 'Kulaklık',
      hat: 'Bere',
    },
    bgPatterns: {
      none: 'Düz',
      stars: 'Yıldız',
      dots: 'Nokta',
      hearts: 'Kalp',
    },
    colorLabel: 'Renk',
    patternLabel: 'Desen',
    timerFocusMode: 'Odak',
    timerBreakMode: '5 dk Mola',
    timerStart: 'Başla',
    timerPause: 'Duraklat',
    timerReset: 'Sıfırla',
    timerResume: 'Devam et',
    timerCustomLabel: 'Özel süre',
    timerCustomPlaceholder: 'Dk (1–180)',
    timerApply: 'Uygula',
    timerMinutesUnit: 'dk',
    timerTodayFocus: 'Bugünkü odak dakikası',
    timerBreakReadyMsg: 'Sonraki oturumdan önce 5 dakikalık tatlı bir mola ver.',
    timerFocusDoneMsgs: [
      'Harika! Sakin bir odak oturumunu tamamladın ✨',
      'Süpersin! Her odak dakikası seni hedefine yaklaştırır 🌸',
      'Seninle gurur duyuyorum! Derin bir nefes al ve dinlen ☁️',
      'Çok iyi iş! Düzenli çaba güzel sonuç verir 🎀',
    ],
    timerBreakDoneMsg: 'Mola bitti! Yeni bir odak oturumuna hazır mısın? 🌷',
    timerStudyingStatus: 'Derse odaklanıyor…',
    timerRestingStatus: 'Huzurlu mola zamanı',
    timerPausedStatus: 'Duraklatıldı ve dinleniyor',
    timerReadyStatus: 'Başlamaya hazır mısın?',
    timerSkipToBreak: 'Molaya geç',
    timerSkipToFocus: 'Odağa dön',
    timerSoundLabel: 'Ses',
    timerPresetLabel: 'Süre seç',
    moodLabels: {
      happy: 'Mutlu',
      sad: 'Üzgün',
      angry: 'Kızgın',
      anxious: 'Endişeli',
      scared: 'Korkmuş',
      embarrassed: 'Utangaç',
      bored: 'Sıkılmış',
      annoyed: 'Rahatsız',
    },
    habitAddNewBtn: 'Yeni alışkanlık',
    habitAddTitle: 'Yeni alışkanlık ekle',
    habitEditTitle: 'Alışkanlığı düzenle',
    habitNameLabel: 'Alışkanlık adı',
    habitNamePlaceholder: 'Örn: Kitap, Su, Yürüyüş',
    habitIconLabel: 'Simge',
    habitGoalLabel: 'Hedef (isteğe bağlı)',
    habitGoalHint: 'Evet/hayır için boş bırak veya 8 bardak / 6000 adım gibi bir sayı gir.',
    habitUnitLabel: 'Birim',
    habitUnitPlaceholder: 'bardak / adım / saat',
    habitUnitPresets: ['bardak', 'adım', 'saat', 'dk', 'sayfa', 'kez'],
    habitDeleteConfirmTitle: 'Alışkanlığı sil',
    habitDeleteConfirmMsg: (name) =>
      `"${name}" alışkanlığını silmek istediğinden emin misin? Önceki günlerin kayıtları silinmez.`,
    habitEditAria: 'Düzenle',
    habitDeleteAria: 'Sil',
    habitConfirmDeleteBtn: 'Evet, sil',
    habitNoGoalLabel: 'Sayısal hedef yok',
    progStreakTitle: 'Kesintisiz Gün Serisi',
    progStreakDays: 'gün',
    progBestStreak: 'En iyi',
    progStreakRuleHint: 'Görevlerin en az yarısı tamamlandığında o gün sayılır.',
    progChartTitle: 'Düzen Grafiği',
    progWeekly: 'Haftalık',
    progMonthly: 'Aylık',
    progCatDeen: 'İbadet',
    progCatHealth: 'Sağlık',
    progCatTasks: 'Görev',
    progCatStudy: 'Ders',
    progChartEmpty: 'Bu dönem için henüz kayıt yok.',
    progCalendarTitle: 'Aylık Ruh Hali Takvimi',
    progDayDetailsTitle: 'Gün Detayları',
    progDayEmpty: 'Bu gün için kayıtlı veri yok.',
    progNoMood: 'Ruh hali seçilmedi',
    progDoneCount: (done, total) => `${done} / ${total}`,
    progFocusMinsLabel: (mins) => `${mins} dk odak`,
    progHealthWater: 'Su',
    progHealthWalk: 'Yürüyüş',
    progHealthSleep: 'Uyku',
    progHealthGym: 'Egzersiz',
    progTasksLabel: 'Görevler',
    progHabitsLabel: 'Alışkanlıklar',
    shopTitle: 'Arkadaş Mağazası',
    shopRuleHint: 'Her tamamlanan alışkanlık veya görev 10 puan verir (geri alınırsa düşer). Aylık ödüllerden ayrıdır ve sıfırlanmaz.',
    shopBalanceLabel: 'Mağaza bakiyesi',
    shopPointsWord: 'puan',
    shopCatAnimals: 'Hayvanlar',
    shopCatHorses: 'Hayali Atlar',
    shopCatPrincesses: 'Efsanevi Prensesler',
    shopRarityLegendary: 'Nadir',
    shopEquipped: 'Seçili',
    shopEquipBtn: 'Seç',
    shopRemoveActive: 'Kaldır',
    shopBuyConfirmTitle: 'Satın Almayı Onayla',
    shopBuyConfirmDesc: (price, remaining) =>
      `Bu arkadaşı açmak için ${price} puan kullanılacak. ${remaining} puan kalacak.`,
    shopNotEnoughPoints: (missing) =>
      `Bu arkadaşı açmak için ${missing} puan daha gerekiyor.`,
    shopConfirmBuyBtn: 'Satın Al',
    shopBoughtMsg: (name) => `Tebrikler! "${name}" artık açık.`,
    companionNames: {
      cat: 'Kedi',
      rabbit: 'Tavşan',
      frog: 'Kurbağa',
      dog: 'Köpek',
      ghost: 'Sevimli Hayalet',
      jellyfish: 'Denizanası',
      dragon: 'Küçük Ejderha',
      cloud_pony: 'Bulut Tay',
      star_unicorn: 'Yıldız Tekboynuz',
      sky_pegasus: 'Gök Pegasus',
      moon_steed: 'Ay Atı',
      rainbow_alicorn: 'Gökkuşağı Atı',
      star_princess: 'Pembe Yıldız Prensesi',
      moon_princess: 'Efsanevi Ay Prensesi',
    },
    updateAvailableMsg: 'Yeni bir sürüm mevcut',
    updateBtnLabel: 'Güncelle',
  },
  es: {
    appName: 'Mi Plan Diario',
    loadingApp: 'Cargando Mi Plan Diario…',
    loadingCloud:
      'Cargando tus datos en la nube… Espera un momento por favor.',
    saveError: 'No se pudo guardar el último cambio. Revisa tu conexión e inténtalo de nuevo.',
    prev: 'Anterior',
    next: 'Siguiente',
    today: 'Hoy',
    back: 'Volver',
    save: 'Guardar',
    saved: 'Guardado ✓',
    close: 'Cerrar',
    done: 'Listo',
    add: 'Añadir',
    delete: 'Eliminar',
    undo: 'Deshacer',
    logout: 'Cerrar sesión',
    logoutTitle: 'Cerrar sesión manteniendo tus datos seguros en la nube',
    installBtn: 'Instalar app',
    installTitle: 'Instalar Mi Plan Diario',
    installIOS: [
      'Toca el botón Compartir en Safari.',
      'Selecciona Añadir a pantalla de inicio.',
      'La app aparecerá con sincronización automática en la nube.',
    ],
    installAndroid: [
      'Abre el menú (⋮) en Chrome en tu dispositivo Android.',
      'Pulsa Instalar aplicación o Añadir a pantalla de inicio.',
      'La app aparecerá con su icono y sincronizará tus datos automáticamente.',
    ],
    gotIt: 'Entendido',
    offlineToast: 'Sin conexión — Los cambios se guardan y sincronizarán al volver',
    backupExport: 'Exportar copia',
    backupImport: 'Importar copia',
    backupExported: 'Copia descargada.',
    backupExportFail: 'No se pudo exportar la copia.',
    backupInvalid: 'Archivo de copia inválido.',
    backupRestored: 'Copia restaurada en tu cuenta.',
    backupRestoreFail: 'No se pudo leer el archivo de copia.',
    tabs: {
      اليوم: 'Hoy',
      صحتي: 'Salud',
      ديني: 'Fe',
      وقتي: 'Mi tiempo',
      فلوسي: 'Finanzas',
      يومياتي: 'Diario',
      أهدافي: 'Metas',
      المكافآت: 'Premios',
      المراجعة: 'Resumen',
    },
    heroSubtitle: 'Buenas notas, equilibrio, salud y confianza',
    sayTitle: 'Cuéntame sobre tu día',
    sayPlaceholder: 'Ej.: Caminé y bebí agua',
    sayPlaceholderDiary: 'Ej.: Caminé y bebí agua',
    sayOrganize: 'Organizar',
    sayMarkHabits: 'Marcar hábitos',
    micStart: '🎙 Grabar voz',
    micStop: 'Detener',
    micHint: 'Usa el micrófono del teclado para dictar.',
    micHintDiary: 'El dictado no está disponible aquí. Usa el micrófono del teclado.',
    habitsTitle: 'Hábitos de hoy',
    newHabitPlaceholder: 'Nuevo hábito',
    habitLabels: {
      ماء: 'Agua',
      المشي: 'Caminar',
      'ساعات النوم': 'Sueño',
    },
    topTasksTitle: '3 tareas clave',
    taskPlaceholder: (n) => `Tarea ${n}`,
    yesterdayPlanTitle: 'Plan de ayer',
    noYesterdayPlan: 'Sin plan de ayer. Escríbelo esta noche en Diario.',
    streaksTitle: 'Tus rachas',
    consecutiveDays: 'días seguidos',
    smallWinTitle: '¿Pequeño logro hoy?',
    writeHere: 'Escríbelo aquí',
    waterTitle: 'Agua',
    cupsOf8: 'de 8 vasos',
    litersOf2: 'de 2 L',
    dragGlassHint: '(Toca y desliza el vaso hacia arriba)',
    plusCup: '+ Vaso',
    plusHalfLiter: '+ Botella 0.5 L',
    walkTitle: 'Caminar',
    stepsWord: 'pasos',
    stepsExactPlaceholder: 'O escribe los pasos exactos',
    walkDone: 'Meta de pasos cumplida ✓',
    walkHint: 'Desliza la barra, meta 6,000 pasos',
    gymTitle: 'Minutos de ejercicio',
    minsPlaceholder: 'O escribe los minutos',
    minuteUnit: 'min',
    sleepTitle: 'Sueño',
    hoursPlaceholder: 'O escribe las horas',
    sleptOnTime: 'Dormí a buena hora',
    mealsTitle: 'Comidas de hoy',
    mealNames: {
      الفطور: 'Desayuno',
      الغداء: 'Almuerzo',
      العشاء: 'Cena',
      سناك: 'Merienda',
    },
    mealPlaceholder: '¿Qué comiste?',
    selfCareTitle: 'Autocuidado',
    selfCareItems: {
      'أخذت وقت لنفسي': 'Tomé tiempo para mí',
      'قلت لنفسي كلام حلو': 'Me dije palabras bonitas',
    },
    dialPrompt: 'Desliza el control',
    sleepQuality: ['Bajo', 'Regular', 'Bien', 'Excelente', 'Sueño largo'],
    gymQuality: ['Suave', 'Regular', 'Bien', 'Excelente'],
    adhkarMorning: 'Adhkar de la mañana',
    adhkarEvening: 'Adhkar de la tarde',
    completedCheck: 'Completado ✓',
    tapToRead: 'Toca para leer',
    checklistTitle: 'Lista diaria',
    deenItems: {
      'd:fajr': 'Fajr',
      'd:dhuhr': 'Dhuhr',
      'd:asr': 'Asr',
      'd:maghrib': 'Maghrib',
      'd:isha': 'Isha',
      'd:quran': 'Leer 2 páginas del Corán',
      'd:tahseen': 'Protección (Tahseen)',
    },
    gardenTitle: 'Jardín de flores',
    gardenCount: (b, total) => `${b} de ${total} florecidas`,
    adhkarRemaining: (n) => `Restantes: ${n}`,
    adhkarDoneItem: '✓ Hecho',
    once: 'Una vez',
    times: (n) => `${n} veces`,
    cancelComplete: 'Desmarcar',
    myTimeToday: 'Mi tiempo hoy',
    myTimePlaceholder: '¿En qué dedicas tu tiempo hoy?',
    durationPlaceholder: 'Duración',
    minutesLabel: 'min',
    hoursLabel: 'h',
    myTimeEmpty: 'Escribe cualquier actividad y su duración.',
    totalMyTime: 'Tiempo total',
    plusHalfHour: '+ 30 min',
    plusHour: '+ 1 h',
    minusHalfHour: '− 30 min',
    dailyGoalTitle: 'Meta diaria',
    hoursUnit: 'h',
    thisWeekTotal: (n) => `Esta semana: ${n} h`,
    remainingMonthTitle: 'Disponible este mes',
    moneySummary: (inc, exp, sav) =>
      `Ingresos ${inc}, Gastos ${exp}, Ahorro ${sav}`,
    savingsGoalTitle: 'Meta de ahorro',
    targetAmountPlaceholder: 'Monto objetivo',
    savingsProgress: (saved, left) => `Ahorrado ${saved}, falta ${left}`,
    logAmountTitle: 'Registrar monto',
    txKinds: {مصروف: 'Gasto', دخل: 'Ingreso', ادخار: 'Ahorro'},
    amountPlaceholder: 'Monto',
    txNotePlaceholder: '¿En qué?',
    recordBtn: 'Guardar',
    moodTitle: 'Estado de ánimo',
    tomorrowPlanTitle: 'Plan de mañana',
    newGoalTitle: 'Nueva meta',
    writeGoalPlaceholder: 'Escribe la meta',
    monthlyPointsTitle: 'Puntos del mes',
    pointsFormula:
      '10 por hábito, 5 por tarea, +20 por día completo, 10 por ejercicio. Se reinicia cada mes.',
    rewardNames: {
      'اشتري شي بسيط احبه': 'Comprar algo pequeño que me guste',
      'هدية صغيرة لنفسي': 'Un pequeño regalo para mí',
      'يوم دلال': 'Día de mimos',
      'هدية كبيرة لنفسي': 'Un gran regalo para mí',
    },
    rewardEarned: '¡Lo lograste! 🎉',
    rewardRemaining: (n) => `Faltan ${n} puntos`,
    weeklyReviewTitle: 'Revisión semanal',
    weeklyChecks: {
      'راجعت دروسي': 'Repasé mis lecciones',
      'خططت للأسبوع الجاي': 'Planifiqué la próxima semana',
      'راجعت مصروفاتي': 'Revisé mis gastos',
      'تابعت أهدافي': 'Seguí mis metas',
    },
    lifeBalance: 'Equilibrio estudio / vida',
    thisWeek: 'Esta semana',
    thisMonth: 'Este mes',
    reviewStats: {
      myTime: 'Mi tiempo',
      walkDays: 'Días caminando',
      gymDays: 'Días de ejercicio',
      water: 'Agua',
      avgSleep: 'Sueño prom.',
      expenses: 'Gastos',
      liter: 'L',
      min: 'min',
      hr: 'h',
    },
    settingsTitle: 'Ajustes',
    accountSection: 'Cuenta',
    chooseAnimal: 'Elige tu personaje',
    animals: {
      cat: 'Gato',
      sheep: 'Oveja',
      rabbit: 'Conejo',
      bear: 'Oso',
      panda: 'Panda',
      frog: 'Rana',
    },
    chooseAccessory: 'Accesorios',
    accessories: {
      none: 'Ninguno',
      glasses: 'Gafas',
      flower_crown: 'Corona de flores',
      bow: 'Lazo',
      hat: 'Sombrero',
      crown: 'Corona real',
    },
    accessoryColorLabel: 'Color del accesorio',
    bgColorLabel: 'Color de fondo',
    languageSection: 'Idioma',
    themeSection: 'Tema',
    themes: {
      pink: 'Rosa',
      lavender: 'Lavanda',
      peach: 'Durazno',
      sea_breeze: 'Brisa Marina',
      pistachio: 'Pistacho',
      lemon: 'Limón',
      sakura: 'Sakura',
      clouds: 'Nubes',
      berry: 'Frutos Rojos',
      mocha: 'Moca',
      mint: 'Menta',
      cotton_candy: 'Algodón',
      green: 'Pistacho',
      yellow: 'Limón',
      blue: 'Brisa Marina',
      purple: 'Lavanda',
    },
    settingsSaved: 'Tus ajustes se guardaron correctamente.',
    logoutKeepData: 'Tus datos seguirán seguros en tu cuenta en la nube.',
    resetPasswordBtn: 'Restablecer contraseña',
    resetPasswordSent: 'Se envió un enlace para restablecer la contraseña a tu correo.',
    resetPasswordError: 'No se pudo enviar el enlace ahora. Inténtalo de nuevo.',
    privacyTitle: 'Política de Privacidad',
    privacyIntro:
      'Respetamos tu privacidad. Tus datos se guardan únicamente para sincronizar tu agenda personal y nunca se venden ni se comparten con anunciantes.',
    privacyItems: [
      {
        title: 'Datos de cuenta',
        body: 'Guardamos tu correo electrónico y tu ID de cuenta solo para iniciar sesión y aislar tus datos. Las contraseñas las gestiona Firebase Authentication y nunca se almacenan en la base de datos.',
      },
      {
        title: 'Registros diarios',
        body: 'Hábitos, tareas, agua, caminata, ejercicio, sueño, comidas, autocuidado, lista de fe y estado de adhkar, registros de Mi tiempo, ingresos/gastos/ahorro, estado de ánimo, diario, plan de mañana y revisiones semanales.',
      },
      {
        title: 'Metas y preferencias',
        body: 'Metas personales, meta diaria de horas, meta de ahorro, personaje, accesorios, colores, idioma y tema.',
      },
      {
        title: 'Caché sin conexión',
        body: 'Tu navegador guarda una copia local temporal para que la app funcione sin conexión y sincronice al reconectarte.',
      },
      {
        title: 'Seguridad y aislamiento',
        body: 'Las reglas de la base de datos solo permiten leer o editar tus propios datos y bloquean a cualquier otra persona. No hay rastreadores publicitarios ni IA leyendo tu diario.',
      },
      {
        title: 'Tu control',
        body: 'Puedes exportar o restaurar copias de seguridad en cualquier momento, cerrar sesión o pedir un enlace para cambiar tu contraseña desde Ajustes. También puedes eliminar tu cuenta y todos tus datos de forma permanente desde la página de Cuenta.',
      },
    ],
    privacyFooter: 'Para eliminar tu cuenta por completo, contacta a la responsable de la app.',
    deleteAccountBtn: 'Eliminar cuenta',
    deleteAccountTitle: 'Eliminar cuenta',
    deleteAccountConfirmMsg:
      '¿Estás segura? Tu cuenta y todos tus datos se eliminarán permanentemente y no se podrán recuperar.',
    deleteAccountPasswordLabel: 'Introduce tu contraseña para confirmar',
    deleteAccountPasswordPlaceholder: '••••••••',
    deleteAccountGoogleHint:
      'Se te pedirá volver a verificar tu cuenta de Google antes de eliminarla.',
    deleteAccountCancel: 'Cancelar',
    deleteAccountConfirmBtn: 'Eliminar definitivamente',
    deleteAccountBusy: 'Eliminando…',
    deleteAccountPasswordRequired: 'Introduce tu contraseña para confirmar.',
    deleteAccountWrongPassword:
      'Contraseña incorrecta. No se eliminó tu cuenta.',
    deleteAccountRecentLogin:
      'Tu sesión expiró. Cierra sesión, vuelve a entrar e inténtalo de nuevo.',
    deleteAccountPopupClosed:
      'Se canceló la verificación de Google. No se eliminó tu cuenta.',
    deleteAccountGenericError:
      'No se pudo eliminar la cuenta ahora. Revisa tu conexión e inténtalo de nuevo.',
    emailUnverifiedBanner:
      'Tu correo aún no está verificado. Abre el enlace de verificación en tu bandeja para proteger tu cuenta.',
    emailVerifyResend: 'Reenviar correo de verificación',
    emailVerifyRefresh: 'Actualizar estado',
    emailVerifySent: 'Correo de verificación enviado.',
    emailVerifyError: 'No se pudo enviar ahora. Inténtalo de nuevo en un minuto.',
    emailVerifiedBadge: 'Correo verificado ✓',
    navPlanner: 'Agenda',
    navTimer: 'Temporizador',
    navMe: 'Yo',
    navProgress: 'Logros',
    timerEmptyHint: 'Próximamente… tu temporizador aparecerá aquí.',
    progressEmptyHint: 'Próximamente… tu resumen de logros aparecerá aquí.',
    displayNameLabel: 'Nombre',
    displayNamePlaceholder: 'Escribe tu nombre',
    profileSaved: 'Tu perfil se guardó correctamente.',
    designCharTitle: 'Diseña tu personaje',
    randomizeBtn: 'Aleatorio',
    genders: {girl: 'Chica', boy: 'Chico'},
    designerTabs: {
      skin: 'Piel',
      eyes: 'Ojos',
      hair: 'Cabello',
      outfit: 'Ropa',
      accessory: 'Accesorio',
      bg: 'Fondo',
    },
    eyeStyles: {
      sparkle: 'Brillantes',
      round: 'Grandes',
      sleepy: 'Soñolientos',
      happy: 'Felices',
      cat: 'Gato',
    },
    hairStyles: {
      short: 'Corto',
      long: 'Largo',
      wavy: 'Ondulado',
      braids: 'Trenzas',
      hijab: 'Hiyab',
    },
    outfitStyles: {
      cardigan: 'Cárdigan',
      hoodie: 'Sudadera',
      dress: 'Vestido',
      sweater: 'Suéter',
      shirt: 'Camisa',
      vest: 'Chaleco',
    },
    pixelAccessories: {
      none: 'Ninguno',
      glasses: 'Gafas',
      bow: 'Lazo',
      flower_crown: 'Corona floral',
      headphones: 'Auriculares',
      hat: 'Boina',
    },
    bgPatterns: {
      none: 'Liso',
      stars: 'Estrellas',
      dots: 'Puntos',
      hearts: 'Corazones',
    },
    colorLabel: 'Color',
    patternLabel: 'Patrón',
    timerFocusMode: 'Enfoque',
    timerBreakMode: 'Descanso 5 min',
    timerStart: 'Iniciar',
    timerPause: 'Pausar',
    timerReset: 'Reiniciar',
    timerResume: 'Continuar',
    timerCustomLabel: 'Tiempo propio',
    timerCustomPlaceholder: 'Min (1–180)',
    timerApply: 'Aplicar',
    timerMinutesUnit: 'min',
    timerTodayFocus: 'Minutos de enfoque hoy',
    timerBreakReadyMsg: 'Toma un descanso suave de 5 minutos antes de seguir.',
    timerFocusDoneMsgs: [
      '¡Muy bien! Completaste una sesión tranquila de enfoque ✨',
      '¡Genial! Cada minuto concentrada te acerca a tu meta 🌸',
      '¡Orgullosa de ti! Respira hondo y descansa un poco ☁️',
      '¡Buen trabajo! La constancia suave da grandes frutos 🎀',
    ],
    timerBreakDoneMsg: '¡Terminó el descanso! ¿Lista para enfocarte otra vez? 🌷',
    timerStudyingStatus: 'Concentrada estudiando…',
    timerRestingStatus: 'Momento de descanso',
    timerPausedStatus: 'En pausa y descansando',
    timerReadyStatus: '¿Lista para empezar?',
    timerSkipToBreak: 'Ir al descanso',
    timerSkipToFocus: 'Volver al enfoque',
    timerSoundLabel: 'Sonido',
    timerPresetLabel: 'Elige la duración',
    moodLabels: {
      happy: 'Feliz',
      sad: 'Triste',
      angry: 'Enojada',
      anxious: 'Ansiosa',
      scared: 'Asustada',
      embarrassed: 'Avergonzada',
      bored: 'Aburrida',
      annoyed: 'Molesta',
    },
    habitAddNewBtn: 'Nuevo hábito',
    habitAddTitle: 'Añadir hábito nuevo',
    habitEditTitle: 'Editar hábito',
    habitNameLabel: 'Nombre del hábito',
    habitNamePlaceholder: 'Ej.: Leer, Agua, Caminar',
    habitIconLabel: 'Icono',
    habitGoalLabel: 'Meta (opcional)',
    habitGoalHint: 'Déjalo vacío para marcar sí/no, o escribe un número como 8 vasos o 6000 pasos.',
    habitUnitLabel: 'Unidad',
    habitUnitPlaceholder: 'vasos / pasos / horas',
    habitUnitPresets: ['vasos', 'pasos', 'horas', 'min', 'páginas', 'veces'],
    habitDeleteConfirmTitle: 'Eliminar hábito',
    habitDeleteConfirmMsg: (name) =>
      `¿Segura que quieres eliminar «${name}»? No se borrarán los registros de días anteriores.`,
    habitEditAria: 'Editar',
    habitDeleteAria: 'Eliminar',
    habitConfirmDeleteBtn: 'Sí, eliminar',
    habitNoGoalLabel: 'Sin meta numérica',
    progStreakTitle: 'Racha de Días',
    progStreakDays: 'días',
    progBestStreak: 'Mejor',
    progStreakRuleHint: 'Un día cuenta cuando completas al menos la mitad de sus metas.',
    progChartTitle: 'Gráfico de Constancia',
    progWeekly: 'Semanal',
    progMonthly: 'Mensual',
    progCatDeen: 'Fe',
    progCatHealth: 'Salud',
    progCatTasks: 'Tareas',
    progCatStudy: 'Estudio',
    progChartEmpty: 'Aún no hay datos guardados en este periodo.',
    progCalendarTitle: 'Calendario Mensual de Ánimo',
    progDayDetailsTitle: 'Detalles del Día',
    progDayEmpty: 'No hay datos registrados para este día.',
    progNoMood: 'Sin ánimo registrado',
    progDoneCount: (done, total) => `${done} / ${total}`,
    progFocusMinsLabel: (mins) => `${mins} min enfoque`,
    progHealthWater: 'Agua',
    progHealthWalk: 'Caminata',
    progHealthSleep: 'Sueño',
    progHealthGym: 'Ejercicio',
    progTasksLabel: 'Tareas',
    progHabitsLabel: 'Hábitos',
    shopTitle: 'Tienda de Amigos',
    shopRuleHint: 'Cada hábito o tarea completada da 10 puntos (se restan si se desmarca). Saldo separado y nunca se reinicia.',
    shopBalanceLabel: 'Saldo de tienda',
    shopPointsWord: 'pts',
    shopCatAnimals: 'Animales',
    shopCatHorses: 'Caballos Mágicos',
    shopCatPrincesses: 'Princesas Legendarias',
    shopRarityLegendary: 'Rara',
    shopEquipped: 'Activo',
    shopEquipBtn: 'Elegir',
    shopRemoveActive: 'Quitar',
    shopBuyConfirmTitle: 'Confirmar compra',
    shopBuyConfirmDesc: (price, remaining) =>
      `Se usarán ${price} puntos para desbloquear este amigo. Te quedarán ${remaining} puntos.`,
    shopNotEnoughPoints: (missing) =>
      `Te faltan ${missing} puntos para desbloquear este amigo.`,
    shopConfirmBuyBtn: 'Confirmar',
    shopBoughtMsg: (name) => `¡Felicidades! "${name}" desbloqueado.`,
    companionNames: {
      cat: 'Gatito',
      rabbit: 'Conejo',
      frog: 'Rana',
      dog: 'Perrito',
      ghost: 'Fantasma',
      jellyfish: 'Medusa',
      dragon: 'Dragón bebé',
      cloud_pony: 'Poni Nube',
      star_unicorn: 'Unicornio Estelar',
      sky_pegasus: 'Pegaso Celeste',
      moon_steed: 'Corcel Lunar',
      rainbow_alicorn: 'Alicornio Iris',
      star_princess: 'Princesa Estrella Rosa',
      moon_princess: 'Princesa Lunar',
    },
    updateAvailableMsg: 'Hay una nueva versión disponible',
    updateBtnLabel: 'Actualizar',
  },
};
