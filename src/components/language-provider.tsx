"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Language = "en" | "ta" | "hi" | "te" | "kn" | "ml";
const languages: Record<Language, string> = { en: "English", ta: "தமிழ்", hi: "हिन्दी", te: "తెలుగు", kn: "ಕನ್ನಡ", ml: "മലയാളം" };
const messages: Record<Language, Record<string, string>> = {
  en: {},
  ta: { "Overview":"கண்ணோட்டம்","Job search":"வேலை தேடல்","Search analytics":"தேடல் பகுப்பாய்வு","Interview intelligence":"நேர்காணல் நுண்ணறிவு","Network":"தொடர்புகள்","Offers & outcomes":"சலுகைகள் மற்றும் முடிவுகள்","Career tools":"தொழில் கருவிகள்","Career memory":"தொழில் நினைவகம்","Career explorer":"தொழில் வழிகாட்டி","My roadmap":"எனது திட்டம்","Resume studio":"விண்ணப்பத் தொகுப்பு","Interview practice":"நேர்காணல் பயிற்சி","Goals & progress":"இலக்குகள் மற்றும் முன்னேற்றம்","Learning library":"கற்றல் நூலகம்","Profile & settings":"சுயவிவரம் மற்றும் அமைப்புகள்","Settings":"அமைப்புகள்","Choose your language":"மொழியைத் தேர்ந்தெடுக்கவும்","Ask Nova":"நோவாவிடம் கேளுங்கள்","Home":"முகப்பு","Jobs":"வேலைகள்","Learn":"கற்றல்","Back":"பின்","Continue":"தொடரவும்","Build my plan":"எனது திட்டத்தை உருவாக்கு","Your career, made clearer":"உங்கள் தொழில் பாதையைத் தெளிவாக்குங்கள்","Start with a resume or tell Nova what you want next.":"விண்ணப்பத்தைப் பதிவேற்றவும் அல்லது அடுத்த இலக்கை நோவாவிடம் சொல்லவும்.","Upload your resume":"விண்ணப்பத்தைப் பதிவேற்றவும்","Or tell Nova":"அல்லது நோவாவிடம் சொல்லுங்கள்","What would you like to do next?":"அடுத்து நீங்கள் என்ன செய்ய விரும்புகிறீர்கள்?","What should we call you? (optional)":"உங்களை எப்படி அழைக்கலாம்? (விருப்பம்)","Listening…":"கேட்கிறது…","Build my career plan":"எனது தொழில் திட்டத்தை உருவாக்கு","Your career snapshot":"உங்கள் தொழில் நிலை","Skills to build":"வளர்க்க வேண்டிய திறன்கள்","Top career paths":"சிறந்த தொழில் பாதைகள்","Your 90-day roadmap":"உங்கள் 90 நாள் திட்டம்","Recommended learning":"பரிந்துரைக்கப்படும் கற்றல்","Explore roles":"பணிகளை ஆராயுங்கள்","Open my roadmap":"எனது திட்டத்தைத் திறக்கவும்" },
  hi: { "Overview":"अवलोकन","Job search":"नौकरी खोज","Search analytics":"खोज विश्लेषण","Interview intelligence":"इंटरव्यू जानकारी","Network":"संपर्क","Offers & outcomes":"ऑफ़र और नतीजे","Career tools":"करियर टूल","Career memory":"करियर नोट्स","Career explorer":"करियर विकल्प","My roadmap":"मेरा रोडमैप","Resume studio":"रिज़्यूमे स्टूडियो","Interview practice":"इंटरव्यू अभ्यास","Goals & progress":"लक्ष्य और प्रगति","Learning library":"सीखने की लाइब्रेरी","Profile & settings":"प्रोफ़ाइल और सेटिंग","Settings":"सेटिंग","Choose your language":"भाषा चुनें","Ask Nova":"Nova से पूछें","Home":"होम","Jobs":"नौकरियाँ","Learn":"सीखें","Back":"वापस","Continue":"जारी रखें","Build my plan":"मेरी योजना बनाएँ","Your career, made clearer":"अपने करियर की दिशा साफ़ करें","Start with a resume or tell Nova what you want next.":"रिज़्यूमे जोड़ें या Nova को अपना अगला लक्ष्य बताएँ।","Upload your resume":"अपना रिज़्यूमे अपलोड करें","Or tell Nova":"या Nova को बताएँ","What would you like to do next?":"आप आगे क्या करना चाहते हैं?","What should we call you? (optional)":"हम आपको किस नाम से बुलाएँ? (वैकल्पिक)","Listening…":"सुन रहा है…","Build my career plan":"मेरा करियर प्लान बनाएँ","Your career snapshot":"आपकी करियर झलक","Skills to build":"जिन कौशलों को बढ़ाना है","Top career paths":"शीर्ष करियर विकल्प","Your 90-day roadmap":"आपका 90-दिन का रोडमैप","Recommended learning":"सीखने के सुझाव","Explore roles":"नौकरियाँ देखें","Open my roadmap":"मेरा रोडमैप खोलें" },
  te: { "Overview":"సారాంశం","Job search":"ఉద్యోగ శోధన","Search analytics":"శోధన విశ్లేషణ","Interview intelligence":"ఇంటర్వ్యూ సమాచారం","Network":"పరిచయాలు","Offers & outcomes":"ఆఫర్లు మరియు ఫలితాలు","Career tools":"కెరీర్ సాధనాలు","Career memory":"కెరీర్ జ్ఞాపకాలు","Career explorer":"కెరీర్ ఎంపికలు","My roadmap":"నా రోడ్‌మ్యాప్","Resume studio":"రెజ్యూమే స్టూడియో","Interview practice":"ఇంటర్వ్యూ సాధన","Goals & progress":"లక్ష్యాలు మరియు పురోగతి","Learning library":"నేర్చుకునే లైబ్రరీ","Profile & settings":"ప్రొఫైల్ మరియు సెట్టింగ్‌లు","Settings":"సెట్టింగ్‌లు","Choose your language":"భాషను ఎంచుకోండి","Ask Nova":"నోవాను అడగండి","Home":"హోమ్","Jobs":"ఉద్యోగాలు","Learn":"నేర్చుకోండి","Back":"వెనక్కి","Continue":"కొనసాగించండి","Build my plan":"నా ప్రణాళిక రూపొందించండి","Your career, made clearer":"మీ కెరీర్ దిశను స్పష్టం చేసుకోండి","Start with a resume or tell Nova what you want next.":"రెజ్యూమే అప్‌లోడ్ చేయండి లేదా మీ తదుపరి లక్ష్యాన్ని నోవాకు చెప్పండి.","Upload your resume":"మీ రెజ్యూమే అప్‌లోడ్ చేయండి","Or tell Nova":"లేదా నోవాకు చెప్పండి","What would you like to do next?":"తర్వాత మీరు ఏమి చేయాలనుకుంటున్నారు?","What should we call you? (optional)":"మిమ్మల్ని ఏమని పిలవాలి? (ఐచ్ఛికం)","Listening…":"వింటోంది…","Build my career plan":"నా కెరీర్ ప్రణాళిక రూపొందించండి","Your career snapshot":"మీ కెరీర్ సారాంశం","Skills to build":"అభివృద్ధి చేయాల్సిన నైపుణ్యాలు","Top career paths":"ప్రధాన కెరీర్ మార్గాలు","Your 90-day roadmap":"మీ 90 రోజుల రోడ్‌మ్యాప్","Recommended learning":"సిఫార్సు చేసిన కోర్సులు","Explore roles":"ఉద్యోగాలను చూడండి","Open my roadmap":"నా రోడ్‌మ్యాప్ తెరవండి" },
  kn: { "Overview":"ಅವಲೋಕನ","Job search":"ಉದ್ಯೋಗ ಹುಡುಕಾಟ","Search analytics":"ಹುಡುಕಾಟ ವಿಶ್ಲೇಷಣೆ","Interview intelligence":"ಸಂದರ್ಶನ ಮಾಹಿತಿ","Network":"ಸಂಪರ್ಕಗಳು","Offers & outcomes":"ಆಫರ್‌ಗಳು ಮತ್ತು ಫಲಿತಾಂಶಗಳು","Career tools":"ವೃತ್ತಿ ಸಾಧನಗಳು","Career memory":"ವೃತ್ತಿ ನೆನಪುಗಳು","Career explorer":"ವೃತ್ತಿ ಆಯ್ಕೆಗಳು","My roadmap":"ನನ್ನ ಮಾರ್ಗಸೂಚಿ","Resume studio":"ರೆಸ್ಯೂಮ್ ಸ್ಟುಡಿಯೋ","Interview practice":"ಸಂದರ್ಶನ ಅಭ್ಯಾಸ","Goals & progress":"ಗುರಿಗಳು ಮತ್ತು ಪ್ರಗತಿ","Learning library":"ಕಲಿಕಾ ಗ್ರಂಥಾಲಯ","Profile & settings":"ಪ್ರೊಫೈಲ್ ಮತ್ತು ಸೆಟ್ಟಿಂಗ್‌ಗಳು","Settings":"ಸೆಟ್ಟಿಂಗ್‌ಗಳು","Choose your language":"ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ","Ask Nova":"ನೋವಾವನ್ನು ಕೇಳಿ","Home":"ಮುಖಪುಟ","Jobs":"ಉದ್ಯೋಗಗಳು","Learn":"ಕಲಿಯಿರಿ","Back":"ಹಿಂದೆ","Continue":"ಮುಂದುವರಿಸಿ","Build my plan":"ನನ್ನ ಯೋಜನೆ ರಚಿಸಿ","Your career, made clearer":"ನಿಮ್ಮ ವೃತ್ತಿ ದಾರಿಯನ್ನು ಸ್ಪಷ್ಟಗೊಳಿಸಿ","Start with a resume or tell Nova what you want next.":"ರೆಸ್ಯೂಮ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ನಿಮ್ಮ ಮುಂದಿನ ಗುರಿಯನ್ನು ನೋವಾಕ್ಕೆ ತಿಳಿಸಿ.","Upload your resume":"ನಿಮ್ಮ ರೆಸ್ಯೂಮ್ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ","Or tell Nova":"ಅಥವಾ ನೋವಾಕ್ಕೆ ತಿಳಿಸಿ","What would you like to do next?":"ಮುಂದೆ ನೀವು ಏನು ಮಾಡಲು ಬಯಸುತ್ತೀರಿ?","What should we call you? (optional)":"ನಿಮ್ಮನ್ನು ಏನೆಂದು ಕರೆಯಬೇಕು? (ಐಚ್ಛಿಕ)","Listening…":"ಕೇಳುತ್ತಿದೆ…","Build my career plan":"ನನ್ನ ವೃತ್ತಿ ಯೋಜನೆ ರಚಿಸಿ","Your career snapshot":"ನಿಮ್ಮ ವೃತ್ತಿ ಚಿತ್ರಣ","Skills to build":"ಅಭಿವೃದ್ಧಿಪಡಿಸಬೇಕಾದ ಕೌಶಲ್ಯಗಳು","Top career paths":"ಪ್ರಮುಖ ವೃತ್ತಿ ಮಾರ್ಗಗಳು","Your 90-day roadmap":"ನಿಮ್ಮ 90 ದಿನಗಳ ಮಾರ್ಗಸೂಚಿ","Recommended learning":"ಶಿಫಾರಸು ಮಾಡಿದ ಕಲಿಕೆ","Explore roles":"ಉದ್ಯೋಗಗಳನ್ನು ಅನ್ವೇಷಿಸಿ","Open my roadmap":"ನನ್ನ ಮಾರ್ಗಸೂಚಿ ತೆರೆಯಿರಿ" },
  ml: { "Overview":"അവലോകനം","Job search":"ജോലി തിരയൽ","Search analytics":"തിരയൽ വിശകലനം","Interview intelligence":"അഭിമുഖ വിവരം","Network":"ബന്ധങ്ങൾ","Offers & outcomes":"ഓഫറുകളും ഫലങ്ങളും","Career tools":"കരിയർ ടൂളുകൾ","Career memory":"കരിയർ കുറിപ്പുകൾ","Career explorer":"കരിയർ വഴികൾ","My roadmap":"എന്റെ റോഡ്‌മാപ്പ്","Resume studio":"റെസ്യൂം സ്റ്റുഡിയോ","Interview practice":"അഭിമുഖ പരിശീലനം","Goals & progress":"ലക്ഷ്യങ്ങളും പുരോഗതിയും","Learning library":"പഠന ലൈബ്രറി","Profile & settings":"പ്രൊഫൈലും ക്രമീകരണങ്ങളും","Settings":"ക്രമീകരണങ്ങൾ","Choose your language":"ഭാഷ തിരഞ്ഞെടുക്കുക","Ask Nova":"നോവയോട് ചോദിക്കൂ","Home":"ഹോം","Jobs":"ജോലികൾ","Learn":"പഠിക്കുക","Back":"തിരികെ","Continue":"തുടരുക","Build my plan":"എന്റെ പദ്ധതി തയ്യാറാക്കുക","Your career, made clearer":"നിങ്ങളുടെ കരിയർ ദിശ വ്യക്തമാക്കുക","Start with a resume or tell Nova what you want next.":"റെസ്യൂം അപ്‌ലോഡ് ചെയ്യുക അല്ലെങ്കിൽ അടുത്ത ലക്ഷ്യം നോവയോട് പറയുക.","Upload your resume":"റെസ്യൂം അപ്‌ലോഡ് ചെയ്യുക","Or tell Nova":"അല്ലെങ്കിൽ നോവയോട് പറയൂ","What would you like to do next?":"അടുത്തതായി എന്താണ് ചെയ്യാൻ ആഗ്രഹിക്കുന്നത്?","What should we call you? (optional)":"നിങ്ങളെ എന്തെന്ന് വിളിക്കണം? (ഐച്ഛികം)","Listening…":"കേൾക്കുന്നു…","Build my career plan":"എന്റെ കരിയർ പദ്ധതി തയ്യാറാക്കുക","Your career snapshot":"നിങ്ങളുടെ കരിയർ സംഗ്രഹം","Skills to build":"വികസിപ്പിക്കേണ്ട കഴിവുകൾ","Top career paths":"മികച്ച കരിയർ വഴികൾ","Your 90-day roadmap":"നിങ്ങളുടെ 90 ദിവസത്തെ റോഡ്‌മാപ്പ്","Recommended learning":"ശുപാർശ ചെയ്യുന്ന പഠനം","Explore roles":"ജോലികൾ കാണുക","Open my roadmap":"എന്റെ റോഡ്‌മാപ്പ് തുറക്കുക" },
};

