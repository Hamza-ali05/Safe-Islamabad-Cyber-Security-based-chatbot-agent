export type UiLang = 'en' | 'ur' | 'roman'

export const INTRO: Record<UiLang, string> = {
  en: `Assalam-o-Alaikum. I'm SAFE-ISB, an automated assistant that helps people in Islamabad deal with cyber harassment and cyber crime, such as blackmail, fake profiles, hacked accounts, leaked photos, threats or online fraud.

You can write to me in English, اردو or Roman Urdu. Tell me what happened in your own words. You don't need to share more than you're comfortable with.

I'll help you understand how serious it is, what to do first, and, if needed, how to contact the NCCIA.

Please remember: I'm an automated tool, not a lawyer, police officer or counsellor. If you are in immediate danger, call Rescue 1122 or Police 15 now.

You are not alone, and this is not your fault.`,
  ur: `السلام علیکم۔ میں SAFE-ISB ہوں، ایک خودکار معاون جو اسلام آباد میں سائبر ہراساں کرنے اور سائبر جرائم جیسے بلیک میل، جعلی پروفائل، ہیک اکاؤنٹ، لیک تصاویر، دھمکیاں یا آن لائن فراڈ میں مدد کرتا ہے۔

آپ انگریزی، اردو یا رومن اردو میں لکھ سکتے ہیں۔ جو ہوا اپنے الفاظ میں بتائیں۔ جتنا آپ چاہیں اتنا ہی بتائیں۔

میں سمجھانے میں مدد کروں گا کہ معاملہ کتنا سنگین ہے، پہلے کیا کریں، اور ضرورت ہو تو NCCIA سے رابطہ کیسے۔

یاد رکھیں: میں خودکار آلہ ہوں، وکیل، پولیس یا مشیر نہیں۔ فوری خطرے میں Rescue 1122 یا Police 15 پر کال کریں۔

آپ اکیلے نہیں، اور یہ آپ کا قصور نہیں۔`,
  roman: `Assalam-o-Alaikum. Main SAFE-ISB hoon, ek automated assistant jo Islamabad mein cyber harassment aur cyber crime — blackmail, fake profiles, hacked accounts, leaked photos, threats ya online fraud — mein madad karta hai.

Aap English, Urdu ya Roman Urdu mein likh sakte ho. Jo hua apne alfaaz mein batao. Jitna comfortable ho utna share karo.

Main help karunga samajhne mein ke masla kitna serious hai, pehle kya karein, aur zarurat ho to NCCIA se rabta kaise karein.

Yaad rakhein: main automated tool hoon, lawyer, police ya counsellor nahi. Immediate danger mein Rescue 1122 ya Police 15 call karein.

Aap akelay nahi ho, aur yeh aapka qasoor nahi.`,
}

export const CHIPS: Record<UiLang, string[]> = {
  en: ['Someone is blackmailing me', 'My account was hacked', 'Fake profile with my photos', "I'm being threatened online"],
  ur: ['کوئی مجھے بلیک میل کر رہا ہے', 'میرا اکاؤنٹ ہیک ہو گیا', 'میری تصاویر سے جعلی پروفائل', 'آن لائن دھمکیاں مل رہی ہیں'],
  roman: ['Koi mujhe blackmail kar raha hai', 'Mera account hack ho gaya', 'Meri photos se fake profile', 'Online dhamkiyan mil rahi hain'],
}

