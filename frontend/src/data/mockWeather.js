/**
 * Sample weather and crop dataset for FieldFrost prototype development.
 *
 * IMPORTANT: All values below are static placeholder figures created for UI
 * demonstration only. They are NOT live weather readings and are NOT
 * scientifically validated agronomic thresholds.
 */

export const SAMPLE_LOCATIONS = [
  {
    id: 'visakhapatnam',
    name: 'Visakhapatnam',
    fullLabel: 'Visakhapatnam, Andhra Pradesh',
    regionLabel: 'Coastal Andhra (Sample Region)',
    coordinates: '17.6868° N, 83.2185° E',
    summary: {
      location: 'Visakhapatnam',
      temperatureC: 19,
      feelsLikeC: 18,
      condition: 'Cool, partly cloudy morning',
      humidityPercent: 78,
      windSpeedKmh: 11,
      windDirection: 'NE',
      rainProbabilityPercent: 20,
      dewPointC: 15,
    },
    forecast: [
      { day: 'Sat', date: 'Dec 19', minTemp: 17, maxTemp: 27, humidity: 78, windKmh: 11, rainChance: 20 },
      { day: 'Sun', date: 'Dec 20', minTemp: 16, maxTemp: 26, humidity: 81, windKmh: 13, rainChance: 30 },
      { day: 'Mon', date: 'Dec 21', minTemp: 15, maxTemp: 26, humidity: 82, windKmh: 10, rainChance: 25 },
      { day: 'Tue', date: 'Dec 22', minTemp: 14, maxTemp: 25, humidity: 84, windKmh: 9, rainChance: 15 },
      { day: 'Wed', date: 'Dec 23', minTemp: 15, maxTemp: 27, humidity: 76, windKmh: 12, rainChance: 10 },
      { day: 'Thu', date: 'Dec 24', minTemp: 16, maxTemp: 28, humidity: 74, windKmh: 14, rainChance: 10 },
      { day: 'Fri', date: 'Dec 25', minTemp: 17, maxTemp: 28, humidity: 72, windKmh: 11, rainChance: 15 },
    ],
  },
  {
    id: 'vijayawada',
    name: 'Vijayawada',
    fullLabel: 'Vijayawada, Andhra Pradesh',
    regionLabel: 'Krishna Basin (Sample Region)',
    coordinates: '16.5062° N, 80.6480° E',
    summary: {
      location: 'Vijayawada',
      temperatureC: 18,
      feelsLikeC: 17,
      condition: 'Misty early morning',
      humidityPercent: 82,
      windSpeedKmh: 9,
      windDirection: 'ENE',
      rainProbabilityPercent: 15,
      dewPointC: 15,
    },
    forecast: [
      { day: 'Sat', date: 'Dec 19', minTemp: 16, maxTemp: 28, humidity: 82, windKmh: 9, rainChance: 15 },
      { day: 'Sun', date: 'Dec 20', minTemp: 15, maxTemp: 28, humidity: 80, windKmh: 10, rainChance: 10 },
      { day: 'Mon', date: 'Dec 21', minTemp: 15, maxTemp: 27, humidity: 79, windKmh: 8, rainChance: 20 },
      { day: 'Tue', date: 'Dec 22', minTemp: 14, maxTemp: 27, humidity: 81, windKmh: 9, rainChance: 15 },
      { day: 'Wed', date: 'Dec 23', minTemp: 15, maxTemp: 29, humidity: 75, windKmh: 11, rainChance: 5 },
      { day: 'Thu', date: 'Dec 24', minTemp: 16, maxTemp: 29, humidity: 73, windKmh: 12, rainChance: 5 },
      { day: 'Fri', date: 'Dec 25', minTemp: 16, maxTemp: 30, humidity: 71, windKmh: 10, rainChance: 10 },
    ],
  },
  {
    id: 'anantapur',
    name: 'Anantapur',
    fullLabel: 'Anantapur, Andhra Pradesh',
    regionLabel: 'Rayalaseema (Sample Region)',
    coordinates: '14.6819° N, 77.6006° E',
    summary: {
      location: 'Anantapur',
      temperatureC: 16,
      feelsLikeC: 15,
      condition: 'Cool, clear dry morning',
      humidityPercent: 54,
      windSpeedKmh: 14,
      windDirection: 'E',
      rainProbabilityPercent: 5,
      dewPointC: 8,
    },
    forecast: [
      { day: 'Sat', date: 'Dec 19', minTemp: 13, maxTemp: 27, humidity: 54, windKmh: 14, rainChance: 5 },
      { day: 'Sun', date: 'Dec 20', minTemp: 12, maxTemp: 27, humidity: 52, windKmh: 15, rainChance: 5 },
      { day: 'Mon', date: 'Dec 21', minTemp: 12, maxTemp: 26, humidity: 50, windKmh: 16, rainChance: 10 },
      { day: 'Tue', date: 'Dec 22', minTemp: 11, maxTemp: 26, humidity: 49, windKmh: 14, rainChance: 5 },
      { day: 'Wed', date: 'Dec 23', minTemp: 12, maxTemp: 28, humidity: 51, windKmh: 13, rainChance: 5 },
      { day: 'Thu', date: 'Dec 24', minTemp: 13, maxTemp: 28, humidity: 53, windKmh: 12, rainChance: 10 },
      { day: 'Fri', date: 'Dec 25', minTemp: 14, maxTemp: 29, humidity: 55, windKmh: 11, rainChance: 10 },
    ],
  },
];

