/**
 * Modular EXPERIMENTAL crop-weather risk indicator engine for FieldFrost 2.1.
 *
 * IMPORTANT DISCLAIMER:
 * These are transparent, heuristic monitoring indicators created for prototype
 * awareness only. They are NOT scientifically validated agronomic prediction
 * models and do NOT recommend chemical treatments.
 */

const CROP_PROFILES = {
  paddy: {
    id: 'paddy',
    name: 'Paddy',
    localName: 'Rice (Rabi)',
    defaultStage: 'Vegetative / Tillering',
    // Descriptive monitoring focus bands (NOT claimed as official thresholds)
    coolWatchC: 16,
    warmWatchC: 34,
    highHumidityPct: 80,
    rainWatchPct: 50,
    windWatchKmh: 28,
    checklist: {
      en: [
        'Inspect young seedlings for morning dew persistence.',
        'Keep bund drainage channels clear before showers.',
        'Check standing water depth before irrigating.',
        'Record early morning lows in shaded plot corners.',
      ],
      te: [
        'చిన్న నారుపై ఉదయం మంచు ఎక్కువగా ఉందేమో చూడండి.',
        'వర్షం ముందు కాలువలు, తూములు శుభ్రంగా ఉంచండి.',
        'నీరు పెట్టే ముందు పొలంలో ఉన్న నీటి లోతును గమనించండి.',
        'చల్లని ఉదయం సమయంలో పొలం మూలలను గమనించండి.',
      ],
    },
  },
  maize: {
    id: 'maize',
    name: 'Maize',
    localName: 'Corn (Rabi)',
    defaultStage: 'Early Growth / Knee-High',
    coolWatchC: 13,
    warmWatchC: 33,
    highHumidityPct: 82,
    rainWatchPct: 55,
    windWatchKmh: 25,
    checklist: {
      en: [
        'Check soil moisture 10–15 cm deep before watering.',
        'Inspect leaf whorls after heavy morning dew.',
        'Watch tall stalks for wind leaning after gusts.',
        'Note any cold-air pockets near field borders.',
      ],
      te: [
        'నీరు పెట్టే ముందు మట్టిలో తేమను 10–15 సెం.మీ. లోతులో చూడండి.',
        'మంచు ఎక్కువగా ఉన్న రోజు ఆకుల మధ్య భాగాన్ని గమనించండి.',
        'గాలి వేగం ఎక్కువగా ఉంటే మొక్కలు వాలిపోతున్నాయేమో చూడండి.',
        'పొలం అంచులలో చలి ప్రభావం ఉన్నచోట్ల గమనించండి.',
      ],
    },
  },
  wheat: {
    id: 'wheat',
    name: 'Wheat',
    localName: 'Rabi Cereal',
    defaultStage: 'Crown Root / Tillering',
    coolWatchC: 8,
    warmWatchC: 27,
    highHumidityPct: 78,
    rainWatchPct: 45,
    windWatchKmh: 26,
    checklist: {
      en: [
        'Walk rows to inspect leaves for spots in humid weather.',
        'Track warm afternoon spells across the week.',
        'Ensure good airflow between rows after heavy dew.',
        'Log uniform growth notes in Field Reports.',
      ],
      te: [
        'తేమ ఎక్కువగా ఉన్నప్పుడు ఆకులపై మచ్చలు ఉన్నాయేమో చూడండి.',
        'మధ్యాహ్నం వేడి ఎక్కువైతే గమనించి నమోదు చేయండి.',
        'మంచు తర్వాత గాలి వెళ్ళేలా వరుసల మధ్య జాగ్రత్త తీసుకోండి.',
        'పొలం నివేదికలో పంట పెరుగుదల వివరాలు నమోదు చేయండి.',
      ],
    },
  },
  chilli: {
    id: 'chilli',
    name: 'Chilli',
    localName: 'Capsicum annuum',
    defaultStage: 'Flowering / Fruit Set',
    coolWatchC: 15,
    warmWatchC: 33,
    highHumidityPct: 76,
    rainWatchPct: 45,
    windWatchKmh: 22,
    checklist: {
      en: [
        'Inspect blossoms and young fruit daily after cool nights.',
        'Keep weeds trimmed between ridges for better drying.',
        'Check lower leaves for curling or damp spots.',
        'Consult local extension / KVK officers before treatments.',
      ],
      te: [
        'చల్లని రాత్రుల తర్వాత పూత, పిందెలను రోజూ గమనించండి.',
        'గాలి ఆడేందుకు కలుపును నియంత్రించి పొలాన్ని శుభ్రంగా ఉంచండి.',
        'ఆకులు ముడుచుకోవడం లేదా మచ్చలు ఉన్నాయేమో చూడండి.',
        'ఏవైనా మందుల ముందు స్థానిక వ్యవసాయ అధికారులను సంప్రదించండి.',
      ],
    },
  },
};

