import paddyBlastImg from '../assets/diseases/paddy-blast.jpg';
import maizeBlightImg from '../assets/diseases/maize-blight.jpg';
import wheatRustImg from '../assets/diseases/wheat-rust.jpg';
import chilliCurlImg from '../assets/diseases/chilli-curl.jpg';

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
};
