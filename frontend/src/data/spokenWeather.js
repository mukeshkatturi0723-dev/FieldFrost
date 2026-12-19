/**
 * Natural, everyday colloquial spoken weather scripts for all 6 languages.
 * Written like a friendly local agricultural helper — short, warm, clear.
 */
export function buildWeatherSpeech({ language, weather, temp, unitWord }) {
  if (!weather) {
    return 'Weather data is unavailable right now.';
  }
  const loc = weather.location;
  const h = weather.humidityPercent;
  const r = weather.rainProbabilityPercent;
  const w = weather.windSpeedKmh;

  switch (language) {
    case 'te':
      return `నమస్కారం అండి. ${loc}లో ఇప్పుడు ఎండ ${temp} డిగ్రీలు ఉంది. గాలిలో తేమ ${h} శాతం. వర్షం పడే ఛాన్స్ ${r} శాతం. గాలి గంటకు ${w} కిలోమీటర్ల వేగంతో వీస్తోంది.`;
    case 'ta':
      return `வணக்கம். ${loc}-ல் இப்போ வெப்பம் ${temp} டிகிரி இருக்கு. காற்றில் ஈரப்பதம் ${h} சதவீதம். மழை பெய்யும் வாய்ப்பு ${r} சதவீதம். காற்று மணிக்கு ${w} கிலோமீட்டர் வேகத்தில் வீசுது.`;
    case 'hi':
      return `नमस्ते किसान भाई. ${loc} में अभी तापमान ${temp} डिग्री है. हवा में नमी ${h} प्रतिशत है. बारिश के आसार ${r} प्रतिशत हैं. हवा ${w} किलोमीटर प्रति घंटे की रफ्तार से चल रही है.`;
    case 'kn':
      return `ನಮಸ್ಕಾರ. ${loc} ನಲ್ಲಿ ಈಗ ತಾಪಮಾನ ${temp} ಡಿಗ್ರಿ ಇದೆ. ತೇವಾಂಶ ${h} ಶೇಕಡಾ. ಮಳೆ ಬರುವ ಸಾಧ್ಯತೆ ${r} ಶೇಕಡಾ. ಗಾಳಿ ಗಂಟೆಗೆ ${w} ಕಿಲೋಮೀಟರ್ ವೇಗದಲ್ಲಿದೆ.`;
    case 'ml':
      return `നമസ്കാരം. ${loc}-ൽ ഇപ്പോൾ താപനില ${temp} ഡിഗ്രിയാണ്. ആർദ്രത ${h} ശതമാനം. മഴ പെയ്യാനുള്ള സാധ്യത ${r} ശതമാനം. കാറ്റ് മണിക്കൂറിൽ ${w} കിലോമീറ്റർ വേഗത്തിലാണ്.`;
    default:
      return `Hello! In ${loc}, it is currently ${temp} degrees ${unitWord}. Humidity is ${h} percent. Rain chance today is ${r} percent. Wind speed is ${w} kilometers per hour.`;
  }
}
