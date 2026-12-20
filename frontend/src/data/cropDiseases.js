import paddyBlastImg from '../assets/diseases/paddy-blast.jpg';
import maizeBlightImg from '../assets/diseases/maize-blight.jpg';
import wheatRustImg from '../assets/diseases/wheat-rust.jpg';
import chilliCurlImg from '../assets/diseases/chilli-curl.jpg';
import oilPalmImg from '../assets/crops/oil-palm.jpg';
import lemonImg from '../assets/crops/lemon.jpg';
import cottonImg from '../assets/crops/cotton.jpg';
import tomatoImg from '../assets/crops/tomato.jpg';
import mangoImg from '../assets/crops/mango.jpg';
import bananaImg from '../assets/crops/banana.jpg';
import { INDIAN_CROPS } from './indianCrops.js';

/**
 * Common crop diseases, symptoms, safe home/organic remedies, and commonly
 * referenced agricultural treatments (general reference only — always confirm
 * exact dosage & label approval with a local Agriculture Officer or KVK).
 */
export const CROP_DISEASES = {
  paddy: {
    cropId: 'paddy',
    nameEn: 'Rice Blast',
    nameTe: 'వరి అగ్గి తెగులు',
    image: paddyBlastImg,
    alt: 'Paddy rice leaves showing brown-grey spindle-shaped rice blast lesions',
    symptomsEn: 'Diamond or spindle-shaped grey-brown spots on leaves, especially during cool humid mornings.',
    symptomsTe: 'ఆకులపై గోధుమ-బూడిద రంగు నల్లని మచ్చలు కనిపిస్తాయి. చలి, మంచు ఎక్కువగా ఉన్నప్పుడు పెరుగుతుంది.',
    homeRemedyEn: 'Drain excess water briefly, avoid heavy nitrogen fertilizer, keep field bunds weed-free, and spray diluted neem oil (3 ml/L) with a drop of mild soap as a gentle preventive.',
    homeRemedyTe: 'అధిక నత్రజని ఎరువులు తగ్గించండి. గట్లపై కలుపు తీసివేయండి. నివారణ కోసం వేప నూనె (లీటరుకు 3 మి.లీ.) చల్లడం సహాయపడుతుంది.',
    medicineEn: 'Commonly referenced fungicides: Tricyclazole 75% WP or Azoxystrobin (confirm exact dose with your local Agriculture Officer / KVK before spraying).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: ట్రైసైక్లాజోల్ (Tricyclazole 75% WP) లేదా అజోక్సిస్ట్రోబిన్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Paddy common disease is Rice Blast. Look for grey brown diamond spots on leaves. Home remedy: avoid excess nitrogen fertilizer and use neem oil spray. Commonly referenced medicine is Tricyclazole 75 percent WP. Please confirm dosage with your local agriculture officer before spraying.',
  },
  maize: {
    cropId: 'maize',
    nameEn: 'Northern Corn Leaf Blight',
    nameTe: 'మొక్కజొన్న ఆకు ఎండు తెగులు',
    image: maizeBlightImg,
    alt: 'Maize corn leaf showing greyish-tan cigar-shaped leaf blight lesions',
    symptomsEn: 'Long, greyish-tan cigar-shaped dry patches starting on lower leaves and spreading upward in damp weather.',
    symptomsTe: 'కింది ఆకులపై పొడవైన బూడిద రంగు మచ్చలు వచ్చి ఆకు ఎండిపోవడం మొదలవుతుంది.',
    homeRemedyEn: 'Remove heavily infected lower leaves, maintain good spacing for airflow, rotate crops next season, and spray cow-urine/neem leaf extract (5%) early as a gentle organic step.',
    homeRemedyTe: 'బాగా దెబ్బతిన్న కింది ఆకులను తీసివేయండి. మొక్కల మధ్య గాలి ఆడేలా చూడండి. వేప ఆకుల కషాయం (5%) సహజ నివారణకు ఉపయోగపడుతుంది.',
    medicineEn: 'Commonly referenced fungicides: Mancozeb 75% WP or Zineb (confirm exact dose with your local Agriculture Officer / KVK before spraying).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: మాంకోజెబ్ (Mancozeb 75% WP) లేదా జైనెబ్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Maize common disease is Northern Corn Leaf Blight. Look for long grey tan patches on lower leaves. Home remedy: remove infected lower leaves and keep good airflow. Commonly referenced medicine is Mancozeb 75 percent WP. Confirm dosage with your local agriculture officer.',
  },
  wheat: {
    cropId: 'wheat',
    nameEn: 'Yellow Stripe Rust',
    nameTe: 'గోధుమ పసుపు తుప్పు తెగులు',
    image: wheatRustImg,
    alt: 'Wheat crop leaves showing yellow-orange stripe rust lines along veins',
    symptomsEn: 'Bright yellow-orange powdery stripes along leaf veins in cool, dewy winter weather.',
    symptomsTe: 'చలికాలపు మంచులో ఆకులపై పసుపు-నారింజ రంగు పొడి గీతలు కనిపిస్తాయి.',
    homeRemedyEn: 'Grow rust-tolerant varieties, avoid over-watering late in the day, remove volunteer host grasses around borders, and monitor cool shaded strips closely.',
    homeRemedyTe: 'తెగులు తట్టుకునే విత్తనాలు వాడండి. సాయంత్రం ఎక్కువ నీరు పెట్టకండి. పొలం చుట్టూ కలుపు గడ్డిని తీసివేయండి.',
    medicineEn: 'Commonly referenced fungicides: Propiconazole 25% EC or Tebuconazole (confirm exact dose with your local Agriculture Officer / KVK before spraying).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: ప్రొపికొనజోల్ (Propiconazole 25% EC) లేదా టెబుకొనజోల్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Wheat common disease is Yellow Stripe Rust. Look for yellow orange powdery lines on leaves. Home remedy: avoid evening over-watering and keep field edges clean. Commonly referenced medicine is Propiconazole 25 percent EC. Confirm dosage with your local agriculture officer.',
  },
  chilli: {
    cropId: 'chilli',
    nameEn: 'Chilli Leaf Curl',
    nameTe: 'మిరప ముడత తెగులు',
    image: chilliCurlImg,
    alt: 'Chilli pepper plant showing upward-curled and crinkled young leaves',
    symptomsEn: 'Young upper leaves curl upward, crinkle, turn slightly pale yellow, and flowers may drop.',
    symptomsTe: 'కొత్త ఆకులు పైకి ముడుచుకుని, ముడతలు పడి పసుపు రంగులోకి మారుతాయి. పూత రాలిపోయే అవకాశం ఉంటుంది.',
    homeRemedyEn: 'Use yellow sticky traps to monitor whiteflies/thrips, keep field edges weed-free, spray neem oil (3–5 ml/L) weekly in the evening, or diluted sour buttermilk spray as a traditional tonic.',
    homeRemedyTe: 'తెల్లదోమను గుర్తించేందుకు పసుపు అట్టలు పెట్టండి. సాయంత్రం వేప నూనె (లీటరుకు 3-5 మి.లీ.) లేదా పుల్లని మజ్జిగ పిచికారీ చేయడం సహాయపడుతుంది.',
    medicineEn: 'Vector-control options commonly referenced: Imidacloprid or Spinetoram (confirm exact choice & dosage with your local Agriculture Officer / KVK; avoid spraying during bee activity).',
    medicineTe: 'దోమ నియంత్రణకు సాధారణంగా సూచించే మందులు: ఇమిడాక్లోప్రిడ్ లేదా స్పైనెటోరామ్. తేనెటీగల సమయంలో పిచికారీ చేయకండి; అధికారి సలహా తీసుకోండి.',
    speechEn: 'Chilli common disease is Leaf Curl. Look for upward curled and wrinkled young leaves. Home remedy: place yellow sticky traps and spray neem oil in the evening. Commonly referenced medicine options are Imidacloprid or Spinetoram. Confirm with your local agriculture officer before spraying.',
  },
  lemon: {
    cropId: 'lemon',
    nameEn: 'Citrus Canker & Leaf Miner',
    nameTe: 'నిమ్మ గజ్జి (క్యాంకర్) & ఆకు తొలుచు పురుగు',
    image: lemonImg,
    isCropPhoto: true,
    alt: 'Fresh Indian acid lemons growing on leafy citrus branches',
    symptomsEn: 'Raised brown corky spots with yellow halos on leaves, twigs, and fruit (canker), or silvery winding tunnels inside tender young leaves (leaf miner).',
    symptomsTe: 'ఆకులు, కొమ్మలు, కాయలపై పసుపు అంచులతో గోధుమ రంగు గజ్జి మచ్చలు లేదా లేత ఆకులలో వెండి రంగు వంకర గీతలు కనిపిస్తాయి.',
    homeRemedyEn: 'Prune and burn infected twigs before monsoon, sterilize pruning shears, maintain basin drainage (avoid waterlogging around the trunk), and spray neem oil (3–5 ml/L) on new flushes in the evening to deter leaf miners.',
    homeRemedyTe: 'వర్షాకాలానికి ముందు తెగులు సోకిన కొమ్మలను కత్తిరించి కాల్చండి. చెట్టు చుట్టూ నీరు నిలవకుండా చూడండి. లేత చిగురుపై సాయంత్రం వేప నూనె (లీటరుకు 3-5 మి.లీ.) పిచికారీ చేయండి.',
    medicineEn: 'Commonly referenced options: Copper Oxychloride (COC) + Streptocycline for canker (confirm exact dosage with your local Horticulture / Agriculture Officer or KVK before spraying).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: కాపర్ ఆక్సీక్లోరైడ్ + స్ట్రెప్టోసైక్లిన్. వాడే ముందు స్థానిక ఉద్యానవన లేదా వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Lemon common diseases are Citrus Canker and Leaf Miner. Look for brown raised spots with yellow halos on leaves and fruits, or silvery tunnels on young leaves. Precaution: prune infected twigs, ensure good drainage, and spray neem oil on new flushes. Confirm Copper Oxychloride dosage with your local horticulture officer.',
  },
  'sweet-lime': {
    cropId: 'sweet-lime',
    nameEn: 'Citrus Canker & Gummosis',
    nameTe: 'బత్తాయి గజ్జి & బంక తెగులు',
    image: null,
    alt: 'Sweet lime citrus disease and precaution guide',
    symptomsEn: 'Corky brown spots with yellow rings on leaves/fruit (canker), or gum oozing and bark cracking near the trunk base (gummosis).',
    symptomsTe: 'ఆకులు, కాయలపై పసుపు అంచులతో మచ్చలు లేదా కాండం దిగువన బంక కారడం, బెరడు పగలడం కనిపిస్తుంది.',
    homeRemedyEn: 'Avoid trunk injury and keep irrigation water away from direct bark contact using double-ring basins. Apply Bordeaux paste on the lower trunk before monsoon and prune diseased shoots promptly.',
    homeRemedyTe: 'కాండం దెబ్బతినకుండా చూడండి. నీరు నేరుగా కాండానికి తగలకుండా డబుల్ రింగ్ పద్ధతి వాడండి. వర్షాలకు ముందు కాండానికి బోర్డో పేస్ట్ రాయండి.',
    medicineEn: 'Commonly referenced options: Copper Oxychloride (COC) or Fosetyl-Al for gummosis (confirm exact dosage with your local Horticulture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: కాపర్ ఆక్సీక్లోరైడ్ లేదా ఫాసెటైల్-అల్. వాడే ముందు స్థానిక ఉద్యానవన అధికారి సలహా తీసుకోండి.',
    speechEn: 'Sweet lime common issues are Citrus Canker and Gummosis. Avoid water touching the trunk base and apply Bordeaux paste before monsoon. Confirm Copper Oxychloride dosage with your local horticulture officer.',
  },
  orange: {
    cropId: 'orange',
    nameEn: 'Citrus Greening & Scab',
    nameTe: 'నారింజ ఆకు పసుపు & గజ్జి తెగులు',
    image: null,
    alt: 'Orange citrus disease and precaution guide',
    symptomsEn: 'Blotchy yellow mottling across leaves, small lopsided bitter fruits, or warty rough patches on leaves and young rind.',
    symptomsTe: 'ఆకులపై అసమాన పసుపు రంగు, చిన్న వంకర కాయలు లేదా ఆకులు, పిందెలపై గరుకు మచ్చలు కనిపిస్తాయి.',
    homeRemedyEn: 'Plant only certified disease-free saplings, prune dead or heavily mottled twigs, monitor for citrus psyllid vectors, and apply balanced micronutrients (zinc, iron, boron) with organic manure.',
    homeRemedyTe: 'నమ్మకమైన తెగులు రహిత మొక్కలనే నాటండి. ఎండిన కొమ్మలను కత్తిరించండి. సేంద్రియ ఎరువులతో పాటు సూక్ష్మపోషకాలు (జింక్, బోరాన్) అందించండి.',
    medicineEn: 'Commonly referenced options: Copper-based fungicides for scab and officer-guided vector control for psyllids (verify dose with your local Horticulture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: కాపర్ ఆధారిత శిలీంధ్ర నాశకాలు. వాడే ముందు స్థానిక ఉద్యానవన అధికారి సలహా తీసుకోండి.',
    speechEn: 'Orange common issues are Citrus Greening and Scab. Use certified saplings, prune dead twigs, and provide balanced micronutrients. Consult your local horticulture officer before spraying.',
  },
  cotton: {
    cropId: 'cotton',
    nameEn: 'Pink Bollworm & Sucking Pests',
    nameTe: 'పత్తి గులాబీ రంగు పురుగు & రసం పీల్చే పురుగులు',
    image: cottonImg,
    isCropPhoto: true,
    alt: 'Blooming white cotton bolls on healthy plants in an Indian field',
    symptomsEn: 'Rosette-shaped flowers, tiny entry holes in bolls, or curling/yellowing leaves from aphids, jassids, and whiteflies.',
    symptomsTe: 'గులాబీ ఆకారంలో పూలు ముడుచుకోవడం, కాయలపై చిన్న రంధ్రాలు లేదా పేనుబంక వల్ల ఆకులు పసుపుగా మారడం కనిపిస్తుంది.',
    homeRemedyEn: 'Install pheromone traps (5/acre) and yellow sticky traps early, pick and destroy rosette flowers, grow border trap crops like marigold, and spray neem seed kernel extract (5%) as a preventive.',
    homeRemedyTe: 'ఎకరానికి 5 లింగాకర్షక బుట్టలు, పసుపు అట్టలు పెట్టండి. గులాబీ పూలను తీసి నాశనం చేయండి. నివారణకు 5% వేప గింజల కషాయం పిచికారీ చేయండి.',
    medicineEn: 'Commonly referenced options: Emamectin Benzoate or Spinetoram when trap counts cross threshold (confirm exact dose with your local Agriculture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: ఎమామెక్టిన్ బెంజోయేట్ లేదా స్పైనెటోరామ్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Cotton common threats are Pink Bollworm and sucking pests. Install pheromone and yellow sticky traps, remove rosette flowers, and use neem extract. Confirm treatment thresholds with your local agriculture officer.',
  },
  tomato: {
    cropId: 'tomato',
    nameEn: 'Early & Late Blight',
    nameTe: 'టమాటా ఆకు మచ్చ & ఎండు తెగులు',
    image: tomatoImg,
    isCropPhoto: true,
    alt: 'Ripe red and green tomatoes growing on staked plants in an Indian field',
    symptomsEn: 'Dark brown concentric ring spots on lower leaves (early blight) or water-soaked dark patches spreading fast in cool humid weather (late blight).',
    symptomsTe: 'కింది ఆకులపై గోధుమ రంగు వలయాకార మచ్చలు లేదా చల్లని, తేమ వాతావరణంలో వేగంగా వ్యాపించే నల్లని మచ్చలు కనిపిస్తాయి.',
    homeRemedyEn: 'Stake plants for airflow, water at the base (avoid wetting leaves in the evening), remove affected lower leaves immediately, mulch soil to stop splash-back, and spray neem oil (3 ml/L) preventively.',
    homeRemedyTe: 'మొక్కలకు ఊతం కట్టి గాలి ఆడేలా చూడండి. ఆకులను తడపకుండా మొదళ్లలో నీరు పెట్టండి. తెగులు సోకిన కింది ఆకులను వెంటనే తీసివేయండి.',
    medicineEn: 'Commonly referenced fungicides: Mancozeb 75% WP or Chlorothalonil / Azoxystrobin (confirm exact dose with your local Agriculture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: మాంకోజెబ్ 75% WP లేదా అజోక్సిస్ట్రోబిన్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Tomato common diseases are Early and Late Blight. Look for dark brown ring spots on lower leaves. Stake plants, water at the soil base, and remove infected lower leaves. Confirm Mancozeb dosage with your local agriculture officer.',
  },
  mango: {
    cropId: 'mango',
    nameEn: 'Powdery Mildew & Anthracnose',
    nameTe: 'మామిడి బూడిద తెగులు & నల్ల మచ్చ తెగులు',
    image: mangoImg,
    isCropPhoto: true,
    alt: 'Ripe golden mangoes hanging on green leafy branches in an Indian orchard',
    symptomsEn: 'White powdery coating on flower panicles and young fruits (mildew), or dark sunken black spots on blossoms, leaves, and ripening fruit (anthracnose).',
    symptomsTe: 'పూత, పిందెలపై తెల్లని బూడిద వంటి పొర లేదా ఆకులు, కాయలపై నల్లని గుంట మచ్చలు కనిపిస్తాయి.',
    homeRemedyEn: 'Prune overcrowded inner branches after harvest for sunlight and airflow, clear fallen diseased leaves/fruits from the orchard floor, and avoid overhead irrigation during flowering.',
    homeRemedyTe: 'కోత తర్వాత లోపలి గుబురు కొమ్మలను కత్తిరించి ఎండ తగిలేలా చేయండి. రాలిన ఆకులు, కాయలను తొలగించండి.',
    medicineEn: 'Commonly referenced fungicides: Wettable Sulphur for powdery mildew or Carbendazim / Copper Oxychloride for anthracnose (verify with your local Horticulture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: బూడిద తెగులుకు గంధకం (Wettable Sulphur), మచ్చ తెగులుకు కార్బెండజిమ్ లేదా కాపర్ ఆక్సీక్లోరైడ్. అధికారి సలహా తీసుకోండి.',
    speechEn: 'Mango common diseases are Powdery Mildew and Anthracnose. Prune inner branches for airflow and clear fallen debris. Consult your local horticulture officer for Wettable Sulphur or Copper Oxychloride dosage.',
  },
  banana: {
    cropId: 'banana',
    nameEn: 'Sigatoka Leaf Spot & Wilt',
    nameTe: 'అరటి ఆకు మచ్చ & ఎండు తెగులు',
    image: bananaImg,
    isCropPhoto: true,
    alt: 'Lush green banana bunch growing on a banana plant in an Indian farm',
    symptomsEn: 'Narrow yellow-brown streaks turning into grey-centered oval spots along leaf margins (Sigatoka), or yellowing/collapse of older leaves (Panama wilt).',
    symptomsTe: 'ఆకులపై పసుపు-గోధుమ చారలు వచ్చి బూడిద మచ్చలుగా మారడం లేదా పాత ఆకులు పసుపు రంగులోకి మారి వాలిపోవడం కనిపిస్తుంది.',
    homeRemedyEn: 'Use tissue-culture disease-free suckers, maintain proper drainage to prevent root rot, trim and remove severely spotted leaves, and enrich soil with Trichoderma-treated compost.',
    homeRemedyTe: 'టిష్యూ కల్చర్ ఆరోగ్యకరమైన మొక్కలనే వాడండి. నీరు నిలవకుండా చూడండి. మచ్చలు ఎక్కువగా ఉన్న ఆకులను కత్తిరించి ట్రైకోడెర్మా కలిపిన కంపోస్ట్ వాడండి.',
    medicineEn: 'Commonly referenced fungicides: Propiconazole 25% EC or Carbendazim for Sigatoka (confirm exact dose with your local Horticulture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: ప్రొపికొనజోల్ 25% EC లేదా కార్బెండజిమ్. వాడే ముందు స్థానిక ఉద్యానవన అధికారి సలహా తీసుకోండి.',
    speechEn: 'Banana common diseases are Sigatoka Leaf Spot and Wilt. Ensure good drainage, trim spotted leaves, and use Trichoderma compost. Confirm fungicide dosage with your local horticulture officer.',
  },
  groundnut: {
    cropId: 'groundnut',
    nameEn: 'Tikka Leaf Spot & Collar Rot',
    nameTe: 'వేరుశనగ టిక్కా ఆకు మచ్చ & కాండం కుళ్లు తెగులు',
    image: null,
    alt: 'Groundnut disease and precaution guide',
    symptomsEn: 'Dark brown or black circular spots surrounded by yellow halos on leaves (Tikka), or wilting seedlings with dark rotting near the soil line.',
    symptomsTe: 'ఆకులపై పసుపు అంచులతో నల్లని గుండ్రని మచ్చలు లేదా మొలక దశలో భూమి దగ్గర కాండం కుళ్లిపోవడం కనిపిస్తుంది.',
    homeRemedyEn: 'Rotate groundnut with cereals like maize or millet, treat seeds with Trichoderma viride before sowing, clear crop residue after harvest, and avoid dense waterlogged patches.',
    homeRemedyTe: 'మొక్కజొన్న లేదా చిరుధాన్యాలతో పంట మార్పిడి చేయండి. విత్తే ముందు ట్రైకోడెర్మాతో విత్తన శుద్ధి చేయండి. నీరు నిలవకుండా చూడండి.',
    medicineEn: 'Commonly referenced fungicides: Carbendazim + Mancozeb or Chlorothalonil (confirm exact dose with your local Agriculture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: కార్బెండజిమ్ + మాంకోజెబ్ లేదా క్లోరోథలోనిల్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Groundnut common diseases are Tikka Leaf Spot and Collar Rot. Rotate crops with cereals and treat seeds with Trichoderma before sowing. Confirm dosage with your local agriculture officer.',
  },
  onion: {
    cropId: 'onion',
    nameEn: 'Purple Blotch & Thrips',
    nameTe: 'ఉల్లి ఊదా మచ్చ & తామర పురుగు',
    image: null,
    alt: 'Onion disease and precaution guide',
    symptomsEn: 'Small white sunken spots enlarging into purplish-brown lesions on leaves, or silvery-white streaks and curled tips from thrips feeding.',
    symptomsTe: 'ఆకులపై తెల్లని మచ్చలు ఊదా-గోధుమ రంగులోకి మారడం లేదా తామర పురుగు వల్ల వెండి రంగు చారలు కనిపిస్తాయి.',
    homeRemedyEn: 'Raise beds for good drainage, avoid excess nitrogen, plant maize or sorghum as a border barrier crop against thrips, and spray neem oil (3 ml/L) with a sticker in the evening.',
    homeRemedyTe: 'నీరు నిలవకుండా ఎత్తు మడులు కట్టండి. అధిక నత్రజని వాడకండి. పొలం చుట్టూ మొక్కజొన్న రక్షణ పంటగా వేయండి. వేప నూనె (లీటరుకు 3 మి.లీ.) చల్లండి.',
    medicineEn: 'Commonly referenced options: Mancozeb or Azoxystrobin for blotch; verify thrips spray with your local Agriculture Officer / KVK.',
    medicineTe: 'సాధారణంగా సూచించే మందులు: మాంకోజెబ్ లేదా అజోక్సిస్ట్రోబిన్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Onion common issues are Purple Blotch and Thrips. Use raised beds for drainage, avoid excess nitrogen, and grow border barrier crops. Consult your local agriculture officer before spraying.',
  },
  'oil-palm': {
    cropId: 'oil-palm',
    nameEn: 'Basal Stem Rot & Rhinoceros Beetle',
    nameTe: 'ఆయిల్ పామ్ కాండం కుళ్లు & ఖడ్గమృగ పురుగు',
    image: oilPalmImg,
    isCropPhoto: true,
    alt: 'Indian Oil Palm plantation with lush green fronds and ripe fresh fruit bunch',
    symptomsEn: 'Drooping lower fronds and pale unopened spears (basal stem rot), or V-shaped notched cuts on young unfolded leaves with chewed fiber at the crown (rhinoceros beetle).',
    symptomsTe: 'కింది ఆకులు వాలిపోవడం, మొవ్వు తెరుచుకోకపోవడం లేదా లేత ఆకులపై V-ఆకారపు కోతలు కనిపించడం జరుగుతుంది.',
    homeRemedyEn: 'Maintain clean basin drainage (no standing water), remove dead rotting logs nearby where beetles breed, set pheromone traps (1/2 ha), apply Trichoderma-enriched neem cake around the root zone, and inspect crowns monthly.',
    homeRemedyTe: 'చెట్ల చుట్టూ నీరు నిలవకుండా చూడండి. పురుగులు పెరిగే కుళ్లిన చెత్తను తీసివేయండి. లింగాకర్షక బుట్టలు పెట్టండి మరియు వేప పిండిలో ట్రైకోడెర్మా కలిపి వేర్ల వద్ద వేయండి.',
    medicineEn: 'Commonly referenced options: Hexaconazole / Carbendazim for stem rot and officer-guided beetle management in leaf axils (confirm exact dose with your local Horticulture Officer / Oil Palm Nodal Officer).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: కాండం కుళ్లుకు హెక్సాకొనజోల్ లేదా కార్బెండజిమ్. వాడే ముందు స్థానిక ఉద్యానవన అధికారి / ఆయిల్ పామ్ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Oil Palm common threats are Basal Stem Rot and Rhinoceros Beetle. Look for drooping lower fronds or V-shaped cuts on young leaves. Keep basins drained, clear rotting logs, use pheromone traps, and apply Trichoderma with neem cake. Consult your local horticulture officer before applying chemicals.',
  },
  potato: {
    cropId: 'potato',
    nameEn: 'Late Blight & Early Blight',
    nameTe: 'బంగాళాదుంప ఆకు మచ్చ & ఎండు తెగులు',
    image: null,
    alt: 'Potato blight disease and precaution guide',
    symptomsEn: 'Pale green water-soaked leaf edges turning dark brown with white fuzz underneath in cool misty weather (late blight), or target-ring brown spots (early blight).',
    symptomsTe: 'చల్లని, మంచు వాతావరణంలో ఆకుల అంచులు నల్లబడి కింద తెల్లని బూజు కనిపిస్తుంది లేదా వలయాకార గోధుమ మచ్చలు వస్తాయి.',
    homeRemedyEn: 'Use certified disease-free seed tubers, earth up ridges well to protect tubers from spores, monitor closely during fog/dew spells, and remove infected haulms early.',
    homeRemedyTe: 'తెగులు రహిత విత్తన దుంపలనే వాడండి. దుంపలను కప్పేలా మట్టిని ఎత్తుగా పోయండి. మంచు ఎక్కువగా ఉన్నప్పుడు జాగ్రత్తగా గమనించండి.',
    medicineEn: 'Commonly referenced fungicides: Mancozeb 75% WP or Cymoxanil + Mancozeb (confirm exact dose with your local Agriculture Officer / KVK).',
    medicineTe: 'సాధారణంగా సూచించే మందులు: మాంకోజెబ్ 75% WP లేదా సైమోక్సానిల్ + మాంకోజెబ్. వాడే ముందు స్థానిక వ్యవసాయ అధికారి సలహా తీసుకోండి.',
    speechEn: 'Potato common diseases are Late Blight and Early Blight. Use certified seed tubers, keep ridges well earthed up, and inspect closely during foggy weather. Confirm Mancozeb dosage with your local agriculture officer.',
  },
};

