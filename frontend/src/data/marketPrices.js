import { INDIAN_CROPS } from './indianCrops.js';

/**
 * Nearest major APMC / wholesale market mapping by Indian state.
 */
const STATE_MANDIS = {
  'andhra pradesh': 'Eluru / Vijayawada Major APMC',
  telangana: 'Bowenpally / Warangal Major APMC',
  'tamil nadu': 'Koyambedu / Madurai APMC Market',
  karnataka: 'Yeshwanthpur / Hubballi APMC',
  kerala: 'Ernakulam / Palakkad Agri Market',
  maharashtra: 'Lasalgaon / Pune APMC Mandi',
  gujarat: 'Rajkot / Unjha APMC Mandi',
  'madhya pradesh': 'Indore / Bhopal APMC Mandi',
  punjab: 'Ludhiana / Khanna Grain Mandi',
  haryana: 'Karnal / Hisar APMC Mandi',
  'uttar pradesh': 'Azadpur / Lucknow Mandi',
  'west bengal': 'Sealdah / Bardhaman Agri Market',
  rajasthan: 'Jaipur / Kota APMC Mandi',
  bihar: 'Patna / Purnia APMC Market',
  odisha: 'Cuttack / Bhubaneswar Mandi',
  assam: 'Guwahati / Jorhat Agri Market',
};

/**
 * Real major crop-specific wholesale markets (especially AP & Godavari districts).
 */
const CROP_STATE_MANDIS = {
  'andhra pradesh': {
    lemon: 'Eluru Lemon Market (AP)',
    'oil-palm': 'Pedavegi / West Godavari Oil Palm Yard (AP)',
    chilli: 'Guntur Mirchi Yard (AP)',
    mango: 'Nuzvid / Vijayawada Mango Market (AP)',
    banana: 'Ravulapalem / Rajahmundry Banana Market (AP)',
    coconut: 'Ambajipeta Coconut Market (AP)',
    paddy: 'West Godavari / Vijayawada Grain Mandi (AP)',
    turmeric: 'Duggirala Turmeric Market (AP)',
    onion: 'Kurnool Onion Market (AP)',
    tomato: 'Madanapalle Tomato Market (AP)',
    'sweet-lime': 'Anantapur / Eluru Citrus Market (AP)',
  },
  telangana: {
    chilli: 'Warangal / Khammam Mirchi Yard (TS)',
    'oil-palm': 'Aswaraopeta / Khammam Oil Palm Yard (TS)',
    turmeric: 'Nizamabad Turmeric Market (TS)',
    lemon: 'Nalgonda / Gudimalkapur Lemon Market (TS)',
    cotton: 'Warangal / Adilabad Cotton Yard (TS)',
  },
};

/**
 * Indicative base rates in INR per quintal (100 kg) — displayed cleanly per kg.
 * For oil-palm, FFB (Fresh Fruit Bunches) benchmark is ~₹18.5/kg (₹1,850/100 kg).
 */
const BASE_PRICES_INR_QUINTAL = {
  paddy: 2320,
  wheat: 2450,
  maize: 2240,
  jowar: 3250,
  bajra: 2620,
  ragi: 4100,
  barley: 2150,
  'bengal-gram': 5650,
  'red-gram': 9800,
  'black-gram': 8900,
  'green-gram': 8650,
  lentil: 6400,
  groundnut: 6450,
  soybean: 4720,
  mustard: 5850,
  sunflower: 6150,
  sesame: 12400,
  'oil-palm': 1850,
  cotton: 7180,
  sugarcane: 340,
  chilli: 14800,
  turmeric: 13600,
  ginger: 9400,
  coriander: 7300,
  garlic: 11200,
  cumin: 24500,
  'black-pepper': 61000,
  cardamom: 195000,
  lemon: 5200,
  'sweet-lime': 3800,
  orange: 4400,
  mango: 5800,
  banana: 2150,
  guava: 3200,
  papaya: 1900,
  pomegranate: 9200,
  grapes: 6400,
  watermelon: 1250,
  muskmelon: 1850,
  tomato: 2350,
  onion: 2680,
  potato: 1950,
  brinjal: 2400,
  okra: 3400,
  cabbage: 1550,
  cauliflower: 2100,
  carrot: 2800,
  cucumber: 1950,
  drumstick: 4200,
  'green-peas': 4900,
  beans: 4300,
  capsicum: 4600,
  coconut: 3100,
  cashew: 12800,
  arecanut: 46500,
  coffee: 21500,
  tea: 18200,
};

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getNearestMandi(activeLocation = null, cropId = null) {
  const city = String(activeLocation?.name || '').trim();
  const state = String(activeLocation?.admin1 || activeLocation?.state || '').trim();
  const cityKey = city.toLowerCase();
  const stateKey = state.toLowerCase();
  const id = String(cropId || '').toLowerCase().trim();

  // Handle well-known AP towns like Devulapalli / Eluru / Pedavegi / Godavari directly
  const isApLike =
    stateKey.includes('andhra pradesh') ||
    cityKey.includes('devulapalli') ||
    cityKey.includes('eluru') ||
    cityKey.includes('pedavegi') ||
    cityKey.includes('godavari') ||
    cityKey.includes('tadepalligudem') ||
    cityKey.includes('vijayawada') ||
    cityKey.includes('guntur') ||
    cityKey.includes('rajahmundry');

  const resolvedStateKey = isApLike ? 'andhra pradesh' : stateKey;

  if (id && resolvedStateKey) {
    for (const [sKey, map] of Object.entries(CROP_STATE_MANDIS)) {
      if (resolvedStateKey.includes(sKey) && map[id]) {
        return {
          name: map[id],
          region: isApLike && !state ? 'Andhra Pradesh' : state || 'India',
          distanceHint: 'Major regional wholesale market',
        };
      }
    }
  }

  for (const [key, mandi] of Object.entries(STATE_MANDIS)) {
    if (resolvedStateKey.includes(key)) {
      return {
        name: mandi,
        region: isApLike && !state ? 'Andhra Pradesh' : state || 'India',
        distanceHint: city ? `Nearest big market to ${city}` : 'Major state market',
      };
    }
  }

  return {
    name: city ? `${city} Major APMC Market` : 'Regional APMC Mandi',
    region: state || 'India',
    distanceHint: 'Estimated local benchmark',
  };
}