type Theme = "system" | "light" | "dark";
type LanguageState = { language: Language; setLanguage: (language: Language) => void; theme:Theme; setTheme:(theme:Theme)=>void; languages: Record<Language, string>; t: (english: string) => string };
const LanguageContext = createContext<LanguageState | null>(null);
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  useEffect(() => {
    const saved = localStorage.getItem("careernova-language") as Language | null;
    if (saved && saved in languages) setLanguageState(saved);
    const savedTheme = localStorage.getItem("careernova-theme") as Theme | null;
    if (savedTheme && ["system","light","dark"].includes(savedTheme)) document.documentElement.dataset.theme = savedTheme;
    fetch("/api/profile").then((response) => response.ok ? response.json() : null).then((data) => {
      const savedLanguage = data?.profile?.language as Language | undefined;
      if (savedLanguage && savedLanguage in languages) { setLanguageState(savedLanguage); localStorage.setItem("careernova-language", savedLanguage); }
      const savedAppearance = data?.profile?.theme as Theme | undefined;
      if (savedAppearance && ["system","light","dark"].includes(savedAppearance)) { document.documentElement.dataset.theme=savedAppearance; localStorage.setItem("careernova-theme",savedAppearance); }
    }).catch(() => undefined);
  }, []);
  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    localStorage.setItem("careernova-language", next);
    document.documentElement.lang = next;
    void fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ language: next }) }).catch(() => undefined);
  }, []);
  const [theme,setThemeState]=useState<Theme>("system");
  const setTheme=useCallback((next:Theme)=>{
    setThemeState(next);localStorage.setItem("careernova-theme",next);document.documentElement.dataset.theme=next;
    void fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({theme:next})}).catch(()=>undefined);
  },[]);
  useEffect(()=>{const saved=localStorage.getItem("careernova-theme") as Theme|null;if(saved&&["system","light","dark"].includes(saved))setThemeState(saved)},[]);
  const value = useMemo(() => ({ language, setLanguage, theme, setTheme, languages, t: (english: string) => messages[language][english] || english }), [language, setLanguage, theme, setTheme]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used inside LanguageProvider");
  return value;
}

export function LanguagePicker() {
  const { language, languages, setLanguage, t } = useLanguage();
  return <label className="language-picker"><span aria-hidden="true">文</span><select aria-label={t("Choose your language")} value={language} onChange={(event) => setLanguage(event.target.value as Language)}>{Object.entries(languages).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>;
}

export function ThemePicker() {
  const { theme, setTheme, t } = useLanguage();
  return <label className="field">{t("Appearance")}<select value={theme} onChange={(event)=>setTheme(event.target.value as Theme)}><option value="system">{t("System")}</option><option value="light">{t("Light")}</option><option value="dark">{t("Dark")}</option></select></label>;
}