const STRINGS = {
  en: {
    appName: 'SAFE-ISB',
    tagline: 'Calm guidance for cyber harassment in Islamabad',
    openDashboard: 'Open Dashboard',
    disclaimer: 'This is an automated guidance tool. It is not a lawyer, police officer or therapist.',
    engineReady: 'API key configured',
    engineNotReady: 'API key not set — tap to set up',
    quickExit: 'Quick Exit',
    getHelpNow: 'Get help now',
    send: 'Send',
    placeholder: 'Tell me what happened…',
    clear: 'Clear conversation',
    saveChecklist: 'Save evidence checklist',
    settings: 'Settings',
    language: 'Language',
    auto: 'Auto-detect',
    provider: 'Provider',
    model: 'Model',
    fontSize: 'Large text',
    history: 'Save chat history',
    discreet: 'Discreet mode',
    deleteAll: 'Delete all local data',
    darkMode: 'Dark mode',
    contacts: 'Get help',
    copy: 'Copy',
    openPortal: 'Open complaint portal',
    staleWarning: 'Some contact details may be outdated. Please verify before relying on them.',
    notesTitle: 'Notes',
    notesBody: 'A quiet place to jot thoughts. Press Esc twice again or use the app menu to return.',
    wizardWelcome: 'Welcome to SAFE-ISB',
    wizardLang: 'Choose your language',
    anthropicRequired: 'Enter your Anthropic API key',
    anthropicWarning: 'Chat messages are sent to Anthropic over the internet. Use your own paid API key. It is stored only on this device.',
    anthropicOptIn: 'I understand my messages will be sent to Anthropic over the internet.',
    anthropicKey: 'Anthropic API key',
    saveApiKey: 'Save API key',
    privacyTitle: 'Privacy and limits',
    privacyBody: 'SAFE-ISB uses Anthropic Claude for chat replies. It is not an emergency service, lawyer or therapist. Chat history is off unless you turn it on. In danger, call 1122 or 15.',
    iUnderstand: 'I understand',
    continue: 'Continue',
    cancel: 'Cancel',
    trustedContact: 'Message my trusted person',
    trustedHint: 'Optional. Opens SMS/WhatsApp with a short message. Nothing is sent automatically.',
    updateContacts: 'Update contacts from file',
    riskLevel: 'Risk level',
    tierLow: 'Low',
    tierModerate: 'Moderate',
    tierHigh: 'High',
    tierCrisis: 'Crisis',
  },
  ur: {
    appName: 'SAFE-ISB',
    tagline: 'اسلام آباد میں سائبر ہراساں کے لیے پرسکون رہنمائی',
    openDashboard: 'ڈیش بورڈ کھولیں',
    disclaimer: 'یہ خودکار رہنمائی کا آلہ ہے۔ وکیل، پولیس یا معالج نہیں۔',
    engineReady: 'API کلید محفوظ ہے',
    engineNotReady: 'API کلید نہیں — سیٹ اپ کے لیے دبائیں',
    quickExit: 'فوری خروج',
    getHelpNow: 'ابھی مدد لیں',
    send: 'بھیجیں',
    placeholder: 'بتائیں کیا ہوا…',
    clear: 'بات چیت صاف کریں',
    saveChecklist: 'ثبوت چیک لسٹ محفوظ کریں',
    settings: 'ترتیبات',
    language: 'زبان',
    auto: 'خودکار',
    provider: 'فراہم کنندہ',
    model: 'ماڈل',
    fontSize: 'بڑا متن',
    history: 'چیٹ محفوظ رکھیں',
    discreet: 'پوشیدہ موڈ',
    deleteAll: 'تمام مقامی ڈیٹا حذف',
    darkMode: 'ڈارک موڈ',
    contacts: 'مدد حاصل کریں',
    copy: 'کاپی',
    openPortal: 'شکایت پورٹل کھولیں',
    staleWarning: 'کچھ رابطے پرانے ہو سکتے ہیں۔ استعمال سے پہلے تصدیق کریں۔',
    notesTitle: 'نوٹس',
    notesBody: 'پرسکون جگہ۔ واپسی کے لیے Esc دوبارہ دبائیں۔',
    wizardWelcome: 'SAFE-ISB میں خوش آمدید',
    wizardLang: 'زبان منتخب کریں',
    anthropicRequired: 'اپنی Anthropic API کلید درج کریں',
    anthropicWarning: 'چیٹ پیغامات انٹرنیٹ پر Anthropic کو بھیجے جاتے ہیں۔ اپنی ادائیگی والی کلید استعمال کریں۔ یہ صرف اس آلہ پر محفوظ ہوتی ہے۔',
    anthropicOptIn: 'میں سمجھتا/سمجھتی ہوں کہ میرے پیغامات Anthropic کو انٹرنیٹ پر بھیجے جائیں گے۔',
    anthropicKey: 'Anthropic API کلید',
    saveApiKey: 'API کلید محفوظ کریں',
    privacyTitle: 'رازداری اور حدود',
    privacyBody: 'SAFE-ISB چیٹ کے لیے Anthropic Claude استعمال کرتا ہے۔ ایمرجنسی سروس نہیں۔ خطرے میں 1122 یا 15۔',
    iUnderstand: 'میں سمجھ گیا/گئی',
    continue: 'آگے',
    cancel: 'منسوخ',
    trustedContact: 'بھروسے مند شخص کو پیغام',
    trustedHint: 'اختیاری۔ SMS/WhatsApp کھلتا ہے۔ خودبخود نہیں بھیجتا۔',
    updateContacts: 'فائل سے رابطے اپڈیٹ',
    riskLevel: 'خطرے کی سطح',
    tierLow: 'کم',
    tierModerate: 'درمیانی',
    tierHigh: 'زیادہ',
    tierCrisis: 'بحرانی',
  },
  roman: {
    appName: 'SAFE-ISB',
    tagline: 'Islamabad mein cyber harassment ke liye calm guidance',
    openDashboard: 'Open Dashboard',
    disclaimer: 'Yeh automated guidance tool hai. Lawyer, police ya therapist nahi.',
    engineReady: 'API key configure ho gayi',
    engineNotReady: 'API key nahi — setup ke liye dabayein',
    quickExit: 'Quick Exit',
    getHelpNow: 'Abhi madad lo',
    send: 'Bhejo',
    placeholder: 'Batao kya hua…',
    clear: 'Conversation clear karo',
    saveChecklist: 'Evidence checklist save',
    settings: 'Settings',
    language: 'Language',
    auto: 'Auto-detect',
    provider: 'Provider',
    model: 'Model',
    fontSize: 'Bara text',
    history: 'Chat history save',
    discreet: 'Discreet mode',
    deleteAll: 'Saara local data delete',
    darkMode: 'Dark mode',
    contacts: 'Madad hasil karein',
    copy: 'Copy',
    openPortal: 'Complaint portal kholo',
    staleWarning: 'Kuch contacts outdated ho sakte hain. Verify karein.',
    notesTitle: 'Notes',
    notesBody: 'Quiet jagah. Wapas aane ke liye Esc dobara dabayein.',
    wizardWelcome: 'SAFE-ISB mein khush aamdeed',
    wizardLang: 'Language choose karein',
    anthropicRequired: 'Apni Anthropic API key enter karein',
    anthropicWarning: 'Chat messages internet par Anthropic ko jate hain. Apni paid API key use karein. Sirf is device par store hoti hai.',
    anthropicOptIn: 'Main samajhta/samajhti hun ke mere messages Anthropic ko internet par bheje jayenge.',
    anthropicKey: 'Anthropic API key',
    saveApiKey: 'API key save karein',
    privacyTitle: 'Privacy aur limits',
    privacyBody: 'SAFE-ISB chat ke liye Anthropic Claude use karta hai. Emergency service nahi. Danger mein 1122 ya 15.',
    iUnderstand: 'Main samajh gaya/gayi',
    continue: 'Aage',
    cancel: 'Cancel',
    trustedContact: 'Trusted person ko message',
    trustedHint: 'Optional. SMS/WhatsApp khulta hai. Auto-send nahi.',
    updateContacts: 'File se contacts update',
    riskLevel: 'Risk level',
    tierLow: 'Low',
    tierModerate: 'Moderate',
    tierHigh: 'High',
    tierCrisis: 'Crisis',
  },
} as const

export type StringKey = keyof typeof STRINGS.en

export function t(lang: UiLang, key: StringKey): string {
  return STRINGS[lang][key]
}

export function isRtl(lang: string): boolean {
  return lang === 'ur'
}

export const EVIDENCE_CHECKLIST = `SAFE-ISB Evidence Checklist
============================
1. Take screenshots that show username, URL, date and time.
2. Save links to posts, profiles and messages.
3. Do NOT delete chats or posts (they may be evidence).
4. Do not confront or retaliate against the harasser.
5. Keep original files and backups in a safe place.
6. Note dates, times and what happened in your own words.
7. If images are involved, keep originals; do not edit them.
8. When ready, report via platform tools and/or NCCIA (see in-app contacts).

This checklist is general guidance only. Not legal advice.
`
