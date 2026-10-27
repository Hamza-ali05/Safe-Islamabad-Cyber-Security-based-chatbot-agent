"""Pre-written, human-reviewed responses. Used for crisis, tier fallbacks and notices.
Contact tokens ([[CONTACTS:X]]) are replaced by verified cards from contacts.json."""

CRISIS = {
"en": """I'm really sorry you're in so much pain. You are not alone, and this is not your fault. Please reach out to someone you trust right now, even if they just sit with you. If you are in danger, call Rescue 1122 or Police 15.

[[CONTACTS:EMERGENCY]]

I'm here and I'd like to keep talking with you. Do you feel safe right now?""",
"ur": """مجھے بہت افسوس ہے کہ آپ اتنی تکلیف میں ہیں۔ آپ اکیلے نہیں ہیں، اور اس میں آپ کا کوئی قصور نہیں۔ براہِ کرم ابھی کسی ایسے شخص سے رابطہ کریں جس پر آپ بھروسا کرتے ہیں، چاہے وہ صرف آپ کے پاس بیٹھ جائے۔ اگر آپ کو کوئی خطرہ ہے تو ریسکیو 1122 یا پولیس 15 پر کال کریں۔

[[CONTACTS:EMERGENCY]]

میں یہیں ہوں اور آپ سے بات جاری رکھنا چاہتا ہوں۔ کیا آپ اس وقت محفوظ ہیں؟""",
"roman": """Mujhe bohat afsos hai ke aap itni takleef mein hain. Aap akelay nahi hain, aur ismein aapka koi qusoor nahi. Please abhi kisi aise shakhs se rabta karein jis par aap bharosa karte hain, chahe woh sirf aapke paas baith jaye. Agar aap ko koi khatra hai to Rescue 1122 ya Police 15 par call karein.

[[CONTACTS:EMERGENCY]]

Main yahin hun aur aap se baat jaari rakhna chahta hun. Kya aap is waqt mehfooz hain?""",
}

