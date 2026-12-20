import { getCropMarketPrice } from '../data/marketPrices.js';

const COPY = {
  en: {
    greeting: (name, place) => `Good morning, ${name}. Here is your FieldFrost morning briefing for ${place}.`,
    noFields: 'No fields added yet. Add your fields in My Fields to hear daily crop prices and selling advice.',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} at ${mandi}: today ${today} rupees per kg (previous ${prev} rupees). Tomorrow estimate: ${tmrw} rupees. ${advice}`,
    adviceWait: (tmrw) => `Suggestion: Wait for tomorrow, price may rise to around ${tmrw} rupees per kg.`,
    adviceSell: (tmrw) => `Suggestion: Do not wait for tomorrow, price may fall to around ${tmrw} rupees per kg.`,
    adviceSteady: () => 'Suggestion: Price looks steady tomorrow.',
    dangerPrefix: (msg) => `Alert warning: ${msg}.`,
    noDanger: 'No danger alerts right now.',
    climate: (temp, unit, humidity, rain) =>
      `Weather update: ${temp} degrees ${unit}, humidity ${humidity} percent, rain chance ${rain} percent.`,
    closing: 'Thank you for using FieldFrost. Have a safe farming day.',
  },
  te: {
    greeting: (name, place) => `శుభోదయం ${name} గారు. ${place} కోసం మీ ఫీల్డ్‌ఫ్రాస్ట్ ఉదయపు సమాచారం ఇది.`,
    noFields: 'ఇంకా పొలాలు జతచేయలేదు. రోజువారీ ధరలు మరియు సూచనల కోసం నా పొలాలు విభాగంలో మీ పంటను చేర్చండి.',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} (${mandi}): ఈరోజు కిలో ${today} రూపాయలు, నిన్నటి ధర ${prev} రూపాయలు, రేపటి అంచనా ${tmrw} రూపాయలు. ${advice}`,
    adviceWait: (tmrw) => `సూచన: రేపటి వరకు వేచి ఉండండి, ధర కిలోకు సుమారు ${tmrw} రూపాయలకు పెరగవచ్చు.`,
    adviceSell: (tmrw) => `సూచన: రేపటి వరకు ఆగకండి, ధర కిలోకు సుమారు ${tmrw} రూపాయలకు తగ్గవచ్చు.`,
    adviceSteady: () => 'సూచన: రేపు ధర స్థిరంగా ఉండే అవకాశం ఉంది.',
    dangerPrefix: (msg) => `హెచ్చరిక: ${msg}.`,
    noDanger: 'ప్రస్తుతం ఎలాంటి ప్రమాద హెచ్చరికలు లేవు.',
    climate: (temp, unit, humidity, rain) =>
      `వాతావరణం: ఉష్ణోగ్రత ${temp} డిగ్రీల ${unit}, తేమ ${humidity} శాతం, వర్షం అవకాశం ${rain} శాతం.`,
    closing: 'ఫీల్డ్‌ఫ్రాస్ట్ ఉపయోగించినందుకు ధన్యవాదాలు. మీ పంటలు సురక్షితంగా ఉండాలి.',
  },
  hi: {
    greeting: (name, place) => `सुप्रभात ${name} जी। ${place} के लिए आपकी फील्डफ्रॉस्ट सुबह की जानकारी।`,
    noFields: 'अभी कोई खेत नहीं जोड़ा गया है। दैनिक भाव और सलाह के लिए माई फील्ड्स में अपनी फसल जोड़ें।',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} (${mandi}): आज ${today} रुपये प्रति किलो, पिछला भाव ${prev} रुपये, कल का अनुमान ${tmrw} रुपये। ${advice}`,
    adviceWait: (tmrw) => `सलाह: कल तक इंतजार करें, भाव लगभग ${tmrw} रुपये प्रति किलो तक बढ़ सकता है।`,
    adviceSell: (tmrw) => `सलाह: कल का इंतजार न करें, भाव लगभग ${tmrw} रुपये प्रति किलो तक गिर सकता है।`,
    adviceSteady: () => 'सलाह: कल भाव स्थिर रहने की उम्मीद है।',
    dangerPrefix: (msg) => `चेतावनी: ${msg}।`,
    noDanger: 'अभी कोई खतरे का अलर्ट नहीं है।',
    climate: (temp, unit, humidity, rain) =>
      `मौसम: तापमान ${temp} डिग्री ${unit}, नमी ${humidity} प्रतिशत, बारिश की संभावना ${rain} प्रतिशत।`,
    closing: 'फील्डफ्रॉस्ट का उपयोग करने के लिए धन्यवाद।',
  },
  ta: {
    greeting: (name, place) => `காலை வணக்கம் ${name}. ${place} பகுதிக்கான உங்கள் ஃபீல்ட்ஃப்ராஸ்ட் காலை தகவல்.`,
    noFields: 'இன்னும் வயல்கள் சேர்க்கப்படவில்லை. தினசரி விலைகளை அறிய My Fields பகுதியில் பயிர்களை சேர்க்கவும்.',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} (${mandi}): இன்று கிலோ ${today} ரூபாய், முந்தைய விலை ${prev} ரூபாய், நாளை கணிப்பு ${tmrw} ரூபாய். ${advice}`,
    adviceWait: (tmrw) => `பரிந்துரை: நாளை வரை காத்திருங்கள், விலை கிலோவுக்கு ${tmrw} ரூபாயாக உயரலாம்.`,
    adviceSell: (tmrw) => `பரிந்துரை: நாளை வரை காத்திருக்க வேண்டாம், விலை ${tmrw} ரூபாயாக குறையலாம்.`,
    adviceSteady: () => 'பரிந்துரை: நாளை விலை நிலையாக இருக்கும்.',
    dangerPrefix: (msg) => `எச்சரிக்கை: ${msg}.`,
    noDanger: 'தற்போது ஆபத்து எச்சரிக்கைகள் எதுவும் இல்லை.',
    climate: (temp, unit, humidity, rain) =>
      `வானிலை: வெப்பநிலை ${temp} டிகிரி ${unit}, ஈரப்பதம் ${humidity}%, மழை வாய்ப்பு ${rain}%.`,
    closing: 'ஃபீல்ட்ஃப்ராஸ்ட் பயன்படுத்தியதற்கு நன்றி.',
  },
  kn: {
    greeting: (name, place) => `ಶುಭೋದಯ ${name}. ${place} ಗಾಗಿ ನಿಮ್ಮ ಫೀಲ್ಡ್‌ಫ್ರಾಸ್ಟ್ ಬೆಳಗಿನ ಮಾಹಿತಿ.`,
    noFields: 'ಇನ್ನೂ ಹೊಲಗಳನ್ನು ಸೇರಿಸಿಲ್ಲ. ದೈನಂದಿನ ಬೆಲೆಗಾಗಿ My Fields ನಲ್ಲಿ ಬೆಳೆ ಸೇರಿಸಿ.',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} (${mandi}): ಇಂದು ಕೆ.ಜಿ ಗೆ ${today} ರೂಪಾಯಿ, ಹಿಂದಿನ ಬೆಲೆ ${prev} ರೂಪಾಯಿ, ನಾಳೆ ಅಂದಾಜು ${tmrw} ರೂಪಾಯಿ. ${advice}`,
    adviceWait: (tmrw) => `ಸಲಹೆ: ನಾಳೆ ವರೆಗೆ ಕಾಯಿರಿ, ಬೆಲೆ ಕೆ.ಜಿ ಗೆ ${tmrw} ರೂಪಾಯಿಗೆ ಏರಬಹುದು.`,
    adviceSell: (tmrw) => `ಸಲಹೆ: ನಾಳೆ ವರೆಗೆ ಕಾಯಬೇಡಿ, ಬೆಲೆ ${tmrw} ರೂಪಾಯಿಗೆ ಇಳಿಯಬಹುದು.`,
    adviceSteady: () => 'ಸಲಹೆ: ನಾಳೆ ಬೆಲೆ ಸ್ಥಿರವಾಗಿರುವ ನಿರೀಕ್ಷೆಯಿದೆ.',
    dangerPrefix: (msg) => `ಎಚ್ಚರಿಕೆ: ${msg}.`,
    noDanger: 'ಪ್ರಸ್ತುತ ಯಾವುದೇ ಅಪಾಯದ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ.',
    climate: (temp, unit, humidity, rain) =>
      `ಹವಾಮಾನ: ತಾಪಮಾನ ${temp} ಡಿಗ್ರಿ ${unit}, ತೇವಾಂಶ ${humidity}%, ಮಳೆ ಸಾಧ್ಯತೆ ${rain}%.`,
    closing: 'ಫೀಲ್ಡ್‌ಫ್ರಾಸ್ಟ್ ಬಳಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.',
  },
  ml: {
    greeting: (name, place) => `സുപ്രഭാതം ${name}. ${place} നുള്ള നിങ്ങളുടെ ഫീൽഡ്‌ഫ്രോസ്റ്റ് പ്രഭാത വിവരം.`,
    noFields: 'ഇതുവരെ വയലുകൾ ചേർത്തിട്ടില്ല. ദൈനംദിന വില അറിയാൻ My Fields-ൽ വിളകൾ ചേർക്കുക.',
    priceLine: (crop, mandi, today, prev, tmrw, advice) =>
      `${crop} (${mandi}): ഇന്ന് കിലോയ്ക്ക് ${today} രൂപ, മുമ്പത്തെ വില ${prev} രൂപ, നാളത്തെ പ്രതീക്ഷ ${tmrw} രൂപ. ${advice}`,
    adviceWait: (tmrw) => `നിർദ്ദേശം: നാളെ വരെ കാത്തിരിക്കുക, വില ${tmrw} രൂപയായി ഉയരാൻ സാധ്യത.`,
    adviceSell: (tmrw) => `നിർദ്ദേശം: നാളെ വരെ കാത്തിരിക്കരുത്, വില ${tmrw} രൂപയായി കുറയാൻ സാധ്യത.`,
    adviceSteady: () => 'നിർദ്ദേശം: നാളെ വില സ്ഥിരമായിരിക്കാൻ സാധ്യത.',
    dangerPrefix: (msg) => `മുന്നറിയിപ്പ്: ${msg}.`,
    noDanger: 'നിലവിൽ അപകട മുന്നറിയിപ്പുകൾ ഒന്നുമില്ല.',
    climate: (temp, unit, humidity, rain) =>
      `കാലാവസ്ഥ: താപനില ${temp} ഡിഗ്രി ${unit}, ആർദ്രത ${humidity}%, മഴ സാധ്യത ${rain}%.`,
    closing: 'ഫീൽഡ്‌ഫ്രോസ്റ്റ് ഉപയോഗിച്ചതിന് நന്ദി.',
  },
};

function fmt(num) {
  const n = Number(num || 0);
  return n % 1 === 0 ? n.toFixed(0) : n.toFixed(1);
}

/**
 * Generates structured daily morning briefing:
 * 1) Greeting
 * 2) Added field crop prices + selling advice (wait vs don't wait)
 * 3) Danger alert (if any) + compact climate/humidity update
 */
export function buildMorningBriefing({
  language = 'en',
  userName = 'Farmer',
  activeLocation = null,
  fields = [],
  alerts = [],
  weather = null,
  convertTemp = (c) => Math.round(c),
  tempUnit = 'C',
}) {
  const copy = COPY[language] || COPY.en;
  const firstName = String(userName || 'Farmer').split(' ')[0];
  const place = activeLocation?.name || weather?.location || 'your area';

  // Unique crops from added fields
  const seen = new Set();
  const fieldItems = [];
  for (const f of fields || []) {
    const id = String(f?.cropId || f?.crop || '').toLowerCase().trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const p = getCropMarketPrice(id, activeLocation);
    let adviceText = copy.adviceSteady();
    let adviceType = 'steady';
    if (p.predChangeAmount > 0) {
      adviceText = copy.adviceWait(fmt(p.predictedTomorrowPrice));
      adviceType = 'wait';
    } else if (p.predChangeAmount < 0) {
      adviceText = copy.adviceSell(fmt(p.predictedTomorrowPrice));
      adviceType = 'sell';
    }
    fieldItems.push({
      ...p,
      adviceText,
      adviceType,
      line: copy.priceLine(
        p.name,
        p.mandi.name,
        fmt(p.currentPrice),
        fmt(p.previousPrice),
        fmt(p.predictedTomorrowPrice),
        adviceText
      ),
    });
  }

  const urgentAlert = (alerts || []).find((a) => !a.acknowledged && !a.read);
  const alertText = urgentAlert
    ? copy.dangerPrefix(urgentAlert.title || urgentAlert.message || 'Check your alerts')
    : copy.noDanger;

  const climateText = weather
    ? copy.climate(
        convertTemp(weather.temperatureC),
        tempUnit === 'F' ? 'F' : 'C',
        weather.humidityPercent,
        weather.rainProbabilityPercent
      )
    : '';

  const greetingText = copy.greeting(firstName, place);
  const fieldBodyText =
    fieldItems.length > 0 ? fieldItems.map((i) => i.line).join(' ') : copy.noFields;

  const spokenText = [greetingText, fieldBodyText, alertText, climateText, copy.closing]
    .filter(Boolean)
    .join(' ');

  const shareText = [
    greetingText,
    '',
    ...(fieldItems.length > 0 ? fieldItems.map((i) => `• ${i.line}`) : [copy.noFields]),
    '',
    `⚠️ ${alertText}`,
    climateText ? `🌦️ ${climateText}` : '',
    '',
    '(Estimated benchmark prices — confirm at your local APMC before selling.)',
  ]
    .filter((line) => line !== undefined)
    .join('\n');

  return {
    greetingText,
    fieldItems,
    alertText,
    hasDangerAlert: Boolean(urgentAlert),
    climateText,
    spokenText,
    shareText,
  };
}
