/**
 * Comprehensive catalog of major Indian crops for My Fields search & selection.
 */
export const INDIAN_CROPS = [
  // Cereals & Millets
  { id: 'paddy', name: 'Paddy (Rice)', group: 'Cereal' },
  { id: 'wheat', name: 'Wheat', group: 'Cereal' },
  { id: 'maize', name: 'Maize (Corn)', group: 'Cereal' },
  { id: 'jowar', name: 'Jowar (Sorghum)', group: 'Millet / Cereal' },
  { id: 'bajra', name: 'Bajra (Pearl Millet)', group: 'Millet / Cereal' },
  { id: 'ragi', name: 'Ragi (Finger Millet)', group: 'Millet / Cereal' },
  { id: 'barley', name: 'Barley', group: 'Cereal' },

  // Pulses
  { id: 'bengal-gram', name: 'Bengal Gram (Chickpea)', group: 'Pulse' },
  { id: 'red-gram', name: 'Red Gram (Pigeon Pea / Tur)', group: 'Pulse' },
  { id: 'black-gram', name: 'Black Gram (Urad)', group: 'Pulse' },
  { id: 'green-gram', name: 'Green Gram (Moong)', group: 'Pulse' },
  { id: 'lentil', name: 'Lentil (Masoor)', group: 'Pulse' },
  { id: 'cowpea', name: 'Cowpea (Lobia)', group: 'Pulse' },
  { id: 'horse-gram', name: 'Horse Gram (Kulthi)', group: 'Pulse' },

  // Oilseeds
  { id: 'groundnut', name: 'Groundnut (Peanut)', group: 'Oilseed' },
  { id: 'soybean', name: 'Soybean', group: 'Oilseed' },
  { id: 'mustard', name: 'Mustard', group: 'Oilseed' },
  { id: 'sunflower', name: 'Sunflower', group: 'Oilseed' },
  { id: 'sesame', name: 'Sesame (Til)', group: 'Oilseed' },
  { id: 'castor', name: 'Castor', group: 'Oilseed' },
  { id: 'oil-palm', name: 'Oil Palm', group: 'Oilseed / Plantation' },

  // Cash Crops & Plantation
  { id: 'cotton', name: 'Cotton', group: 'Cash Crop' },
  { id: 'sugarcane', name: 'Sugarcane', group: 'Cash Crop' },
  { id: 'jute', name: 'Jute', group: 'Cash Crop' },
  { id: 'tobacco', name: 'Tobacco', group: 'Cash Crop' },
  { id: 'coconut', name: 'Coconut', group: 'Plantation' },
  { id: 'arecanut', name: 'Areca Nut (Betel Nut)', group: 'Plantation' },
  { id: 'cashew', name: 'Cashew', group: 'Plantation / Nut' },
  { id: 'coffee', name: 'Coffee', group: 'Plantation' },
  { id: 'tea', name: 'Tea', group: 'Plantation' },
  { id: 'rubber', name: 'Rubber', group: 'Plantation' },

  // Spices & Condiments
  { id: 'chilli', name: 'Chilli', group: 'Spice / Vegetable' },
  { id: 'turmeric', name: 'Turmeric', group: 'Spice' },
  { id: 'ginger', name: 'Ginger', group: 'Spice' },
  { id: 'coriander', name: 'Coriander', group: 'Spice' },
  { id: 'garlic', name: 'Garlic', group: 'Spice / Vegetable' },
  { id: 'cumin', name: 'Cumin (Jeera)', group: 'Spice' },
  { id: 'black-pepper', name: 'Black Pepper', group: 'Spice' },
  { id: 'cardamom', name: 'Cardamom (Elaichi)', group: 'Spice' },
  { id: 'fenugreek', name: 'Fenugreek (Methi)', group: 'Spice' },
  { id: 'tamarind', name: 'Tamarind', group: 'Spice / Tree Crop' },

  // Fruits (incl. Citrus)
  { id: 'lemon', name: 'Lemon (Nimbu / Acid Lime)', group: 'Fruit / Citrus' },
  { id: 'sweet-lime', name: 'Sweet Lime (Mosambi / Bathayi)', group: 'Fruit / Citrus' },
  { id: 'orange', name: 'Orange (Santra)', group: 'Fruit / Citrus' },
  { id: 'mango', name: 'Mango', group: 'Fruit' },
  { id: 'banana', name: 'Banana', group: 'Fruit' },
  { id: 'guava', name: 'Guava', group: 'Fruit' },
  { id: 'papaya', name: 'Papaya', group: 'Fruit' },
  { id: 'pomegranate', name: 'Pomegranate', group: 'Fruit' },
  { id: 'grapes', name: 'Grapes', group: 'Fruit' },
  { id: 'watermelon', name: 'Watermelon', group: 'Fruit' },
  { id: 'muskmelon', name: 'Muskmelon', group: 'Fruit' },
  { id: 'sapota', name: 'Sapota (Chikoo)', group: 'Fruit' },
  { id: 'pineapple', name: 'Pineapple', group: 'Fruit' },
  { id: 'apple', name: 'Apple', group: 'Fruit' },
  { id: 'custard-apple', name: 'Custard Apple (Sitaphal)', group: 'Fruit' },

  // Vegetables
  { id: 'tomato', name: 'Tomato', group: 'Vegetable' },
  { id: 'onion', name: 'Onion', group: 'Vegetable' },
  { id: 'potato', name: 'Potato', group: 'Vegetable' },
  { id: 'brinjal', name: 'Brinjal (Eggplant)', group: 'Vegetable' },
  { id: 'okra', name: 'Okra (Bhindi)', group: 'Vegetable' },
  { id: 'cabbage', name: 'Cabbage', group: 'Vegetable' },
  { id: 'cauliflower', name: 'Cauliflower', group: 'Vegetable' },
  { id: 'carrot', name: 'Carrot', group: 'Vegetable' },
  { id: 'radish', name: 'Radish', group: 'Vegetable' },
  { id: 'cucumber', name: 'Cucumber', group: 'Vegetable' },
  { id: 'bottle-gourd', name: 'Bottle Gourd (Lauki)', group: 'Vegetable' },
  { id: 'bitter-gourd', name: 'Bitter Gourd (Karela)', group: 'Vegetable' },
  { id: 'ridge-gourd', name: 'Ridge Gourd (Turai)', group: 'Vegetable' },
  { id: 'pumpkin', name: 'Pumpkin', group: 'Vegetable' },
  { id: 'drumstick', name: 'Drumstick (Moringa)', group: 'Vegetable' },
  { id: 'green-peas', name: 'Green Peas', group: 'Vegetable' },
  { id: 'beans', name: 'French / Cluster Beans', group: 'Vegetable' },
  { id: 'spinach', name: 'Spinach (Palak)', group: 'Vegetable / Leafy' },
  { id: 'capsicum', name: 'Capsicum (Bell Pepper)', group: 'Vegetable' },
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