TIER = {
"low": {
"en": """I'm sorry you're dealing with this. It isn't your fault, and reaching out was a good step.

To guide you properly, I need one detail first: which app or platform is this happening on (WhatsApp, Instagram, Facebook, email, or something else)?""",
"ur": """مجھے افسوس ہے کہ آپ کے ساتھ ایسا ہو رہا ہے۔ اس میں آپ کا کوئی قصور نہیں، اور مدد مانگنا اچھا قدم ہے۔

صحیح رہنمائی کے لیے پہلے ایک بات بتائیں: یہ کس ایپ یا پلیٹ فارم پر ہو رہا ہے (واٹس ایپ، انسٹاگرام، فیس بک، ای میل، یا کچھ اور)؟""",
"roman": """Mujhe afsos hai ke aap ke saath aisa ho raha hai. Ismein aapka koi qusoor nahi, aur madad mangna achha qadam hai.

Sahi rehnumai ke liye pehle ek baat batayein: yeh kis app ya platform par ho raha hai (WhatsApp, Instagram, Facebook, email, ya kuch aur)?""",
},
"moderate": {
"en": """I'm sorry this is happening to you. None of this is your fault.

Before I give specific steps, one question: what is going on — unwanted messages, a fake profile, a hacked account, threats, private images, or someone asking for money?

Once I know, I will suggest clear next steps. You can use Get help now in the app later if you want official contacts.""",
"ur": """مجھے افسوس ہے کہ آپ کے ساتھ ایسا ہو رہا ہے۔ اس میں آپ کا کوئی قصور نہیں۔

مخصوص مشورے سے پہلے ایک سوال: کیا ہو رہا ہے — ناپسندیدہ پیغامات، جعلی پروفائل، ہیک اکاؤنٹ، دھمکیاں، نجی تصاویر، یا پیسوں کا مطالبہ؟

جب میں سمجھ جاؤں گا تو واضح اگلے قدم بتاؤں گا۔ سرکاری رابطوں کے لیے بعد میں چیٹ میں «ابھی مدد لیں» استعمال کر سکتے ہیں۔""",
"roman": """Mujhe afsos hai ke aap ke saath aisa ho raha hai. Ismein aapka koi qusoor nahi.

Khaas steps se pehle ek sawal: kya ho raha hai — napasandida messages, fake profile, hacked account, dhamkiyan, private tasveerain, ya paise ka mutalba?

Jab main samajh jaun ga to wazeh next steps bataunga. Official contacts ke liye baad mein chat mein Get help now use kar sakte hain.""",
},
"high": {
"en": """I'm really sorry. What you're going through is serious, and it is not your fault. You are not alone.

Your safety comes first, so I'm treating this as high priority:
1. Please don't pay or negotiate. Paying rarely stops it and often leads to more demands.
2. Don't delete anything. Save screenshots, links, usernames, dates and times.
3. Don't confront the person.
4. Tell someone you trust today, so you aren't carrying this alone.
5. Report to the NCCIA. If you are in immediate danger, call Rescue 1122 or Police 15.

[[CONTACTS:EMERGENCY]]
[[CONTACTS:NCCIA]]
[[CONTACTS:DRF]]

Is there someone you trust who can be with you right now?""",
"ur": """مجھے بہت افسوس ہے۔ آپ جس صورتحال سے گزر رہے ہیں وہ سنگین ہے، اور اس میں آپ کا کوئی قصور نہیں۔ آپ اکیلے نہیں ہیں۔

آپ کی حفاظت سب سے پہلے ہے، اس لیے میں اسے اعلیٰ ترجیح سمجھ رہا ہوں:
1۔ براہِ کرم پیسے نہ دیں اور بات چیت یا سودا نہ کریں۔ پیسے دینے سے عموماً مسئلہ ختم نہیں ہوتا بلکہ مزید مطالبے آتے ہیں۔
2۔ کچھ ڈیلیٹ نہ کریں۔ اسکرین شاٹ، لنک، یوزر نیم، تاریخ اور وقت محفوظ کریں۔
3۔ اس شخص کا سامنا نہ کریں۔
4۔ آج ہی کسی قابلِ اعتماد شخص کو بتائیں تاکہ آپ اکیلے بوجھ نہ اٹھائیں۔
5۔ NCCIA کو رپورٹ کریں۔ اگر فوری خطرہ ہو تو ریسکیو 1122 یا پولیس 15 پر کال کریں۔

[[CONTACTS:EMERGENCY]]
[[CONTACTS:NCCIA]]
[[CONTACTS:DRF]]

کیا کوئی قابلِ اعتماد شخص ہے جو اس وقت آپ کے ساتھ ہو سکے؟""",
"roman": """Mujhe bohat afsos hai. Aap jis surat-e-haal se guzar rahe hain woh sangeen hai, aur ismein aapka koi qusoor nahi. Aap akelay nahi hain.

Aap ki hifazat sab se pehle hai, is liye main ise high priority samajh raha hun:
1. Please paise na dein aur baat-cheet ya sauda na karein. Paise dene se aam taur par masla khatam nahi hota balke mazeed mutalbe aate hain.
2. Kuch delete na karein. Screenshot, link, username, tareekh aur waqt mehfooz karein.
3. Us shakhs ka saamna na karein.
4. Aaj hi kisi qabil-e-aitmaad shakhs ko batayein taake aap akelay bojh na uthayein.
5. NCCIA ko report karein. Agar foran khatra ho to Rescue 1122 ya Police 15 par call karein.

[[CONTACTS:EMERGENCY]]
[[CONTACTS:NCCIA]]
[[CONTACTS:DRF]]

Kya koi qabil-e-aitmaad shakhs hai jo is waqt aap ke saath ho sakay?""",
},
}

MINOR_NOTE = {
"en": "Because this may involve someone under 18, please tell a parent or trusted adult today. You are not in trouble.",
"ur": "چونکہ اس میں 18 سال سے کم عمر شخص شامل ہو سکتا ہے، براہِ کرم آج ہی کسی والدین یا قابلِ اعتماد بڑے کو بتائیں۔ آپ کسی مشکل میں نہیں ہیں۔",
"roman": "Chunke is mein 18 saal se kam umar ka shakhs ho sakta hai, please aaj hi walidain ya kisi qabil-e-aitmaad bade ko batayein. Aap kisi musibat mein nahi hain.",
}

NOTICE = {
"provider_error": {
"en": "The AI assistant isn't responding right now, so I'm showing standard guidance instead. Please check your Anthropic API key and internet connection in Settings.",
"ur": "اے آئی معاون ابھی جواب نہیں دے رہا، اس لیے میں معیاری رہنمائی دکھا رہا ہوں۔ براہِ کرم سیٹنگز میں Anthropic API کلید اور انٹرنیٹ چیک کریں۔",
"roman": "AI assistant abhi jawab nahi de raha, is liye main standard rehnumai dikha raha hun. Settings mein Anthropic API key aur internet check karein.",
},
"invalid_key": {
"en": "Your Anthropic API key was rejected. Open Settings, paste a valid key from console.anthropic.com (API keys), and save. Keys must start with sk-ant-api.",
"ur": "آپ کی Anthropic API کلید مسترد ہو گئی۔ سیٹنگز میں console.anthropic.com سے درست API کلید محفوظ کریں۔",
"roman": "Aap ki Anthropic API key reject ho gayi. Settings mein console.anthropic.com se valid API key save karein (sk-ant-api se shuru).",
}}
