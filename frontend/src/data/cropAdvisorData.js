import { INDIAN_CROPS } from './indianCrops.js';

export const SOIL_TYPES = [
  { id: 'alluvial', name: 'Alluvial Soil', nameTe: 'ఒండ్రు నేల' },
  { id: 'black', name: 'Black Cotton (Regur)', nameTe: 'నల్ల రేగడి నేల' },
  { id: 'red', name: 'Red Soil', nameTe: 'ఎర్ర నేల' },
  { id: 'loamy', name: 'Loamy Soil', nameTe: 'లోమీ / సారవంతమైన నేల' },
  { id: 'sandy-loam', name: 'Sandy Loam', nameTe: 'ఇసుక ఒండ్రు నేల' },
  { id: 'laterite', name: 'Laterite Soil', nameTe: 'లేటరైట్ నేల' },
  { id: 'clay', name: 'Clay Soil', nameTe: 'బంకమట్టి నేల' },
];

const SPECIFIC_PROFILES = {
  paddy: {
    soils: ['alluvial', 'clay', 'loamy'],
    season: 'Kharif / Rabi',
    duration: '120–150 days',
    water: 'High',
    bestStates: ['andhra pradesh', 'telangana', 'tamil nadu', 'punjab', 'haryana', 'west bengal', 'odisha', 'bihar'],
    advantages: [
      'Strong MSP support and steady local mandi demand year-round.',
      'Well-understood agronomy with widely available tolerant seed varieties.',
      'High grain yield in fertile alluvial and water-retentive clay soils.',
    ],
    disadvantages: [
      'Requires heavy irrigation; vulnerable during drought or irregular power supply.',
      'Higher labor demand during transplanting and harvesting unless mechanized.',
      'Susceptible to blast, BPH, and stem borer during humid weather.',
    ],
  },
  wheat: {
    soils: ['alluvial', 'loamy', 'black', 'clay'],
    season: 'Rabi',
    duration: '115–135 days',
    water: 'Medium',
    bestStates: ['punjab', 'haryana', 'uttar pradesh', 'madhya pradesh', 'rajasthan', 'bihar'],
    advantages: [
      'Assured procurement and lower pest pressure during cool Rabi months.',
      'Easy to store long-term with minimal post-harvest spoilage.',
      'Good crop rotation partner after paddy or pulses.',
    ],
    disadvantages: [
      'Very sensitive to late-season heat waves during grain filling.',
      'Not ideal for warm tropical coastal winters with short cool spells.',
      'Yellow rust can spread quickly in foggy, dewy conditions.',
    ],
  },
  maize: {
    soils: ['loamy', 'alluvial', 'red', 'black'],
    season: 'Kharif / Rabi / Zaid',
    duration: '95–115 days',
    water: 'Medium',
    bestStates: ['karnataka', 'telangana', 'andhra pradesh', 'maharashtra', 'madhya pradesh', 'bihar'],
    advantages: [
      'Adaptable across seasons with strong demand from poultry and starch mills.',
      'Uses significantly less water than paddy.',
      'Fast maturity enables multiple cropping per year.',
    ],
    disadvantages: [
      'Fall armyworm attacks can cause quick yield loss if unmonitored.',
      'Cannot tolerate prolonged waterlogging in flat clay plots.',
      'Mandi prices can dip sharply during peak harvest months.',
    ],
  },
  chilli: {
    soils: ['black', 'loamy', 'red', 'sandy-loam'],
    season: 'Kharif / Rabi',
    duration: '150–180 days',
    water: 'Medium',
    bestStates: ['andhra pradesh', 'telangana', 'karnataka', 'madhya pradesh', 'maharashtra'],
    advantages: [
      'High revenue potential per acre for both green and dry red chilli.',
      'Long picking window provides staggered cash flow.',
      'Good cold-storage shelf life for dried produce.',
    ],
    disadvantages: [
      'High upfront investment in seedlings, staking, and pest management.',
      'Vulnerable to leaf curl virus transmitted by thrips and whiteflies.',
      'Market rates fluctuate strongly based on export and spice demand.',
    ],
  },
  lemon: {
    soils: ['sandy-loam', 'loamy', 'red', 'alluvial'],
    season: 'Perennial (3 flushes/yr)',
    duration: '3 yrs to first yield',
    water: 'Medium (Drip best)',
    bestStates: ['andhra pradesh', 'telangana', 'maharashtra', 'gujarat', 'tamil nadu', 'karnataka'],
    advantages: [
      'Multiple harvests every year with very high summer market prices.',
      'Long productive orchard life (15–20+ years) once established.',
      'Lower daily labor than seasonal vegetables; works well with drip irrigation.',
    ],
    disadvantages: [
      'Initial 2–3 year wait period before commercial income begins.',
      'Citrus canker and leaf miner require regular monitoring and pruning.',
      'Sensitive to waterlogging around the root zone and trunk base.',
    ],
  },
  'sweet-lime': {
    soils: ['loamy', 'black', 'sandy-loam', 'red'],
    season: 'Perennial',
    duration: '3–4 yrs to first yield',
    water: 'Medium',
    bestStates: ['telangana', 'andhra pradesh', 'maharashtra', 'karnataka', 'gujarat'],
    advantages: [
      'Consistent juice-market demand across urban and regional mandis.',
      'Good orchard longevity with predictable seasonal harvests.',
      'Responds very well to drip fertigation and balanced micronutrients.',
    ],
    disadvantages: [
      'Needs careful protection from gummosis and trunk rot.',
      'Long gestation period ties up capital in early years.',
      'Fruit drop can occur under sudden temperature spikes or water stress.',
    ],
  },
  orange: {
    soils: ['loamy', 'black', 'laterite', 'alluvial'],
    season: 'Perennial',
    duration: '4 yrs to first yield',
    water: 'Medium',
    bestStates: ['maharashtra', 'madhya pradesh', 'karnataka', 'assam', 'punjab'],
    advantages: [
      'Premium fresh-fruit demand and strong regional branding potential.',
      'Good income per acre in suitable subtropical climates.',
      'Can be intercropped with pulses or vegetables during early orchard years.',
    ],
    disadvantages: [
      'Susceptible to citrus greening and scab if uncertified saplings are used.',
      'Needs strict soil drainage and micronutrient management.',
      'Post-harvest transport bruising reduces market grade.',
    ],
  },
  cotton: {
    soils: ['black', 'alluvial', 'loamy', 'red'],
    season: 'Kharif',
    duration: '150–180 days',
    water: 'Low–Medium',
    bestStates: ['gujarat', 'maharashtra', 'telangana', 'andhra pradesh', 'haryana', 'punjab'],
    advantages: [
      'Deep root system handles moderate dry spells well in black cotton soil.',
      'Strong textile industry demand and MSP benchmark.',
      'Non-perishable harvest allows holding for better prices.',
    ],
    disadvantages: [
      'Pink bollworm and sucking pests can severely impact boll quality.',
      'Manual picking adds significant labor cost.',
      'Excess rain during boll opening damages lint color and grade.',
    ],
  },
  groundnut: {
    soils: ['sandy-loam', 'red', 'loamy'],
    season: 'Kharif / Rabi',
    duration: '105–125 days',
    water: 'Low–Medium',
    bestStates: ['gujarat', 'andhra pradesh', 'tamil nadu', 'karnataka', 'rajasthan', 'odisha'],
    advantages: [
      'Fixes atmospheric nitrogen, improving soil fertility for the next crop.',
      'Drought-tolerant oilseed with good oil-mill and confectionery demand.',
      'Haulms provide nutritious fodder for livestock.',
    ],
    disadvantages: [
      'Hard clay soils restrict pegging and make harvesting difficult.',
      'Aflatoxin risk if pods are stored with high moisture.',
      'Tikka leaf spot can reduce yield in prolonged wet spells.',
    ],
  },
  tomato: {
    soils: ['loamy', 'sandy-loam', 'red', 'alluvial'],
    season: 'All Year (Rabi / Kharif)',
    duration: '90–120 days',
    water: 'Medium',
    bestStates: ['andhra pradesh', 'karnataka', 'maharashtra', 'madhya pradesh', 'telangana', 'tamil nadu'],
    advantages: [
      'Quick harvest cycle with strong income potential during supply shortages.',
      'High yield per acre with hybrid varieties and drip staking.',
      'Daily market demand in every local mandi.',
    ],
    disadvantages: [
      'Very high price volatility — bumper harvests can drop rates sharply.',
      'Perishable fruit requires fast transport and grading.',
      'Prone to early/late blight and viral leaf curl in humid weather.',
    ],
  },
  onion: {
    soils: ['loamy', 'sandy-loam', 'alluvial', 'black'],
    season: 'Kharif / Late Kharif / Rabi',
    duration: '110–140 days',
    water: 'Medium',
    bestStates: ['maharashtra', 'karnataka', 'madhya pradesh', 'gujarat', 'bihar', 'andhra pradesh'],
    advantages: [
      'Essential household staple with massive domestic and export demand.',
      'Rabi onions store well for 4–6 months in ventilated storage.',
      'Fits cleanly into vegetable crop rotations.',
    ],
    disadvantages: [
      'High sensitivity to unseasonal rain near harvest (bulb rotting).',
      'Heavy price swings influenced by government export policies.',
      'Requires raised beds and good thrips control.',
    ],
  },
  mango: {
    soils: ['alluvial', 'red', 'laterite', 'loamy'],
    season: 'Perennial (Summer Harvest)',
    duration: '4–5 yrs to first yield',
    water: 'Low–Medium',
    bestStates: ['andhra pradesh', 'telangana', 'uttar pradesh', 'maharashtra', 'gujarat', 'karnataka'],
    advantages: [
      'Iconic seasonal fruit with strong domestic, pulp, and export demand.',
      'Mature orchards tolerate dry spells better than annual crops.',
      'Intercropping with pulses or turmeric works well in young orchards.',
    ],
    disadvantages: [
      'Alternate-bearing habit can cause uneven income across years.',
      'Unseasonal rain or windstorms during flowering hurt fruit set.',
      'Long wait period before full orchard profitability.',
    ],
  },
  banana: {
    soils: ['alluvial', 'loamy', 'clay', 'black'],
    season: 'All Year',
    duration: '11–13 months',
    water: 'High',
    bestStates: ['tamil nadu', 'maharashtra', 'gujarat', 'andhra pradesh', 'karnataka', 'kerala'],
    advantages: [
      'Very high gross income per acre with tissue-culture plants.',
      'Predictable 11–13 month harvest cycle with steady market demand.',
      'Leaves and stems also bring secondary local value.',
    ],
    disadvantages: [
      'Requires assured irrigation and regular fertigation.',
      'Strong cyclone or wind gusts can lodge tall fruiting plants.',
      'Sigatoka leaf spot and wilt require disciplined sanitation.',
    ],
  },
  'oil-palm': {
    soils: ['alluvial', 'loamy', 'red', 'laterite'],
    season: 'Perennial (Year-round FFB)',
    duration: '3–4 yrs to first yield',
    water: 'High (Drip essential)',
    bestStates: ['andhra pradesh', 'telangana', 'karnataka', 'tamil nadu', 'kerala', 'odisha'],
    advantages: [
      'Major high-income plantation crop in AP & Godavari districts with assured factory buyback.',
      'Harvested every 10–15 days year-round once mature, giving steady monthly cash flow.',
      'Productive lifespan of 25–30 years with lower annual land-prep labor than field crops.',
    ],
    disadvantages: [
      'Requires assured daily drip irrigation and reliable water/power supply.',
      '3–4 year initial gestation period before commercial Fresh Fruit Bunch (FFB) income.',
      'FFB must reach the collection center quickly (within 24 hrs) to keep oil quality high.',
    ],
  },
  potato: {
    soils: ['sandy-loam', 'loamy', 'alluvial'],
    season: 'Rabi',
    duration: '90–110 days',
    water: 'Medium',
    bestStates: ['uttar pradesh', 'west bengal', 'bihar', 'punjab', 'gujarat', 'madhya pradesh'],
    advantages: [
      'High caloric yield in a short 3-month cool-season cycle.',
      'Cold-storage infrastructure allows holding for better off-season prices.',
      'Strong demand from both households and chips/processing units.',
    ],
    disadvantages: [
      'Needs cool weather; poor tuber formation in hot regions.',
      'Late blight can destroy fields rapidly during foggy spells.',
      'Seed tuber cost makes up a large share of upfront investment.',
    ],
  },
};