function formatCropName(cropId) {
  if (!cropId) return 'Crop';
  return String(cropId)
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Returns the disease & precaution guide for any crop ID.
 * Never silently falls back to Paddy Rice Blast for non-paddy crops.
 */
export function getDiseaseInfo(cropId) {
  const id = String(cropId || '').toLowerCase().trim();
  if (id && CROP_DISEASES[id]) {
    return CROP_DISEASES[id];
  }

  const crop = INDIAN_CROPS.find((c) => c.id === id);
  const nameEn = crop?.name || formatCropName(id);
  const nameTe = crop?.nameTe || nameEn;

  return {
    cropId: id || 'general',
    nameEn: `${nameEn} Preventive Care & Disease Check`,
    nameTe: `${nameTe} నివారణ & తెగులు పర్యవేక్షణ`,
    image: null,
    alt: `${nameEn} preventive care and monitoring guide`,
    symptomsEn: `Inspect ${nameEn} leaves, stems, and roots weekly for yellow spots, curling, powdery patches, wilting, or pest tunnels — especially after cool dewy mornings or heavy rain.`,
    symptomsTe: `${nameTe} ఆకులు, కాండం, వేర్లపై పసుపు మచ్చలు, ముడత, బూడిద పొర, వాడిపోవడం లేదా పురుగు రంధ్రాలు ఉన్నాయో వారానికి ఒకసారి పరిశీలించండి.`,
    homeRemedyEn: `Keep ${nameEn} plots well-drained and weed-free, avoid excess nitrogen fertilizer, remove heavily infected leaves early, use yellow sticky traps to spot sucking pests, and consider preventive neem oil spray (3 ml/L) in the evening.`,
    homeRemedyTe: `${nameTe} పొలంలో నీరు నిలవకుండా, కలుపు లేకుండా చూసుకోండి. అధిక నత్రజని ఎరువులు తగ్గించండి. తెగులు సోకిన ఆకులను వెంటనే తీసివేసి, నివారణ కోసం సాయంత్రం వేప నూనె (లీటరుకు 3 మి.లీ.) చల్లండి.`,
    medicineEn: `No crop-specific chemical treatment is auto-recommended here for ${nameEn}. Share a clear leaf photo with your local Agriculture Officer / Horticulture Officer or KVK (Kisan Call Centre: 1800-180-1551) before spraying.`,
    medicineTe: `${nameTe} కోసం ఇక్కడ నిర్దిష్ట రసాయన మందును స్వయంగా సూచించట్లేదు. పిచికారీ చేసే ముందు స్పష్టమైన ఆకు ఫోటోను స్థానిక వ్యవసాయ అధికారి లేదా KVK (కిసాన్ కాల్ సెంటర్: 1800-180-1551) కు చూపించండి.`,
    speechEn: `Preventive care guide for ${nameEn}. Check leaves and stems weekly for spots, curling, or wilting. Keep fields drained and weed free, remove affected leaves early, and consider diluted neem oil spray in the evening. Consult your local agriculture officer or Kisan Call Centre 1800 180 1551 before applying chemical treatments.`,
  };
}