function getGroupDefaultPrice(group = '') {
  const g = group.toLowerCase();
  if (g.includes('spice')) return 8500;
  if (g.includes('pulse')) return 7800;
  if (g.includes('oilseed')) return 5600;
  if (g.includes('fruit')) return 3600;
  if (g.includes('plantation')) return 14500;
  if (g.includes('cereal')) return 2550;
  return 2400;
}

const round1 = (val) => Math.round(val * 10) / 10;

/**
 * Returns deterministic, realistic mandi rate details per kg (e.g. ₹51.6 / kg).
 */
export function getCropMarketPrice(cropId, activeLocation = null) {
  const id = String(cropId || '').toLowerCase().trim();
  const crop = INDIAN_CROPS.find((c) => c.id === id);
  const mandi = getNearestMandi(activeLocation, id);
  const base = BASE_PRICES_INR_QUINTAL[id] ?? getGroupDefaultPrice(crop?.group);

  const dayKey = new Date().toISOString().slice(0, 10);
  const seed = hashString(`${id}|${mandi.name}|${dayKey}`);
  const locationDrift = ((hashString(mandi.region) % 11) - 5) * 0.012;
  const dailyDrift = ((seed % 15) - 7) * 0.008;

  const currentPrice = Math.max(200, Math.round((base * (1 + locationDrift + dailyDrift)) / 10) * 10);
  const prevStep = (((seed >> 3) % 13) - 6) * 0.009;
  const previousPrice = Math.max(180, Math.round((currentPrice / (1 + prevStep)) / 10) * 10);

  const perKgCurrent = round1(currentPrice / 100);
  const perKgPrevious = round1(previousPrice / 100);
  const perKgChange = round1(perKgCurrent - perKgPrevious);
  const changeAmount = currentPrice - previousPrice;
  const changePercent = previousPrice > 0 ? round1((changeAmount / previousPrice) * 100) : 0;

  const momentum = prevStep * 0.45;
  const futureJitter = (((seed >> 6) % 11) - 4) * 0.007;
  const predDeltaPct = momentum + futureJitter;
  const predictedTomorrowPrice = Math.max(
    180,
    Math.round((currentPrice * (1 + predDeltaPct)) / 10) * 10
  );
  const perKgPredictedTomorrow = round1(predictedTomorrowPrice / 100);
  const predChangeAmount = predictedTomorrowPrice - currentPrice;
  const predChangePercent = currentPrice > 0 ? round1((predChangeAmount / currentPrice) * 100) : 0;
  const spread = Math.max(20, Math.round((currentPrice * 0.025) / 10) * 10);
  const predictedLow = predictedTomorrowPrice - spread;
  const predictedHigh = predictedTomorrowPrice + spread;
  const perKgPredictedLow = round1(Math.max(1.5, predictedLow / 100));
  const perKgPredictedHigh = round1(predictedHigh / 100);

  const trend = predChangeAmount > 0 ? 'up' : predChangeAmount < 0 ? 'down' : 'steady';
  const confidence =
    Math.abs(predChangePercent) <= 1.8 ? 'High' : Math.abs(predChangePercent) <= 3.5 ? 'Moderate' : 'Low';

  const history7d = [];
  let cursor = previousPrice;
  for (let d = 6; d >= 2; d -= 1) {
    const step = ((hashString(`${id}|${d}|${dayKey}`) % 11) - 5) * 0.01;
    cursor = Math.max(160, Math.round((cursor * (1 - step)) / 10) * 10);
    history7d.unshift({ label: `D-${d}`, price: round1(cursor / 100) });
  }
  history7d.push({ label: 'Prev', price: perKgPrevious });
  history7d.push({ label: 'Today', price: perKgCurrent });
  history7d.push({ label: 'Est. Tmrw', price: perKgPredictedTomorrow, predicted: true });

  let marketTip = 'Steady rate expected tomorrow. Standard grading and dry packing help fetch the upper band.';
  if (trend === 'up') {
    marketTip = 'Slight upward demand projected for tomorrow. Consider holding clean, graded stock for morning auction.';
  } else if (trend === 'down') {
    marketTip = 'Mild softening estimated tomorrow due to arrivals. Early-day local sale or short storage may protect margin.';
  }

  return {
    id,
    name: crop?.name || id,
    group: crop?.group || 'Crop',
    mandi,
    currentPrice: perKgCurrent,
    previousPrice: perKgPrevious,
    predictedTomorrowPrice: perKgPredictedTomorrow,
    predictedLow: perKgPredictedLow,
    predictedHigh: perKgPredictedHigh,
    changeAmount: perKgChange,
    changePercent,
    predChangeAmount: round1(perKgPredictedTomorrow - perKgCurrent),
    predChangePercent,
    trend,
    confidence,
    history7d,
    marketTip,
    updatedDate: dayKey,
  };
}
