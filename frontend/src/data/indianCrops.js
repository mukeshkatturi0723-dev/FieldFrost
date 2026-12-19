/**
 * Comprehensive catalog of major Indian crops for My Fields search & selection.
 */
export const INDIAN_CROPS = [
  { id: 'paddy', name: 'Paddy (Rice)', group: 'Cereal' },
  { id: 'wheat', name: 'Wheat', group: 'Cereal' },
  { id: 'maize', name: 'Maize (Corn)', group: 'Cereal' },
  { id: 'chilli', name: 'Chilli', group: 'Spice / Vegetable' },
  { id: 'cotton', name: 'Cotton', group: 'Cash Crop' },
  { id: 'groundnut', name: 'Groundnut (Peanut)', group: 'Oilseed' },
  { id: 'tomato', name: 'Tomato', group: 'Vegetable' },
  { id: 'onion', name: 'Onion', group: 'Vegetable' },
  { id: 'potato', name: 'Potato', group: 'Vegetable' },
  { id: 'sugarcane', name: 'Sugarcane', group: 'Cash Crop' },
  { id: 'soybean', name: 'Soybean', group: 'Oilseed' },
  { id: 'turmeric', name: 'Turmeric', group: 'Spice' },
  { id: 'mustard', name: 'Mustard', group: 'Oilseed' },
  { id: 'bengal-gram', name: 'Bengal Gram (Chickpea)', group: 'Pulse' },
  { id: 'red-gram', name: 'Red Gram (Pigeon Pea)', group: 'Pulse' },
  { id: 'black-gram', name: 'Black Gram (Urad)', group: 'Pulse' },
  { id: 'green-gram', name: 'Green Gram (Moong)', group: 'Pulse' },
  { id: 'banana', name: 'Banana', group: 'Fruit' },
  { id: 'mango', name: 'Mango', group: 'Fruit' },
  { id: 'coconut', name: 'Coconut', group: 'Plantation' },
  { id: 'brinjal', name: 'Brinjal (Eggplant)', group: 'Vegetable' },
  { id: 'okra', name: 'Okra (Bhindi)', group: 'Vegetable' },
  { id: 'ginger', name: 'Ginger', group: 'Spice' },
  { id: 'coriander', name: 'Coriander', group: 'Spice' },
];

export const INDIA_STATES = {
  'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Eluru', 'Anantapur', 'Tirupati', 'Kurnool', 'Kakinada', 'Rajahmundry', 'Nellore'],
  Telangana: ['Hyderabad', 'Warangal', 'Nizamabad', 'Khammam', 'Karimnagar', 'Nalgonda', 'Mahbubnagar'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Erode', 'Thanjavur'],
  Karnataka: ['Bengaluru', 'Mysuru', 'Hubballi', 'Belagavi', 'Mangaluru', 'Davangere', 'Kalaburagi'],
  Kerala: ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Palakkad', 'Kottayam'],
  Maharashtra: ['Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain'],
  Gujarat: ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar'],
  Punjab: ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
  Haryana: ['Gurugram', 'Karnal', 'Hisar', 'Rohtak', 'Ambala'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Varanasi', 'Agra', 'Prayagraj', 'Meerut'],
  'West Bengal': ['Kolkata', 'Siliguri', 'Asansol', 'Durgapur', 'Bardhaman'],
};

/**
 * Simple weather-aware crop suitability suggestion for the farmer's region.
 */
export function getCropSuggestions(weather) {
  if (!weather) {
    return ['Paddy', 'Maize', 'Groundnut'];
  }
  const t = weather.temperatureC ?? 24;
  const r = weather.rainProbabilityPercent ?? 0;
  if (t <= 18) return ['Wheat', 'Bengal Gram (Chickpea)', 'Mustard', 'Potato'];
  if (r >= 45) return ['Paddy (Rice)', 'Maize (Corn)', 'Soybean', 'Turmeric'];
  if (t >= 28) return ['Cotton', 'Groundnut (Peanut)', 'Chilli', 'Red Gram (Pigeon Pea)'];
  return ['Maize (Corn)', 'Tomato', 'Onion', 'Chilli', 'Wheat'];
}