function getGroupFallback(group = '') {
  const g = group.toLowerCase();
  if (g.includes('pulse')) {
    return {
      soils: ['loamy', 'black', 'red', 'alluvial'],
      season: 'Kharif / Rabi',
      duration: '90–120 days',
      water: 'Low',
      bestStates: [],
      advantages: [
        'Low water requirement and ideal for rainfed or limited-irrigation farms.',
        'Naturally fixes nitrogen in soil, lowering fertilizer need for the next crop.',
        'Good protein crop demand and manageable storage life.',
      ],
      disadvantages: [
        'Pod borer and wilt need timely scouting during flowering.',
        'Excess rain during pod maturity can damage grain quality.',
        'Yields are generally lower per acre than intensive irrigated cereals.',
      ],
    };
  }
  if (g.includes('fruit') || g.includes('plantation')) {
    return {
      soils: ['loamy', 'red', 'laterite', 'alluvial'],
      season: 'Perennial / Seasonal',
      duration: '2–4 yrs (orchard)',
      water: 'Medium',
      bestStates: [],
      advantages: [
        'Higher long-term revenue per acre than staple grains.',
        'Works well with drip irrigation and organic mulching.',
        'Strong urban and retail consumer demand.',
      ],
      disadvantages: [
        'Higher initial investment in quality saplings and layout.',
        'Wait period before reaching full commercial yield.',
        'Requires pruning, drainage, and post-harvest care.',
      ],
    };
  }
  if (g.includes('spice')) {
    return {
      soils: ['loamy', 'black', 'red', 'sandy-loam'],
      season: 'Kharif / Rabi',
      duration: '120–240 days',
      water: 'Medium',
      bestStates: [],
      advantages: [
        'High value per kg with strong domestic and export demand.',
        'Dried spices store easily, letting farmers wait for fair prices.',
        'Good returns even on smaller farm plots.',
      ],
      disadvantages: [
        'Sensitive to waterlogging and fungal root/rhizome rot.',
        'Market prices can fluctuate steeply year to year.',
        'Labor-intensive harvesting, drying, and grading.',
      ],
    };
  }
  return {
    soils: ['loamy', 'alluvial', 'sandy-loam', 'red'],
    season: 'Kharif / Rabi',
    duration: '80–120 days',
    water: 'Medium',
    bestStates: [],
    advantages: [
      'Short-to-medium crop cycle offers quick return on investment.',
      'Good local market demand across regional mandis.',
      'Supports crop diversification to reduce single-crop risk.',
    ],
    disadvantages: [
      'Needs regular monitoring for pests, weeds, and soil moisture.',
      'Perishable produce requires timely harvest and transport.',
      'Price swings during peak local harvest weeks.',
    ],
  };
}