export const DATA_NOTICE = {
  label: 'Sample data',
  location: SAMPLE_LOCATIONS[0].fullLabel,
  locationId: SAMPLE_LOCATIONS[0].id,
  regionLabel: SAMPLE_LOCATIONS[0].regionLabel,
  coordinates: SAMPLE_LOCATIONS[0].coordinates,
  season: 'Rabi / Winter Season',
  lastUpdated: 'Sample snapshot · December 19 (static)',
};

export const SAMPLE_WEATHER_SUMMARY = SAMPLE_LOCATIONS[0].summary;
export const SAMPLE_SEVEN_DAY_FORECAST = SAMPLE_LOCATIONS[0].forecast;

export const CROPS = [
  {
    id: 'paddy',
    name: 'Paddy',
    localName: 'Rice (Rabi)',
    stage: 'Vegetative / Early Tillering (example)',
    preferredRange: '20°C – 32°C',
    risk: {
      level: 'Moderate',
      score: 48,
      summary:
        'Cool overnight minimums combined with elevated morning humidity may slow early vegetative growth in sensitive nurseries.',
      factors: [
        {
          label: 'Minimum Temperature',
          value: '14°C – 17°C (7-day range)',
          impact: 'Below typical warm-season comfort for young paddy seedlings.',
          status: 'caution',
        },
        {
          label: 'Relative Humidity',
          value: '78% (sample)',
          impact: 'Prolonged morning leaf wetness can favor fungal leaf spots.',
          status: 'caution',
        },
        {
          label: 'Wind Speed',
          value: '11 km/h NE',
          impact: 'Light breeze helps air circulation after sunrise.',
          status: 'ok',
        },
        {
          label: 'Rain Probability',
          value: '20%',
          impact: 'Low immediate risk of waterlogging from rainfall.',
          status: 'ok',
        },
      ],
    },
    checklist: [
      'Inspect nursery leaves for prolonged morning dew or pale discoloration.',
      'Confirm bund drainage outlets are free of debris before light showers.',
      'Check soil water depth before deciding on evening irrigation.',
      'Record early-morning minimum temperature in low-lying plot corners.',
    ],
    advisories: [
      {
        title: 'Monitor nursery leaf moisture early in the morning',
        description:
          'Check young seedlings for prolonged dew accumulation or early discoloration, especially in shaded corners of the plot.',
        priority: 'Monitor',
      },
      {
        title: 'Avoid unnecessary overhead irrigation late in the day',
        description:
          'Watering during cooler evening hours can keep foliage damp overnight. Consider morning scheduling when soil moisture checks show water is needed.',
        priority: 'Routine',
      },
      {
        title: 'Observe field drainage channels before coastal showers',
        description:
          'With a 20%–30% sample rain chance over the next few days, verify that bund outlets remain clear of debris.',
        priority: 'Check',
      },
    ],
  },
  {
    id: 'maize',
    name: 'Maize',
    localName: 'Corn (Rabi)',
    stage: 'Early Growth / Knee-High (example)',
    preferredRange: '18°C – 30°C',
    risk: {
      level: 'Low',
      score: 26,
      summary:
        'Daytime temperatures remain mild and favorable for sample Rabi maize growth, with only minor cool-night monitoring advised.',
      factors: [
        {
          label: 'Minimum Temperature',
          value: '14°C – 17°C (7-day range)',
          impact: 'Within general tolerance for established winter maize stands.',
          status: 'ok',
        },
        {
          label: 'Relative Humidity',
          value: '78% (sample)',
          impact: 'Moderate morning dampness; inspect dense canopy rows periodically.',
          status: 'caution',
        },
        {
          label: 'Wind Speed',
          value: '11 km/h NE',
          impact: 'Gentle wind poses minimal lodging concern at early stages.',
          status: 'ok',
        },
        {
          label: 'Rain Probability',
          value: '20%',
          impact: 'Light chance of scattered drizzle; unlikely to disrupt field access.',
          status: 'ok',
        },
      ],
    },
    checklist: [
      'Check root-zone moisture 10–15 cm deep before scheduling irrigation.',
      'Walk diagonal rows after sunrise to inspect leaf whorls for stress.',
      'Note any localized frost or cold-air pockets near shaded borders.',
      'Document plant vigor notes weekly during vegetative growth.',
    ],
    advisories: [
      {
        title: 'Check root-zone moisture before irrigating',
        description:
          'Cooler winter evaporation slows soil drying. Inspect 10–15 cm below the surface before scheduling the next irrigation pass.',
        priority: 'Routine',
      },
      {
        title: 'Scout leaf whorls for dew-related stress',
        description:
          'Walk a diagonal sample of rows after sunrise to look for unusual leaf yellowing or insect activity in moist whorls.',
        priority: 'Monitor',
      },
      {
        title: 'Record overnight lows in low-lying patches',
        description:
          'Small pockets near field borders can dip a couple of degrees below nearby weather station averages.',
        priority: 'Check',
      },
    ],
  },
  {
    id: 'wheat',
    name: 'Wheat',
    localName: 'Rabi Cereal',
    stage: 'Crown Root / Tillering (example)',
    preferredRange: '12°C – 24°C',
    risk: {
      level: 'Low',
      score: 22,
      summary:
        'Cool nights generally suit winter wheat tillering. The main watchpoint in this sample is daytime warmth paired with coastal humidity.',
      factors: [
        {
          label: 'Minimum Temperature',
          value: '14°C – 17°C (7-day range)',
          impact: 'Mildly cool nights support steady early wheat development.',
          status: 'ok',
        },
        {
          label: 'Maximum Temperature',
          value: '25°C – 28°C (7-day range)',
          impact: 'Slightly warm afternoons may be monitored if sustained later in the season.',
          status: 'caution',
        },
        {
          label: 'Relative Humidity',
          value: '78% (sample)',
          impact: 'Humid coastal mornings warrant routine visual checks for rust symptoms.',
          status: 'caution',
        },
        {
          label: 'Rain Probability',
          value: '20%',
          impact: 'Low rainfall chance keeps soil aeration stable.',
          status: 'ok',
        },
      ],
    },
    checklist: [
      'Examine lower and middle leaves for spots, streaks, or powdery patches.',
      'Track afternoon high trends across the week during warm spells.',
      'Verify airflow between rows after heavy morning dew.',
      'Log tiller uniformity observations in Field Reports.',
    ],
    advisories: [
      {
        title: 'Perform routine leaf-health walks',
        description:
          'In humid morning conditions, periodically examine lower and middle leaves for spots, streaks, or powdery patches.',
        priority: 'Monitor',
      },
      {
        title: 'Track daytime warmth trends across the week',
        description:
          'Coastal winter afternoons can warm above ideal wheat ranges; keep notes on crop vigor during peak sunlight hours.',
        priority: 'Check',
      },
      {
        title: 'Maintain balanced field spacing notes',
        description:
          'Good airflow between rows helps foliage dry faster after heavy morning dew.',
        priority: 'Routine',
      },
    ],
  },
  {
    id: 'chilli',
    name: 'Chilli',
    localName: 'Capsicum annuum',
    stage: 'Flowering / Fruit Set (example)',
    preferredRange: '20°C – 30°C',
    risk: {
      level: 'High',
      score: 71,
      summary:
        'Cooler overnight dips approaching 14°C alongside 78%–84% humidity can increase stress during flowering and raise disease-watch priority.',
      factors: [
        {
          label: 'Minimum Temperature',
          value: '14°C – 17°C (7-day range)',
          impact: 'Cooler nights may contribute to flower drop or slower fruit setting.',
          status: 'high',
        },
        {
          label: 'Relative Humidity',
          value: '78% – 84% (sample)',
          impact: 'Persistent damp conditions increase concern for leaf curl and fungal issues.',
          status: 'high',
        },
        {
          label: 'Wind Speed',
          value: '11 km/h NE',
          impact: 'Light breeze helps dry canopy surfaces once morning sun breaks.',
          status: 'ok',
        },
        {
          label: 'Rain Probability',
          value: '20% – 30% (next 48h)',
          impact: 'Passing showers could briefly heighten moisture around maturing pods.',
          status: 'caution',
        },
      ],
    },
    checklist: [
      'Inspect blossoms and tender shoots daily following cooler nights.',
      'Trim excess weeds between ridges to improve morning airflow.',
      'Watch for early leaf curl or water-soaked spots on maturing pods.',
      'Consult local extension / KVK guidance before applying any treatment.',
    ],
    advisories: [
      {
        title: 'Inspect blossoms and young fruit daily',
        description:
          'Watch for premature flower drop or pale spots on tender shoots following the coolest forecasted nights (Mon–Tue in sample).',
        priority: 'Priority',
      },
      {
        title: 'Improve canopy drying and airflow',
        description:
          'Keep weed growth between ridges trimmed so morning humidity clears more quickly around lower leaves.',
        priority: 'Monitor',
      },
      {
        title: 'Consult local extension guidance before applying inputs',
        description:
          'If visual symptoms appear, confirm identification with a local agronomist or Krishi Vigyan Kendra before selecting any treatment.',
        priority: 'Check',
      },
    ],
  },
];

