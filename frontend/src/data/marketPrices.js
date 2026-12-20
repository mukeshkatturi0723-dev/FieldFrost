import { INDIAN_CROPS } from './indianCrops.js';

/**
 * Nearest APMC / Mandi mapping by Indian state (indicative reference only).
 */
const STATE_MANDIS = {
  'andhra pradesh': 'Guntur / Vijayawada APMC Mandi',
  telangana: 'Bowenpally / Warangal APMC Mandi',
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
 * Indicative base rates in INR per quintal (100 kg) for Indian crops.
 * Values are realistic reference benchmarks, NOT live Agmarknet feeds.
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

export function getNearestMandi(activeLocation = null) {
  const city = activeLocation?.name || '';
  const state = activeLocation?.admin1 || activeLocation?.state || '';
  const stateKey = state.trim().toLowerCase();

  for (const [key, mandi] of Object.entries(STATE_MANDIS)) {
    if (stateKey.includes(key)) {
      return {
        name: city ? `${city} Local APMC (${mandi.split('/')[0].trim()})` : mandi,
        region: state || 'India',
        distanceHint: city ? 'Nearest regional mandi' : 'State benchmark mandi',
      };
    }
  }

  return {
    name: city ? `${city} Nearest APMC Mandi` : 'Regional APMC Mandi',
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

/**
 * Returns deterministic, realistic mandi rate details including:
 * - Current price (INR / quintal & per kg)
 * - Previous day price + change
 * - Predicted tomorrow price (with range & confidence)
 * - 7-day trend array for mini chart
 */
export function getCropMarketPrice(cropId, activeLocation = null) {
  const id = String(cropId || '').toLowerCase().trim();
  const crop = INDIAN_CROPS.find((c) => c.id === id);
  const mandi = getNearestMandi(activeLocation);
  const base = BASE_PRICES_INR_QUINTAL[id] ?? getGroupDefaultPrice(crop?.group);

  const dayKey = new Date().toISOString().slice(0, 10);
  const seed = hashString(`${id}|${mandi.name}|${dayKey}`);
  const locationDrift = ((hashString(mandi.region) % 11) - 5) * 0.012; // ±6% regional variation
  const dailyDrift = ((seed % 15) - 7) * 0.008; // ±5.6% daily variation

  const currentPrice = Math.max(200, Math.round((base * (1 + locationDrift + dailyDrift)) / 10) * 10);

  // Previous day rate
  const prevStep = (((seed >> 3) % 13) - 6) * 0.009;
  const previousPrice = Math.max(180, Math.round((currentPrice / (1 + prevStep)) / 10) * 10);
  const changeAmount = currentPrice - previousPrice;
  const changePercent = previousPrice > 0 ? Number(((changeAmount / previousPrice) * 100).toFixed(1)) : 0;

  // Predicted tomorrow rate (like weather forecast: estimate + range + confidence)
  const momentum = prevStep * 0.45;
  const futureJitter = (((seed >> 6) % 11) - 4) * 0.007;
  const predDeltaPct = momentum + futureJitter;
  const predictedTomorrowPrice = Math.max(
    180,
    Math.round((currentPrice * (1 + predDeltaPct)) / 10) * 10
  );
  const predChangeAmount = predictedTomorrowPrice - currentPrice;
  const predChangePercent =
    currentPrice > 0 ? Number(((predChangeAmount / currentPrice) * 100).toFixed(1)) : 0;
  const spread = Math.max(20, Math.round((currentPrice * 0.025) / 10) * 10);
  const predictedLow = Math.max(160, predictedTomorrowPrice - spread);
  const predictedHigh = predictedTomorrowPrice + spread;

  const trend = predChangeAmount > 0 ? 'up' : predChangeAmount < 0 ? 'down' : 'steady';
  const confidence = Math.abs(predChangePercent) <= 1.8 ? 'High' : Math.abs(predChangePercent) <= 3.5 ? 'Moderate' : 'Low';

  // 7-day trend points ending with Today
  const history7d = [];
  let cursor = previousPrice;
  for (let d = 6; d >= 2; d -= 1) {
    const step = (((hashString(`${id}|${d}|${dayKey}`) % 11) - 5) * 0.01);
    cursor = Math.max(160, Math.round((cursor * (1 - step)) / 10) * 10);
    history7d.unshift({ label: `D-${d}`, price: cursor });
  }
  history7d.push({ label: 'Prev', price: previousPrice });
  history7d.push({ label: 'Today', price: currentPrice });
  history7d.push({ label: 'Est. Tmrw', price: predictedTomorrowPrice, predicted: true });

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
    currentPrice,
    perKgPrice: Number((currentPrice / 100).toFixed(1)),
    previousPrice,
    changeAmount,
    changePercent,
    predictedTomorrowPrice,
    predictedLow,
    predictedHigh,
    predChangeAmount,
    predChangePercent,
    trend,
    confidence,
    history7d,
    marketTip,
    updatedDate: dayKey,
  };
}