export function getCropStarterDetails(cropId, soilTypeId = 'loamy', activeLocation = null) {
  const id = String(cropId || '').toLowerCase().trim();
  const crop = INDIAN_CROPS.find((c) => c.id === id);
  const profile = SPECIFIC_PROFILES[id] || getGroupFallback(crop?.group);
  const stateKey = String(activeLocation?.admin1 || activeLocation?.state || '').toLowerCase();

  const soilMatch = profile.soils.includes(soilTypeId);
  const regionMatch =
    stateKey && profile.bestStates.length > 0
      ? profile.bestStates.some((s) => stateKey.includes(s))
      : false;

  let suitability = 'Moderate Fit';
  let suitabilityTone = 'amber';
  if (soilMatch && regionMatch) {
    suitability = 'Excellent Match';
    suitabilityTone = 'emerald';
  } else if (soilMatch || regionMatch) {
    suitability = 'Good Match';
    suitabilityTone = 'green';
  } else {
    suitability = 'Check Local Soil Test';
    suitabilityTone = 'slate';
  }

  const suitableSoilNames = profile.soils
    .map((sid) => SOIL_TYPES.find((s) => s.id === sid)?.name || sid)
    .join(', ');

  return {
    id,
    name: crop?.name || id,
    group: crop?.group || 'Crop',
    suitability,
    suitabilityTone,
    soilMatch,
    regionMatch,
    suitableSoilNames,
    season: profile.season,
    duration: profile.duration,
    water: profile.water,
    advantages: profile.advantages,
    disadvantages: profile.disadvantages,
  };
}