export const SAMPLE_FIELD_REPORTS = [
  {
    id: 'RPT-104',
    date: '2026-12-18',
    crop: 'Chilli',
    category: 'Dew / Humidity',
    severity: 'High',
    location: 'North Plot — Visakhapatnam (Sample)',
    minTempC: 15,
    humidityPercent: 83,
    description:
      'Heavy morning dew observed along western ridge. Logged for routine follow-up inspection of flowering shoots.',
    isOwnDemoReport: false,
    sourceLabel: 'Sample community report',
  },
  {
    id: 'RPT-103',
    date: '2026-12-16',
    crop: 'Paddy',
    category: 'Drainage',
    severity: 'Moderate',
    location: 'East Block — Visakhapatnam (Sample)',
    minTempC: 16,
    humidityPercent: 79,
    description:
      'Nursery drainage outlets inspected and cleared after light coastal drizzle.',
    isOwnDemoReport: false,
    sourceLabel: 'Sample community report',
  },
  {
    id: 'RPT-102',
    date: '2026-12-13',
    crop: 'Maize',
    category: 'General Health',
    severity: 'Low',
    location: 'Central Terrace — Visakhapatnam (Sample)',
    minTempC: 18,
    humidityPercent: 71,
    description:
      'Even germination and dry leaf surfaces by mid-morning. No unusual cold stress noted.',
    isOwnDemoReport: false,
    sourceLabel: 'Sample community report',
  },
  {
    id: 'RPT-101',
    date: '2026-12-10',
    crop: 'Wheat',
    category: 'Temperature Trend',
    severity: 'Low',
    location: 'South Strip — Visakhapatnam (Sample)',
    minTempC: 17,
    humidityPercent: 69,
    description:
      'Routine visual walk completed. Afternoon highs monitored for warmth.',
    isOwnDemoReport: false,
    sourceLabel: 'Sample community report',
  },
];