export function evaluateCropRisk(cropId, weather, forecast = [], stageOverride) {
  const profile = CROP_PROFILES[cropId] || CROP_PROFILES.paddy;
  const stage = stageOverride || profile.defaultStage;

  if (!weather) {
    return {
      id: profile.id,
      name: profile.name,
      localName: profile.localName,
      stage,
      checklist: profile.checklist.en,
      checklistByLang: profile.checklist,
      risk: {
        level: 'Moderate',
        score: 0,
        unavailable: true,
        summary: 'Weather data is unavailable right now to compute experimental indicators.',
        summaryTe: 'ప్రస్తుతం వాతావరణ డేటా అందుబాటులో లేదు.',
        factors: [],
      },
      advisories: [],
    };
  }

  const next3 = forecast.slice(0, 3);
  const minWeek =
    forecast.length > 0
      ? Math.min(...forecast.map((d) => d.minTemp))
      : weather.minTempC ?? weather.temperatureC;
  const maxWeek =
    forecast.length > 0
      ? Math.max(...forecast.map((d) => d.maxTemp))
      : weather.maxTempC ?? weather.temperatureC;
  const maxRainProb =
    next3.length > 0
      ? Math.max(...next3.map((d) => d.rainChance ?? 0))
      : weather.rainProbabilityPercent ?? 0;
  const coolDays = forecast.filter((d) => d.minTemp <= profile.coolWatchC).length;

  let score = 15;
  const factors = [];

  // 1. Minimum temperature exposure
  if (minWeek <= profile.coolWatchC - 3) {
    score += 30;
    factors.push({
      label: 'Cool Nights (7-day low)',
      value: `${minWeek}°C (${coolDays} cool nights)`,
      impact: 'Noticeably cool nights warrant closer monitoring.',
      status: 'high',
    });
  } else if (minWeek <= profile.coolWatchC) {
    score += 18;
    factors.push({
      label: 'Cool Nights (7-day low)',
      value: `${minWeek}°C (${coolDays} nights)`,
      impact: 'Mildly cool conditions; keep routine morning checks.',
      status: 'caution',
    });
  } else {
    factors.push({
      label: 'Minimum Temperature',
      value: `${minWeek}°C`,
      impact: 'Overnight lows are relatively mild in the current forecast.',
      status: 'ok',
    });
  }

  // 2. Warm daytime check (important for wheat)
  if (maxWeek >= profile.warmWatchC) {
    score += cropId === 'wheat' ? 22 : 12;
    factors.push({
      label: 'Daytime Warmth',
      value: `Up to ${maxWeek}°C`,
      impact: 'Warmer afternoons may increase evaporation or heat watch.',
      status: cropId === 'wheat' ? 'high' : 'caution',
    });
  } else {
    factors.push({
      label: 'Maximum Temperature',
      value: `Up to ${maxWeek}°C`,
      impact: 'Daytime highs remain moderate in the 7-day outlook.',
      status: 'ok',
    });
  }

  // 3. Humidity check
  if (weather.humidityPercent >= profile.highHumidityPct) {
    score += 20;
    factors.push({
      label: 'Relative Humidity',
      value: `${weather.humidityPercent}%`,
      impact: 'Higher humidity can extend morning leaf wetness.',
      status: 'caution',
    });
  } else {
    factors.push({
      label: 'Relative Humidity',
      value: `${weather.humidityPercent}%`,
      impact: 'Moderate humidity supports quicker canopy drying.',
      status: 'ok',
    });
  }

  // 4. Rain probability (next 72h)
  if (maxRainProb >= profile.rainWatchPct) {
    score += 18;
    factors.push({
      label: 'Rain Probability (72h)',
      value: `Up to ${maxRainProb}%`,
      impact: 'Check drainage channels and avoid late irrigation.',
      status: maxRainProb >= 70 ? 'high' : 'caution',
    });
  } else {
    factors.push({
      label: 'Rain Probability (72h)',
      value: `Up to ${maxRainProb}%`,
      impact: 'Low short-term rainfall concern in forecast.',
      status: 'ok',
    });
  }

  // 5. Wind speed check
  if (weather.windSpeedKmh >= profile.windWatchKmh) {
    score += 10;
    factors.push({
      label: 'Wind Speed',
      value: `${weather.windSpeedKmh} km/h`,
      impact: 'Breezy conditions; check taller stems or nursery covers.',
      status: 'caution',
    });
  }

  const finalScore = Math.min(95, Math.max(10, score));
  const level = finalScore >= 60 ? 'High' : finalScore >= 38 ? 'Moderate' : 'Low';

  const summary =
    level === 'High'
      ? `Multiple forecast watchpoints (min ${minWeek}°C, ${weather.humidityPercent}% humidity, ${maxRainProb}% rain chance) suggest closer daily field checks.`
      : level === 'Moderate'
      ? `Some weather watchpoints are present (low ${minWeek}°C, ${weather.humidityPercent}% humidity). Routine morning monitoring is advised.`
      : `Current forecast conditions appear relatively mild for ${profile.name} monitoring. Continue standard field observations.`;

  const summaryTe =
    level === 'High'
      ? `రాబోయే రోజుల్లో చలి (${minWeek}°C), తేమ (${weather.humidityPercent}%), వర్షపు అవకాశం (${maxRainProb}%) ఎక్కువగా ఉండవచ్చు. పొలాన్ని రోజూ జాగ్రత్తగా గమనించండి.`
      : level === 'Moderate'
      ? `కొంత చలి (${minWeek}°C) మరియు తేమ (${weather.humidityPercent}%) ఉంది. ఉదయం సమయంలో పొలాన్ని ఒకసారి పరిశీలించండి.`
      : `ప్రస్తుత వాతావరణం సాధారణంగా ఉంది. ఎప్పటిలాగే మీ పొలాన్ని గమనిస్తూ ఉండండి.`;

  const advisories = [
    {
      priority: minWeek <= profile.coolWatchC ? 'Priority' : 'Routine',
      title:
        minWeek <= profile.coolWatchC
          ? 'Cool weather watch'
          : 'Routine temperature check',
      titleTe:
        minWeek <= profile.coolWatchC
          ? 'చలి పరిస్థితులు ఉండే అవకాశం ఉంది'
          : 'సాధారణ ఉష్ణోగ్రత పరిశీలన',
      description:
        minWeek <= profile.coolWatchC
          ? `Overnight lows near ${minWeek}°C are forecast. Walk shaded edges of the field after sunrise.`
          : `Forecast lows stay near ${minWeek}°C. Keep regular observation notes.`,
      descriptionTe:
        minWeek <= profile.coolWatchC
          ? `రాత్రి వేళలో చలి ${minWeek}°C వరకు ఉండవచ్చు. ఉదయం మీ పొలాన్ని గమనించండి.`
          : `రాత్రి ఉష్ణోగ్రత సుమారు ${minWeek}°C ఉంటుంది. సాధారణంగా గమనించండి.`,
    },
    {
      priority: weather.humidityPercent >= profile.highHumidityPct ? 'Monitor' : 'Check',
      title: 'Check morning dew & leaf surfaces',
      titleTe: 'ఉదయం మంచు మరియు ఆకులను చూడండి',
      description:
        weather.humidityPercent >= profile.highHumidityPct
          ? `Humidity is ${weather.humidityPercent}%. Look for lingering dew or discoloration on lower leaves.`
          : `Humidity is ${weather.humidityPercent}%. Continue routine leaf checks during weekly walks.`,
      descriptionTe:
        weather.humidityPercent >= profile.highHumidityPct
          ? `తేమ శాతం ${weather.humidityPercent}% ఉంది. ఆకులపై మంచు ఎక్కువగా ఉందేమో చూడండి.`
          : `తేమ శాతం ${weather.humidityPercent}% ఉంది. వారానికి ఒకసారి ఆకులను పరిశీలించండి.`,
    },
    {
      priority: maxRainProb >= profile.rainWatchPct ? 'Monitor' : 'Routine',
      title:
        maxRainProb >= profile.rainWatchPct
          ? 'Check field drainage before rain'
          : 'Confirm with local experts if unsure',
      titleTe:
        maxRainProb >= profile.rainWatchPct
          ? 'వర్షం ముందు కాలువలను శుభ్రం చేయండి'
          : 'సందేహం ఉంటే అధికారులను అడగండి',
      description:
        maxRainProb >= profile.rainWatchPct
          ? `Up to ${maxRainProb}% rain probability over the next 3 days. Keep bund outlets clear.`
          : 'For pest or treatment decisions, consult local extension officers or Krishi Vigyan Kendra (KVK).',
      descriptionTe:
        maxRainProb >= profile.rainWatchPct
          ? `రాబోయే 3 రోజుల్లో ${maxRainProb}% వర్షపు అవకాశం ఉంది. పొలంలో నీరు నిల్వకుండా చూసుకోండి.`
          : 'పంట సమస్యలపై ఖచ్చితమైన సలహా కోసం స్థానిక వ్యవసాయ అధికారులను సంప్రదించండి.',
    },
  ];

  return {
    id: profile.id,
    name: profile.name,
    localName: profile.localName,
    stage,
    preferredRange: `Cool watch <${profile.coolWatchC}°C`,
    checklist: profile.checklist.en,
    checklistByLang: profile.checklist,
    risk: {
      level,
      score: finalScore,
      summary,
      summaryTe,
      factors,
    },
    advisories,
  };
}

export function evaluateAllCrops(weather, forecast = []) {
  return ['paddy', 'maize', 'wheat', 'chilli'].map((id) =>
    evaluateCropRisk(id, weather, forecast)
  );
}
