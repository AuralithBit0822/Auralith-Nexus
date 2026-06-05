import { useState, useMemo, useEffect } from "react"
import NEPAL_GEO from "./nepalGeo.json"

/* ─── THEME ─────────────────────────────────────────────────────── */
const C = {
  navy:    "#0F2D5E",
  navyMid: "#1B3A6B",
  navyLt:  "#2E5499",
  crimson: "#B91C1C",
  crimsonLt:"#DC2626",
  gold:    "#C8922A",
  bg:      "#F5F3EE",
  surface: "#FFFFFF",
  border:  "#D6D0C4",
  textPri: "#1A1A2E",
  textSec: "#5C5C72",
  textMut: "#8B8BA7",
  green:   "#166534",
  greenBg: "#DCFCE7",
  amber:   "#92400E",
  amberBg: "#FEF3C7",
  red:     "#991B1B",
  redBg:   "#FEE2E2",
  blue:    "#1E40AF",
  blueBg:  "#DBEAFE",
  shadow:  "0 2px 8px rgba(0,0,0,0.08)",
  shadowMd:"0 4px 16px rgba(0,0,0,0.12)",
}

const font = {
  display: "'Tiro Devanagari', serif",
  body: "'IBM Plex Sans', sans-serif",
  mono: "'IBM Plex Mono', monospace",
}

const API_BASE = "http://localhost:8787"

async function apiJson(path, { token, method = "GET", body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error || "Request failed")
  return data
}

/* ─── i18n ───────────────────────────────────────────────────────── */
const LANG = { NP: "np", EN: "en" }
const tr = (lang, np, en) => (lang === LANG.NP ? np : en)

/* ─── GEO TRANSLATIONS ───────────────────────────────────────────── */
const PROV_NP = {
  "Koshi Province": "कोशी प्रदेश",
  "Madhesh Province": "मधेश प्रदेश",
  "Bagmati Province": "बागमती प्रदेश",
  "Gandaki Province": "गण्डकी प्रदेश",
  "Lumbini Province": "लुम्बिनी प्रदेश",
  "Karnali Province": "कर्णाली प्रदेश",
  "Sudurpashchim Province": "सुदूरपश्चिम प्रदेश",
}

const DIST_NP = {
  "Bhojpur": "भोजपुर", "Dhankuta": "धनकुटा", "Ilam": "इलाम", "Jhapa": "झापा", "Khotang": "खोटाङ", "Morang": "मोरङ", "Okhaldhunga": "ओखलढुङ्गा", "Panchthar": "पाँचथर", "Sankhuwasabha": "संखुवासभा", "Solukhumbu": "सोलुखुम्बु", "Sunsari": "सुनसरी", "Taplejung": "ताप्लेजुङ", "Tehrathum": "तेह्रथुम", "Udayapur": "उदयपुर",
  "Bara": "बारा", "Dhanusha": "धनुषा", "Mahottari": "महोत्तरी", "Parsa": "पर्सा", "Rautahat": "रौतहट", "Saptari": "सप्तरी", "Sarlahi": "सर्लाही", "Siraha": "सिराहा",
  "Bhaktapur": "भक्तपुर", "Chitwan": "चितवन", "Dhading": "धादिङ", "Dolakha": "दोलखा", "Kathmandu": "काठमाडौं", "Kavrepalanchok": "काभ्रेपलाञ्चोक", "Lalitpur": "ललितपुर", "Makwanpur": "मकवानपुर", "Nuwakot": "नुवाकोट", "Ramechhap": "रामेछाप", "Rasuwa": "रसुवा", "Sindhuli": "सिन्धुली", "Sindhupalchok": "सिन्धुपाल्चोक",
  "Baglung": "बाग्लुङ", "Gorkha": "गोरखा", "Kaski": "कास्की", "Lamjung": "लमजुङ", "Manang": "मनाङ", "Mustang": "मुस्ताङ", "Myagdi": "म्याग्दी", "Nawalpur": "नवलपुर", "Parbat": "पर्वत", "Syangja": "स्याङ्जा", "Tanahun": "तनहुँ",
  "Arghakhanchi": "अर्घाखाँची", "Banke": "बाँके", "Bardiya": "बर्दिया", "Dang": "दाङ", "Eastern Rukum": "पूर्वी रुकुम", "Gulmi": "गुल्मी", "Kapilvastu": "कपिलवस्तु", "Parasi": "परासी", "Palpa": "पाल्पा", "Pyuthan": "प्युठान", "Rolpa": "रोल्पा", "Rupandehi": "रुपन्देही",
  "Dailekh": "दैलेख", "Dolpa": "डोल्पा", "Humla": "हुम्ला", "Jajarkot": "जाजरकोट", "Jumla": "जुम्ला", "Kalikot": "कालिकोट", "Mugu": "मुगु", "Rukum West": "पश्चिमी रुकुम", "Salyan": "सल्यान", "Surkhet": "सुर्खेत",
  "Achham": "अछाम", "Baitadi": "बैतडी", "Bajhang": "बझाङ", "Bajura": "बाजुरा", "Dadeldhura": "डडेलधुरा", "Darchula": "दार्चुला", "Doti": "डोटी", "Kailali": "कैलाली", "Kanchanpur": "कञ्चनपुर",
}

const TYPE_NP = {
  "Municipality": "नगरपालिका",
  "Rural Municipality": "गाउँपालिका",
  "Metropolitan City": "महानगरपालिका",
  "Sub-Metropolitan City": "उपमहानगरपालिका",
}

const SERVICE_NP = {
  "s1": "नयाँ नागरिकता",
  "s2": "नागरिकता प्रतिलिपि",
  "cc1": "नागरिकता सिफारिस",
  "cc2": "नागरिकता हस्तान्तरण (जीवित)",
  "cc3": "बसाई सराई सिफारिस (एउटै जिल्ला)",
  "cc4": "बसाई सराई सिफारिस (नयाँ जिल्ला)",
  "cc5": "जन्म दर्ता र प्रमाण",
  "cc6": "विवाह दर्ता",
  "cc7": "मृत्यु दर्ता",
  "cc8": "नाता प्रमाणित",
  "cc9": "चारित्रिक सिफारिस",
  "cc10": "बसोबास सिफारिस",
  "cc11": "घर जग्गा सिफारिस",
  "cc12": "घर नक्सा पास",
  "cc13": "व्यापार दर्ता सिफारिस",
  "cc14": "व्यापार नवीकरण सिफारिस",
  "cc15": "घर भाडा दर्ता",
  "cc16": "वैदेशिक रोजगार सिफारिस",
  "cc17": "ज्येष्ठ नागरिक उमेर प्रमाण",
  "cc18": "आय प्रमाण",
  "cc19": "गरिबी प्रमाण",
  "cc20": "अविवाहित / एकल सिफारिस",
  "cc21": "स्थानीय उत्पादन / कृषि प्रमाण",
  "cc22": "कर चुक्ता प्रमाण",
  "cc23": "अपाङ्गता सिफारिस",
  "cc24": "नयाँ घर नम्बर",
  "cc25": "सामान्य सिफारिस",
  "cc26": "सामाजिक सुरक्षा भत्ता",
  "cc27": "जग्गा उपयोग प्रमाण",
  "cc28": "भवन निर्माण सम्पन्न प्रमाण",
  "cc29": "सम्पत्ति हस्तान्तरण सिफारिस",
  "cc30": "वातावरणीय स्वीकृति प्रमाण",
  "cc31": "अंशबन्डा सिफारिस",
  "cc32": "उजुरी / गुनासो दर्ता",
}

const SERVICE_EN = {
  "s1": "New Citizenship",
  "s2": "Citizenship Copy",
  "cc1": "Citizenship Recommendation",
  "cc2": "Citizenship Transfer (Living)",
  "cc3": "Migration Certificate - Same District",
  "cc4": "Migration Certificate - New District",
  "cc5": "Birth Registration & Certificate",
  "cc6": "Marriage Registration",
  "cc7": "Death Registration",
  "cc8": "Relationship / Relation Certificate",
  "cc9": "Character Certificate Recommendation",
  "cc10": "Residence Certificate Recommendation",
  "cc11": "Land / Property Certificate Recommendation",
  "cc12": "House Map Approval",
  "cc13": "Business Registration Recommendation",
  "cc14": "Business Renewal Recommendation",
  "cc15": "House Rental Registration",
  "cc16": "Foreign Employment Recommendation",
  "cc17": "Senior Citizen / Age Certificate",
  "cc18": "Income Certificate",
  "cc19": "Poverty Certificate",
  "cc20": "Bachelorhood / Single Status Certificate",
  "cc21": "Local Production / Agricultural Certificate",
  "cc22": "Tax Clearance Certificate",
  "cc23": "Disability / Handicap Recommendation",
  "cc24": "New House Number Assignment",
  "cc25": "General Recommendation Letter",
  "cc26": "Social Security Allowance",
  "cc27": "Land Use Certificate",
  "cc28": "Building Completion Certificate",
  "cc29": "Property Transfer Recommendation",
  "cc30": "Environmental Clearance Certificate",
  "cc31": "Land Partition (Amsabanda) Recommendation",
  "cc32": "Complaint / Grievance Registration",
}

const DOC_NP = {
  "Birth Certificate": "जन्म प्रमाणपत्र",
  "Father's Citizenship (Front)": "बुवाको नागरिकता (अगाडि)",
  "Father's Citizenship (Back)": "बुवाको नागरिकता (पछाडि)",
  "Mother's Citizenship (Front)": "आमाको नागरिकता (अगाडि)",
  "Mother's Citizenship (Back)": "आमाको नागरिकता (पछाडि)",
  "Passport Size Photo": "पासपोर्ट साइज फोटो",
  "Original Citizenship (Front)": "मूल नागरिकता (अगाडि)",
  "Original Citizenship (Back)": "मूल नागरिकता (पछाडि)",
}

const TIER_NP = {
  "Sanghiya": "संघीय",
  "Praadeshik": "प्रादेशिक",
  "Sthaniya": "स्थानीय",
}

const ROLE_NP = {
  "citizen": "नागरिक",
  "admin": "कम्प्युटर अपरेटर",
  "officer": "अधिकृत",
  "head": "प्रमुख अधिकृत",
  "sa": "प्रणाली प्रशासक",
}

const DEPARTMENTS = [
  { id: "finance", labelNP: "अर्थ", labelEN: "Finance", icon: "" },
  { id: "co-operative", labelNP: "सहकारी", labelEN: "Co-operative", icon: "" },
  { id: "education", labelNP: "शिक्षा", labelEN: "Education", icon: "" },
]

const DEPT_NP = { "finance": "अर्थ", "co-operative": "सहकारी", "education": "शिक्षा" }

const trSvc = (id, lang) => lang === LANG.NP ? SERVICE_NP[id] || id : SERVICE_EN[id] || id
const trDoc = (name, lang) => lang === LANG.NP ? DOC_NP[name] || name : name
const trTier = (tier, lang) => lang === LANG.NP ? TIER_NP[tier] || tier : tier
const trRole = (role, lang) => lang === LANG.NP ? ROLE_NP[role] || role : role
const trDept = (dept, lang) => lang === LANG.NP ? (DEPT_NP[dept] || dept) : (DEPARTMENTS.find(d => d.id === dept)?.labelEN || dept)

const muniNP = (name) => {
  const map = {
    "Kathmandu": "काठमाडौं", "Lalitpur": "ललितपुर", "Bhaktapur": "भक्तपुर", "Pokhara": "पोखरा", "Biratnagar": "विराटनगर", "Birgunj": "वीरगञ्ज", "Dharan": "धरान", "Itahari": "इटहरी", "Hetauda": "हेटौडा", "Bharatpur": "भरतपुर", "Janakpur": "जनकपुर", "Butwal": "बुटवल", "Nepalgunj": "नेपालगञ्ज",
    "Budhanilkantha": "बुढानीलकण्ठ", "Chandragiri": "चन्द्रागिरि", "Dakshinkali": "दक्षिणकाली", "Gokarneshwar": "गोकर्णेश्वर", "Kageshwari-Manohara": "कागेश्वरी-मनोहरा", "Kirtipur": "कीर्तिपुर", "Nagarjun": "नागार्जुन", "Shankharapur": "शंखरापुर", "Tarakeshwar": "तारकेश्वर", "Tokha": "तोखा",
    "Madhyapur Thimi": "मध्यपुर थिमी", "Suryabinayak": "सूर्यविनायक", "Changunarayan": "चाँगुनारायण",
    "Dhangadhimai": "धनगढीमाई", "Golbazar": "गोलबजार", "Kalyanpur": "कल्याणपुर", "Karjanha": "कर्जन्हा", "Lahan": "लहान", "Mirchaiya": "मिर्चैया", "Siraha": "सिराहा", "Sukhipur": "सुखीपुर",
    "Rajbiraj": "राजविराज", "Hanumannagar Kankalini": "हनुमाननगर कङ्‌कालिनी", "Kanchanrup": "कञ्चनरुप", "Shambhunath": "शम्भुनाथ", "Surunga": "सुरुङ्गा", "Bodebarsain": "बोदेबरसाईन",
    "Bardibas": "बर्दिबास", "Balawa": "बलवा", "Gaushala": "गौशाला", "Jaleswor": "जलेश्वर", "Bhangaha": "भँगाहा", "Matihani": "मटिहानी", "Ramgopalpur": "रामगोपालपुर",
    "Barahathawa": "बरहथवा", "Bagmati": "बागमती", "Balara": "बलरा", "Godaita": "गोडैता", "Haripur": "हरिपुर", "Haripurwa": "हरिपुर्वा", "Hariwan": "हरिवन", "Ishwarpur": "ईश्वरपुर", "Lalbandi": "लालबन्दी", "Malangwa": "मलंगवा", "Kabilasi": "कविलासी",
    "Jeetpursimara": "जीतपुरसिमरा", "Kalaiya": "कलैया", "Nijgadh": "निजगढ", "Kolhabi": "कोल्हवी", "Simraungadh": "सिम्रौनगढ", "Mahagadhimai": "महागढीमाई", "Pacharauta": "पचरौता", "Parwanipur": "परवानीपुर", "Bishrampur": "विश्रामपुर",
    "Birgunj": "वीरगञ्ज", "Pokhariya": "पोखरिया", "Bahudarmai": "बहुदरमाई",
    "Gaur": "गौर", "Chandrapur": "चन्द्रपुर", "Garuda": "गरुडा", "Gadhimai": "गढीमाई", "Brindaban": "वृन्दावन", "Boudhimai": "बौधीमाई", "Katahariya": "कटहरिया", "Rajdevi": "राजदेवी", "Phatuwa Bijayapur": "फतुवा विजयपुर", "Dewahi Gonahi": "देवाही गोनाही",
    "Mechinagar": "मेचीनगर", "Bhadrapur": "भद्रपुर", "Birtamod": "बिर्तामोड", "Damak": "दमक", "Arjundhara": "अर्जुनधारा", "Gauradaha": "गौरादह", "Kankai": "कन्काई", "Shivasatakshi": "शिवसताक्षी",
    "Urlabari": "उर्लाबारी", "Belbari": "बेलबारी", "Pathari Shanischare": "पथरी शनिश्चरे", "Rangeli": "रंगेली", "Sunawarshi": "सुनवर्षी", "Ratuwamai": "रतुवामाई", "Letang": "लेटाङ", "Sundar Haraincha": "सुन्दर हरैंचा", "Kerabari": "केराबारी",
    "Duhabi": "दुहबी", "Barahachhetra": "बराहक्षेत्र", "Inaruwa": "इनरुवा", "Ramdhuni": "रामधुनी",
    "Phidim": "फिदिम", "Chainpur": "चैनपुर", "Khandbari": "खाँदबारी", "Dhankuta": "धनकुटा", "Ilam": "इलाम", "Bhojpur": "भोजपुर",
    "Diktel Rupakot Majhuwagadhi": "दिक्तेल रुपाकोट मझुवागढी", "Halesi Tuwachung": "हलेसी तुवाचुङ", "Siddhicharan": "सिद्धिचरण", "Triyuga": "त्रियुगा", "Katari": "कटारी", "Belaka": "बेलका", "Chaudandigadhi": "चौदण्डीगढी",
    "Suryodaya": "सूर्योदय", "Deumai": "देउमाई", "Mai": "माई", "Fakphokthum": "फाकफोकथुम",
    "Phungling": "फुङ्लिङ",
    "Banepa": "बनेपा", "Dhulikhel": "धुलिखेल", "Panauti": "पनौती", "Paunauti": "पनौती", "Namobuddha": "नमोबुद्ध", "Panchkhal": "पाँचखाल", "Mandan Deupur": "मण्डन देउपुर", "Chauri Deurali": "चौंरी देउराली", "Bhumlu": "भुम्लु", "Roshi": "रोशी", "Temal": "तेमाल", "Mahabharat": "महाभारत",
    "Bagmati": "बागमती", "Godawari": "गोदावरी", "Mahalaxmi": "महालक्ष्मी",
    "Bhimfedi": "भिम्फेदी", "Bakaiya": "बकैया", "Manahari": "मनहरी", "Thaha": "थाहा", "Makwanpurgadhi": "मकवानपुरगढी", "Indrasarowar": "इन्द्रसरोवर", "Raksirang": "राक्सिराङ्ग", "Bailas": "बैलास",
    "Kamalamai": "कमलामाई", "Dudhauli": "दुधौली", "Tinpatan": "तीनपाटन", "Hariharpurgadhi": "हरिहरपुरगढी",
    "Melamchi": "मेलम्ची", "Chautara Sangachokgadhi": "चौतारा साँगाचोकगढी", "Indrawati": "इन्द्रावती", "Barhabise": "बाह्रविसे", "Helambu": "हेलम्बु",
    "Bidur": "विदुर", "Belkotgadhi": "बेलकोटगढी", "Kakani": "काकनी", "Dupcheshwar": "दुप्चेश्वर", "Shivapuri": "शिवपुरी",
    "Gorkha": "गोरखा", "Palungtar": "पालुङ्टार", "Arughat": "आरुघाट", "Ajirkot": "अजिरकोट", "Siranchok": "सिरानचोक",
    "Besishahar": "बेसीशहर", "Sundarbazar": "सुन्दरबजार", "Rainas": "राईनास", "Marsyangdi": "मर्स्याङदी", "Madhya Nepal": "मध्य नेपाल", "Dordi": "दोर्दी",
    "Madi": "मादी", "Khairahani": "खैरहनी", "Rapti": "राप्ती", "Ratnanagar": "रत्ननगर", "Kalika": "कालिका", "Ichchhakamana": "इच्छाकामना",
    "Beni": "बेनी", "Galkot": "गल्कोट", "Jaimini": "जैमिनी", "Badigad": "बडिगाड", "Dhorpatan": "ढोरपाटन",
    "Kushma": "कुश्मा", "Phalebas": "फलेबास", "Jaljala": "जलजला", "Bihadi": "बिहादी", "Modi": "मोदी", "Paiyun": "पैयुँ", "Mahashila": "महाशिला",
    "Galyang": "गल्याङ", "Chapakot": "चापाकोट", "Bhirkot": "भीरकोट", "Putalibazar": "पुतलीबजार", "Waling": "वालिङ",
    "Devchuli": "देवचुली", "Gaidakot": "गैंडाकोट", "Kawasoti": "कावासोती", "Madhyabindu": "मध्यबिन्दु",
    "Dhadingbesi (Nilkantha)": "धादिङबेसी (निलकण्ठ)", "Dhunibesi": "धुनीबेसी", "Benighat Rorang": "बेनीघाट रोराङ्ग", "Gajuri": "गजुरी", "Galchhi": "गल्छी", "Thakre": "थाक्रे", "Siddhalek": "सिद्धलेक", "Khaniyabas": "खनियाबास", "Jwalamukhi": "ज्वालामूखी", "Gangajamuna": "गंगाजमुना", "Ruby Valley": "रुभी भ्याली",
    "Bhimeswor": "भीमेश्वर", "Jiri": "जिरी", "Kalinchok": "कालिन्चोक", "Gaurishankar": "गौरीशङ्कर", "Bigu": "बिगु", "Baiteshwor": "बैतेश्वर", "Sailung": "साइलुङ", "Melung": "मेलुङ", "Tamakoshi": "तामाकोशी",
    "Manthali": "मन्थली", "Ramechhap": "रामेछाप", "Khandadevi": "खाँडादेवी", "Doramba": "दोरम्बा", "Likhu Tamakoshi": "लिखु तामाकोशी", "Gokulganga": "गोकुलगङ्गा",
    "Dhunche (Gosaikunda)": "धुन्चे (गोसाइकुण्ड)", "Uttargaya": "उत्तरगया", "Naukunda": "नौकुण्ड", "Kalika": "कालिका",
    "Chame": "चामे", "Manang Ngisyang": "मनाङ ङिस्याङ", "Nason": "नासोँ", "Narpa Bhumi": "नार्पा भूमि",
    "Lomanthang": "लोमन्थाङ", "Baragung Muktichhetra": "बारागुङ मुक्तिक्षेत्र", "Lo-Ghekar Damodarkunda": "लो-घेकर दामोदरकुण्ड", "Gharpajhong": "घरपझोङ", "Thasang": "थासाङ",
    "Dailekh": "दैलेख", "Surkhet": "सुर्खेत", "Birendranagar": "वीरेन्द्रनगर",
  }
  return map[name] || name
}

const geoLabel = (name, type, lang) => {
  if (lang === LANG.NP) {
    const npName = muniNP(name)
    const npType = TYPE_NP[type] || type
    return `${npName} ${npType}`
  }
  return `${name} ${type}`
}

const translateDept = (dept, lang) => {
  if (lang !== LANG.NP || !dept) return dept
  let result = dept
  // Translate district names
  Object.keys(DIST_NP).forEach(en => {
    result = result.replace(new RegExp(en, 'g'), DIST_NP[en])
  })
  // Translate municipality names
  Object.keys(muniNP).forEach(en => {
    result = result.replace(new RegExp(en, 'g'), muniNP(en))
  })
  // Translate common words
  result = result.replace(/Ward/g, "वडा")
  result = result.replace(/Office/g, "कार्यालय")
  return result
}

/* ─── CONSTANTS ──────────────────────────────────────────────────── */
const ROLES = { CITIZEN: "citizen", ADMIN: "admin", OFFICER: "officer", HEAD: "head", SA: "sysadmin" }

const ST = {
  SUBMITTED:    "Pesh Gariyeko",
  INCOMPLETE:   "Adhuro",
  REGISTERED:   "Darta Bhayeko",
  FORWARDED_O:  "Pathayeko",
  UNDER_REVIEW: "Samikshyadhin",
  RETURNED_FROM_OFFICER: "Adhikrit bata Pharkayeko",
  RETURNED_FROM_HEAD: "Head bata Pharkayeko",
  RETURNED_FROM_ADMIN: "Admin bata Citizen ma Pharkayeko",
  RETURNED:     "Citizen ma Pharkayeko",
  FORWARDED_H:  "Head ko lagi Pathayeko",
  APPROVED:     "Swikrit",
  REJECTED:     "Aswikrit",
}

const ST_NP = {
  [ST.SUBMITTED]:    "पेश गरिएको",
  [ST.INCOMPLETE]:   "अधूरो",
  [ST.REGISTERED]:   "दर्ता भएको",
  [ST.FORWARDED_O]:  "पठाएको",
  [ST.UNDER_REVIEW]: "समीक्षाधीन",
  [ST.RETURNED_FROM_OFFICER]: "अधिकृतबाट फर्काएको",
  [ST.RETURNED_FROM_HEAD]: "हेडबाट फर्काएको",
  [ST.RETURNED_FROM_ADMIN]: "एडमिनबाट नागरिकमा फर्काएको",
  [ST.RETURNED]:     "नागरिकमा फर्काएको",
  [ST.FORWARDED_H]:  "प्रमुखको लागि पठाएको",
  [ST.APPROVED]:     "स्वीकृत",
  [ST.REJECTED]:     "अस्वीकृत",
}

const ST_EN = {
  [ST.SUBMITTED]: "Submitted",
  [ST.INCOMPLETE]: "Incomplete",
  [ST.REGISTERED]: "Registered",
  [ST.FORWARDED_O]: "Forwarded",
  [ST.UNDER_REVIEW]: "Under Review",
  [ST.RETURNED_FROM_OFFICER]: "Returned from Officer",
  [ST.RETURNED_FROM_HEAD]: "Returned from Head",
  [ST.RETURNED_FROM_ADMIN]: "Returned from Admin",
  [ST.RETURNED]: "Returned to Citizen",
  [ST.FORWARDED_H]: "Forwarded to Head",
  [ST.APPROVED]: "Approved",
  [ST.REJECTED]: "Rejected",
}

const STATUS_COLORS = {
  [ST.SUBMITTED]:    { bg: C.blueBg,   text: C.blue,    dot: "#3B82F6" },
  [ST.INCOMPLETE]:   { bg: C.amberBg,  text: C.amber,   dot: "#F59E0B" },
  [ST.REGISTERED]:   { bg: C.blueBg,   text: C.blue,    dot: "#3B82F6" },
  [ST.FORWARDED_O]:  { bg: C.amberBg,  text: C.amber,   dot: "#F59E0B" },
  [ST.UNDER_REVIEW]: { bg: "#EDE9FE",  text: "#5B21B6", dot: "#7C3AED" },
  [ST.RETURNED_FROM_OFFICER]: { bg: "#FFF7ED", text: "#C2410C", dot: "#EA580C" },
  [ST.RETURNED_FROM_HEAD]: { bg: "#FFF7ED", text: "#C2410C", dot: "#EA580C" },
  [ST.RETURNED_FROM_ADMIN]: { bg: "#FFF7ED", text: "#C2410C", dot: "#EA580C" },
  [ST.RETURNED]:     { bg: C.amberBg,  text: C.amber,   dot: "#F59E0B" },
  [ST.FORWARDED_H]:  { bg: "#FDF2F8",  text: "#86198F", dot: "#A21CAF" },
  [ST.APPROVED]:     { bg: C.greenBg,  text: C.green,   dot: "#16A34A" },
  [ST.REJECTED]:     { bg: C.redBg,    text: C.red,     dot: "#DC2626" },
}

const SERVICES = [
  { id: "s1", name: "Naya Nagarikta (New Citizenship)", dept: "CDO", days: 7,
    docs: [
      "Birth Certificate", 
      "Father's Citizenship (Front)", "Father's Citizenship (Back)", 
      "Mother's Citizenship (Front)", "Mother's Citizenship (Back)", 
      "Passport Size Photo"
    ] 
  },
  { id: "s2", name: "Nagarikta Pratiilipi (Citizenship Copy)", dept: "CDO", days: 3,
    docs: ["Original Citizenship (Front)", "Original Citizenship (Back)", "Passport Size Photo"] },
]

const CITIZEN_CHARTER = [
  { id: "cc1", nameNp: "नागरिकता सिफारिस", nameEn: "Citizenship Recommendation",
    docs: ["Father's/Mother's citizenship certificate", "Birth registration certificate", "Proof of relationship (family relation document)", "Ward office recommendation letter", "Applicant must appear in person with parent/guardian"] },
  { id: "cc2", nameNp: "नागरिकता हस्तान्तरण (जीवित)", nameEn: "Citizenship Transfer (Living)",
    docs: ["Father's citizenship certificate", "Birth registration certificate", "Proof of relationship", "Migration certificate (if moved from another ward/district)", "Ward office recommendation letter"] },
  { id: "cc3", nameNp: "बसाई सराई सिफारिस (एउटै जिल्ला)", nameEn: "Migration Certificate - Same District",
    docs: ["Ward office recommendation letter", "Copy of citizenship certificate", "Migration registration form (duly filled)", "House ownership or tenancy proof"] },
  { id: "cc4", nameNp: "बसाई सराई सिफारिस (नयाँ जिल्ला)", nameEn: "Migration Certificate - New District",
    docs: ["Ward office recommendation letter", "Copy of citizenship certificate", "Migration registration form", "Relationship certificate", "Previous district migration clearance"] },
  { id: "cc5", nameNp: "जन्म दर्ता र प्रमाण", nameEn: "Birth Registration & Certificate",
    docs: ["Hospital birth certificate / delivery record", "Parents' citizenship certificates", "Ward office recommendation letter", "Duly filled birth registration form", "Note: Within 35 days - free; after 35 days - late fee applies"] },
  { id: "cc6", nameNp: "विवाह दर्ता", nameEn: "Marriage Registration",
    docs: ["Citizenship certificates of both parties", "Citizenship of two witnesses", "Ward office recommendation letter", "Duly filled marriage registration form", "Passport-size photographs of both parties"] },
  { id: "cc7", nameNp: "मृत्यु दर्ता", nameEn: "Death Registration",
    docs: ["Hospital death certificate or medical proof", "Citizenship certificate of the deceased", "Ward office recommendation letter", "Duly filled death registration form", "Citizenship of the reporting family member"] },
  { id: "cc8", nameNp: "नाता प्रमाणित", nameEn: "Relationship / Relation Certificate",
    docs: ["Citizenship certificates of all involved family members", "Birth registration certificates", "Ward office recommendation letter", "Tax clearance certificate", "Passport-size photographs"] },
  { id: "cc9", nameNp: "चारित्रिक सिफारिस", nameEn: "Character Certificate Recommendation",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter", "Tax clearance certificate (current fiscal year)", "Application stating purpose"] },
  { id: "cc10", nameNp: "बसोबास सिफारिस", nameEn: "Residence Certificate Recommendation",
    docs: ["Copy of citizenship certificate", "House ownership certificate (lalpurja) or rental agreement", "Ward office recommendation letter", "Tax clearance certificate"] },
  { id: "cc11", nameNp: "घर जग्गा सिफारिस", nameEn: "Land / Property Certificate Recommendation",
    docs: ["Land ownership certificate (lalpurja)", "Copy of citizenship certificate", "Ward office recommendation letter", "Relation/ownership proof document", "Four boundary description (char killa)"] },
  { id: "cc12", nameNp: "घर नक्सा पास", nameEn: "House Map Approval",
    docs: ["Land ownership certificate (lalpurja)", "Copy of citizenship certificate", "Ward office recommendation letter", "Site plan / architectural drawing", "Four boundary description (char killa)", "Tax clearance certificate"] },
  { id: "cc13", nameNp: "व्यापार दर्ता सिफारिस", nameEn: "Business Registration Recommendation",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter", "Tax clearance certificate", "House/shop ownership proof or rental agreement", "Passport-size photograph", "Application stating nature of business"] },
  { id: "cc14", nameNp: "व्यापार नवीकरण सिफारिस", nameEn: "Business Renewal Recommendation",
    docs: ["Previous year's business registration certificate", "Previous year's tax payment receipt", "Copy of citizenship certificate", "Ward office recommendation letter"] },
  { id: "cc15", nameNp: "घर भाडा दर्ता", nameEn: "House Rental Registration",
    docs: ["Ward office recommendation letter", "Previous year's payment receipt", "Copy of citizenship certificate (owner)", "Rental agreement document"] },
  { id: "cc16", nameNp: "वैदेशिक रोजगार सिफारिस", nameEn: "Foreign Employment Recommendation",
    docs: ["Copy of citizenship certificate", "Passport copy", "Foreign employment permit / labour approval form", "Ward office recommendation letter", "Passport-size photograph"] },
  { id: "cc17", nameNp: "ज्येष्ठ नागरिक उमेर प्रमाण", nameEn: "Senior Citizen / Age Certificate",
    docs: ["Copy of citizenship certificate", "Birth registration certificate", "Ward office recommendation letter", "Passport-size photograph", "Note: Applicant must be 60 years or above"] },
  { id: "cc18", nameNp: "आय प्रमाण", nameEn: "Income Certificate",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter", "Salary slip / income source proof", "Tax clearance certificate", "Application stating purpose"] },
  { id: "cc19", nameNp: "गरिबी प्रमाण", nameEn: "Poverty Certificate",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter confirming financial status", "Application stating purpose"] },
  { id: "cc20", nameNp: "अविवाहित / एकल सिफारिस", nameEn: "Bachelorhood / Single Status Certificate",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter (confirming unmarried status)", "Passport-size photograph", "Application stating purpose"] },
  { id: "cc21", nameNp: "स्थानीय उत्पादन / कृषि प्रमाण", nameEn: "Local Production / Agricultural Certificate",
    docs: ["Land ownership certificate (lalpurja)", "Copy of citizenship certificate", "Ward office recommendation letter", "Proof of agricultural production or activity"] },
  { id: "cc22", nameNp: "कर चुक्ता प्रमाण", nameEn: "Tax Clearance Certificate",
    docs: ["Previous year(s) tax payment receipts", "Property / house ownership proof", "Copy of citizenship certificate", "Ward office recommendation letter"] },
  { id: "cc23", nameNp: "अपाङ्गता सिफारिस", nameEn: "Disability / Handicap Recommendation",
    docs: ["Medical/hospital certificate confirming disability", "Copy of citizenship certificate", "Ward office recommendation letter", "Passport-size photograph"] },
  { id: "cc24", nameNp: "नयाँ घर नम्बर", nameEn: "New House Number Assignment",
    docs: ["Land ownership certificate (lalpurja)", "House construction completion proof", "Ward office recommendation letter", "Copy of citizenship certificate", "Approved house map copy"] },
  { id: "cc25", nameNp: "सामान्य सिफारिस", nameEn: "General Recommendation Letter",
    docs: ["Copy of citizenship certificate", "Ward office recommendation letter", "Supporting documents as per stated purpose", "Application clearly stating purpose of recommendation"] },
  { id: "cc26", nameNp: "सामाजिक सुरक्षा भत्ता", nameEn: "Social Security Allowance",
    docs: ["Copy of citizenship certificate", "Age/disability/widow proof as applicable", "Ward office recommendation letter", "Passport-size photograph", "Bank account details (for fund transfer)"] },
  { id: "cc27", nameNp: "जग्गा उपयोग प्रमाण", nameEn: "Land Use Certificate",
    docs: ["Land ownership certificate (lalpurja)", "Copy of citizenship certificate", "Ward office recommendation letter", "Site plan / sketch of land", "Four boundary description (char killa)"] },
  { id: "cc28", nameNp: "भवन निर्माण सम्पन्न प्रमाण", nameEn: "Building Completion Certificate",
    docs: ["Ward office recommendation letter", "Approved house map (original copy)", "Site inspection by municipality engineer", "Copy of citizenship certificate", "Tax clearance certificate"] },
  { id: "cc29", nameNp: "सम्पत्ति हस्तान्तरण सिफारिस", nameEn: "Property Transfer Recommendation",
    docs: ["Land/property registration certificate", "Citizenship certificates of both parties (transferor & transferee)", "Proof of relationship (for family transfers)", "Ward office recommendation letter", "Tax clearance certificate"] },
  { id: "cc30", nameNp: "वातावरणीय स्वीकृति प्रमाण", nameEn: "Environmental Clearance Certificate",
    docs: ["Ward office recommendation letter", "Business / industry registration certificate", "Copy of citizenship certificate", "Environmental impact description / plan"] },
  { id: "cc31", nameNp: "अंशबन्डा सिफारिस", nameEn: "Land Partition (Amsabanda) Recommendation",
    docs: ["Land ownership certificate (lalpurja)", "Citizenship certificates of all involved parties", "Proof of relationship among parties", "Ward office recommendation letter", "Land measurement / survey report"] },
  { id: "cc32", nameNp: "उजुरी / गुनासो दर्ता", nameEn: "Complaint / Grievance Registration",
    docs: ["Written application clearly stating the complaint", "Copy of citizenship certificate", "Supporting evidence / documents related to complaint", "Note: Free of charge; processed as per municipal grievance rules"] },
]

const ALL_SERVICES = [...SERVICES, ...CITIZEN_CHARTER.map(s => ({ ...s, name: s.nameEn }))]

// NEPAL_GEO imported from nepalGeo.json

const d = (n) => {
  const dt = new Date(); dt.setDate(dt.getDate() - n)
  return dt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}

/* ─── SEED DATA ──────────────────────────────────────────────────── */
const SEED_APPS = [
  {
    id: "SID-2081-000001", seq: 1,
    citizenId: "C001", citizenName: "Ramesh Prasad Sharma", citizenPhone: "9841234567",
    service: "Nagarikta Pratiilipi (Citizenship Copy)", serviceId: "s2",
    department: "Siddharthanagar Ward 3 Office, Rupandehi", deptId: "LOCAL-Rupandehi-Siddharthanagar-3",
    status: ST.SUBMITTED, submittedDate: d(0),
    tier: "Sanghiya", province: "Lumbini Province", district: "Rupandehi",
    subject: "Required for bank account opening purpose",
    dob: "2040-04-15", gender: "Male",
    municipality: "Siddharthanagar",
    ward: "3", citizenshipNo: "09-01-70-12345",
    docs: [{ name: "citizenship_front.jpg", size: "1.2 MB" }, { name: "photo.jpg", size: "0.4 MB" }],
    timeline: [
      { date: d(0), action: "Application submitted online", actor: "Ramesh Prasad Sharma", role: "Citizen" },
    ],
    remarks: [], adminNotes: "", officerNotes: "", headNotes: "",
  },
  {
    id: "SID-2081-000002", seq: 2,
    citizenId: "C002", citizenName: "Maya Kumari Shrestha", citizenPhone: "9851234567",
    service: "Naya Nagarikta (New Citizenship)", serviceId: "s1",
    department: "Siddharthanagar Ward 3 Office, Rupandehi", deptId: "LOCAL-Rupandehi-Siddharthanagar-3",
    assignedDepartments: ["finance"],
    assignedDepartment: "finance",
    status: ST.REGISTERED, submittedDate: d(2),
    tier: "Sanghiya", province: "Lumbini Province", district: "Rupandehi",
    subject: "New citizenship application - attained age 18",
    dob: "2063-05-10", gender: "Male",
    municipality: "Siddharthanagar",
    ward: "3", citizenshipNo: "",
    docs: [
      { name: "birth_certificate.pdf", size: "1.5 MB" },
      { name: "fathers_citizenship.pdf", size: "2.2 MB" },
      { name: "photo.jpg", size: "0.4 MB" },
    ],
    timeline: [
      { date: d(2), action: "Application submitted online", actor: "Maya Kumari Shrestha", role: "Citizen" },
      { date: d(1), action: "Documents verified and registered", actor: "Sita Devi Adhikari", role: "Admin" },
    ],
    remarks: [{ by: "Admin", text: "Documents verified. Ready for forwarding." }],
    adminNotes: "Documents verified. Ready for forwarding.", officerNotes: "", headNotes: "",
  },
  {
    id: "SID-2081-000003", seq: 3,
    citizenId: "C003", citizenName: "Gopal Bahadur KC", citizenPhone: "9861234567",
    service: "Chaalan (Police Clearance)", serviceId: "s4",
    department: "Siddharthanagar Ward 3 Office, Rupandehi", deptId: "LOCAL-Rupandehi-Siddharthanagar-3",
    assignedDepartments: ["co-operative"],
    assignedDepartment: "co-operative",
    status: ST.UNDER_REVIEW, submittedDate: d(5),
    tier: "Sanghiya", province: "Lumbini Province", district: "Rupandehi",
    subject: "Police clearance for foreign employment",
    dob: "2052-12-01", gender: "Female",
    municipality: "Siddharthanagar",
    ward: "3", citizenshipNo: "09-01-72-98765",
    docs: [{ name: "citizenship.pdf", size: "1.9 MB" }, { name: "photo.jpg", size: "0.3 MB" }],
    timeline: [
      { date: d(5), action: "Application submitted online", actor: "Gopal Bahadur KC", role: "Citizen" },
      { date: d(4), action: "Documents verified and registered", actor: "Sita Devi Adhikari", role: "Admin" },
      { date: d(3), action: "Forwarded to Section Officer for Ruju", actor: "Sita Devi Adhikari", role: "Admin" },
    ],
    remarks: [{ by: "Admin", text: "Documents verified." }],
    adminNotes: "Verified.", officerNotes: "Reviewing...", headNotes: "",
    assignedOfficer: "Binod Kumar Poudel",
  },
]

/* ─── DEMO USERS ─────────────────────────────────────────────────── */
const USERS = {
  citizen:  { id: "C001", name: "Ramesh Prasad Sharma", nameNp: "रमेश प्रसाद शर्मा", role: ROLES.CITIZEN,  phone: "9841234567", cred: "9841234567 / OTP: 1234" },
  admin:    { id: "A001", name: "Sita Devi Adhikari",   nameNp: "सीता देवी अधिकारी",   role: ROLES.ADMIN,   dept: "Kathmandu Metropolitan City Ward 10 Office", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", cred: "sita.adhikari / Pass@1234" },
  admin2:   { id: "A002", name: "Hari Prasad Ghimire",  nameNp: "हरि प्रसाद घिमिरे",  role: ROLES.ADMIN,   dept: "Kathmandu Metropolitan City Ward 3 Office", deptId: "LOCAL-Kathmandu-Kathmandu-3", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "3", cred: "hari.ghimire / Pass@1234" },
  officer_finance:  { id: "O001", name: "Rajesh Sharma",   nameNp: "राजेश शर्मा",   role: ROLES.OFFICER, dept: "Kathmandu Metropolitan City Ward 10 Office", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Finance Officer", department: "finance", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", cred: "rajesh.sharma / Pass@1234" },
  officer_coop:  { id: "O002", name: "Mina Thapa",   nameNp: "मिना थापा",   role: ROLES.OFFICER, dept: "Kathmandu Metropolitan City Ward 10 Office", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Co-operative Officer", department: "co-operative", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", cred: "mina.thapa / Pass@1234" },
  officer_edu:  { id: "O003", name: "Krishna Aryal",   nameNp: "कृष्ण अर्याल",   role: ROLES.OFFICER, dept: "Kathmandu Metropolitan City Ward 10 Office", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Education Officer", department: "education", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", cred: "krishna.aryal / Pass@1234" },
  head:     { id: "H001", name: "Dr. Laxmi Prasad Bhattarai", nameNp: "डा. लक्ष्मी प्रसाद भट्टराई", role: ROLES.HEAD, dept: "Kathmandu Metropolitan City Ward 10 Office", deptId: "LOCAL-Kathmandu-Kathmandu-10", designation: "Chief District Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "10", cred: "laxmi.bhattarai / Pass@1234" },
  adminMain: { id: "A003", name: "Bishnu Maya Karki", nameNp: "विष्णु माया कार्की", role: ROLES.ADMIN, dept: "Kathmandu Metropolitan City Office", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "Computer Operator", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", cred: "bishnu.karki / Pass@1234" },
  officerMain: { id: "O004", name: "Prakash Neupane", nameNp: "प्रकाश न्यौपाने", role: ROLES.OFFICER, dept: "Kathmandu Metropolitan City Office", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "General Officer", department: "finance", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", cred: "prakash.neupane / Pass@1234" },
  headMain: { id: "H002", name: "Gyanu Kumari Poudel", nameNp: "ज्ञानु कुमारी पौडेल", role: ROLES.HEAD, dept: "Kathmandu Metropolitan City Office", deptId: "LOCAL-Kathmandu-Kathmandu-0", designation: "Chief Administrative Officer", province: "Bagmati Province", district: "Kathmandu", municipality: "Kathmandu", ward: "0", cred: "gyanu.poudel / Pass@1234" },
  sysadmin: { id: "SA01", name: "IT Administrator",    nameNp: "IT प्रशासक",             role: ROLES.SA,      designation: "System Administrator", cred: "sysadmin / SysAdmin@2082" },
}

/* ─── HELPERS ────────────────────────────────────────────────────── */
const StatusBadge = ({ status, small, lang }) => {
  const sc = STATUS_COLORS[status] || { bg: "#F3F4F6", text: "#6B7280", dot: "#9CA3AF" }
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5,
      background: sc.bg, color: sc.text,
      padding: small ? "2px 8px" : "4px 10px",
      borderRadius: 20, fontSize: small ? 11 : 12, fontWeight: 600, fontFamily: font.body }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: sc.dot, flexShrink: 0 }} />
      {lang === LANG.NP ? (ST_NP[status] || status) : (ST_EN[status] || status)}
    </span>
  )
}

const Btn = ({ children, onClick, variant = "primary", small, disabled, style = {} }) => {
  const base = {
    fontFamily: font.body, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer",
    border: "none", borderRadius: 6, transition: "all .15s", opacity: disabled ? .5 : 1,
    padding: small ? "6px 14px" : "9px 20px", fontSize: small ? 12 : 14, ...style
  }
  const v = {
    primary:  { background: C.navyMid, color: "#fff" },
    danger:   { background: C.crimson, color: "#fff" },
    success:  { background: "#15803D", color: "#fff" },
    ghost:    { background: "transparent", color: C.navyMid, border: `1px solid ${C.navyMid}` },
    muted:    { background: C.bg, color: C.textSec, border: `1px solid ${C.border}` },
  }
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...v[variant] }}>{children}</button>
}

const Card = ({ children, style = {} }) => (
  <div style={{ background: C.surface, borderRadius: 10, border: `1px solid ${C.border}`, padding: "1.25rem", boxShadow: C.shadow, ...style }}>
    {children}
  </div>
)

const Tag = ({ label, value }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
    <span style={{ fontSize: 11, color: C.textMut, fontFamily: font.body, textTransform: "uppercase", letterSpacing: .5 }}>{label}</span>
    <span style={{ fontSize: 13, color: C.textPri, fontFamily: font.body, fontWeight: 500 }}>{value}</span>
  </div>
)

const Input = ({ label, value, onChange, placeholder, type = "text", required }) => {
  const [showPw, setShowPw] = useState(false)
  const isPw = type === "password"
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: C.textSec, fontFamily: font.body }}>
        {label}{required && <span style={{ color: C.crimson }}> *</span>}
      </label>
      <div style={{ position: "relative" }}>
        <input type={isPw && showPw ? "text" : type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
          style={{ padding: isPw ? "8px 36px 8px 11px" : "8px 11px", borderRadius: 6, border: `1px solid ${C.border}`,
            fontSize: 13, fontFamily: font.body, outline: "none", color: C.textPri,
            background: C.surface, width: "100%", boxSizing: "border-box" }} />
        {isPw && (
          <button type="button" onClick={() => setShowPw(p => !p)}
            style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", fontSize: 15, color: C.textSec, lineHeight: 1, padding: 4 }}>
            {showPw ? "🙈" : "👁"}
          </button>
        )}
      </div>
    </div>
  )
}

const Select = ({ label, value, onChange, options, required, lang }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 12, fontWeight: 600, color: C.textSec, fontFamily: font.body }}>
      {label}{required && <span style={{ color: C.crimson }}> *</span>}
    </label>
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ padding: "8px 11px", borderRadius: 6, border: `1px solid ${C.border}`,
        fontSize: 13, fontFamily: font.body, color: C.textPri, background: C.surface,
        width: "100%", boxSizing: "border-box" }}>
      <option value="">{lang ? tr(lang, "— छान्नुहोस् —", "— Select —") : "— Select —"}</option>
      {options.map(o => <option key={o.value || o} value={o.value || o} disabled={o.disabled}>{o.label || o}{o.disabled ? (lang ? tr(lang, " (उपलब्ध छैन)", " (Not Available)") : " (Not Available)") : ""}</option>)}
    </select>
  </div>
)

const Textarea = ({ label, value, onChange, placeholder, rows = 3 }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 12, fontWeight: 600, color: C.textSec, fontFamily: font.body }}>{label}</label>
    <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      style={{ padding: "8px 11px", borderRadius: 6, border: `1px solid ${C.border}`,
        fontSize: 13, fontFamily: font.body, color: C.textPri, background: C.surface,
        width: "100%", boxSizing: "border-box", resize: "vertical" }} />
  </div>
)

const Timeline = ({ events, lang }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
    {events.map((e, i) => (
      <div key={i} style={{ display: "flex", gap: 12, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.navyMid, flexShrink: 0, marginTop: 4 }} />
          {i < events.length - 1 && <div style={{ width: 2, flex: 1, background: C.border, minHeight: 24, marginTop: 2 }} />}
        </div>
        <div style={{ paddingBottom: 16 }}>
          <div style={{ fontSize: 13, color: C.textPri, fontFamily: font.body, fontWeight: 500 }}>{e.action}</div>
          <div style={{ fontSize: 11, color: C.textMut, fontFamily: font.body, marginTop: 2 }}>
            {e.date} · {e.actor} · <span style={{ color: C.navyMid }}>{trRole(e.role.toLowerCase(), lang)}</span>
          </div>
        </div>
      </div>
    ))}
  </div>
)

const Modal = ({ title, children, onClose, width = 560 }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 100,
    display: "flex", alignItems: "flex-start", justifyContent: "center", overflowY: "auto", padding: "40px 20px" }}>
    <div style={{ background: C.surface, borderRadius: 12, width, maxWidth: "100%",
      boxShadow: "0 20px 60px rgba(0,0,0,.25)", flexShrink: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "1rem 1.25rem", borderBottom: `1px solid ${C.border}` }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: C.textPri, fontFamily: font.body }}>{title}</h2>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer",
          fontSize: 20, color: C.textSec, lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: "1.25rem" }}>{children}</div>
    </div>
  </div>
)

const FORWARDED_STATUSES = [ST.FORWARDED_O, ST.UNDER_REVIEW, ST.FORWARDED_H, ST.APPROVED, ST.RETURNED_FROM_OFFICER, ST.RETURNED_FROM_HEAD, ST.RETURNED_FROM_ADMIN]

const QUEUE_STEPS = [
  { key: ST.SUBMITTED, labelNP: "नागरिकले पेश", labelEN: "Submitted by Citizen" },
  { key: ST.REGISTERED, labelNP: "दर्ता भयो", labelEN: "Registered" },
  { key: ST.FORWARDED_O, labelNP: "अधिकृतमा", labelEN: "With Officer" },
  { key: ST.UNDER_REVIEW, labelNP: "अधिकृतमा", labelEN: "With Officer" },
  { key: ST.FORWARDED_H, labelNP: "हेडमा", labelEN: "With Head" },
  { key: ST.APPROVED, labelNP: "स्वीकृत", labelEN: "Approved" },
  { key: ST.REJECTED, labelNP: "अस्वीकृत", labelEN: "Rejected" },
  { key: ST.INCOMPLETE, labelNP: "अधूरो", labelEN: "Incomplete" },
  { key: ST.RETURNED, labelNP: "फिर्ता", labelEN: "Returned" },
]

const QueueProgress = ({ app, lang }) => {
  const status = app.status
  const steps = QUEUE_STEPS.filter(s => ![ST.UNDER_REVIEW, ST.RETURNED_FROM_OFFICER, ST.RETURNED_FROM_HEAD, ST.RETURNED_FROM_ADMIN].includes(s.key))
  const stepIndex = steps.findIndex(s => s.key === status)
  const activeIndex = stepIndex >= 0 ? stepIndex : 0
  const isIncomplete = status === ST.INCOMPLETE || status === ST.RETURNED

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: C.textSec, textTransform: "uppercase", letterSpacing: .5, marginBottom: 12 }}>
        {tr(lang, "आवेदन स्थिति", "Application Progress")}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        {steps.map((step, i) => {
          const isDone = i < activeIndex && !isIncomplete
          const isCurrent = i === activeIndex && !isIncomplete
          const isBlocked = i > activeIndex && !isIncomplete
          return (
            <div key={i} style={{ flex: 1, display: "flex", alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: isDone ? C.green : isCurrent ? C.navyMid : isIncomplete ? C.crimson : C.border,
                  color: (isDone || isCurrent) ? "#fff" : C.textMut,
                  fontSize: 11, fontWeight: 700,
                  border: isCurrent ? `3px solid ${C.gold}` : "3px solid transparent",
                  transition: "all .3s",
                }}>
                  {isDone ? "Y" : i + 1}
                </div>
                <div style={{
                  fontSize: 9, fontWeight: 600, marginTop: 4, textAlign: "center",
                  color: isDone ? C.green : isCurrent ? C.navyMid : isIncomplete ? C.crimson : C.textMut,
                }}>
                  {lang === LANG.NP ? step.labelNP : step.labelEN}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div style={{ width: 24, height: 2, background: isDone ? C.green : isIncomplete ? C.crimson : C.border, flexShrink: 0, borderRadius: 1 }} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const AppRow = ({ app, onClick, lang }) => {
  const isForwarded = FORWARDED_STATUSES.includes(app.status)
  const isAccepted = app.status === ST.APPROVED
  return (
    <div onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0",
      borderBottom: `1px solid ${C.border}`, cursor: "pointer", transition: "background .1s" }}
      onMouseEnter={e => e.currentTarget.style.background = C.bg}
      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: font.body, fontSize: 13, fontWeight: 600, color: C.textPri, marginBottom: 2 }}>
          {app.id}
        </div>
        <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {trSvc(app.serviceId, lang)}
        </div>
      </div>
      <div style={{ flex: 1, fontFamily: font.body, fontSize: 12, color: C.textSec }}>{app.citizenName}</div>
      {isAccepted && (
        <span style={{ fontSize: 10, fontWeight: 700, background: C.greenBg, color: C.green, padding: "2px 8px", borderRadius: 12, flexShrink: 0 }}>
          {tr(lang, " स्वीकृत", " Accepted")}
        </span>
      )}
      {isForwarded && !isAccepted && (
        <span style={{ fontSize: 14, color: "#7C3AED", flexShrink: 0 }} title={tr(lang, "पठाइएको", "Forwarded")}>→</span>
      )}
      <div style={{ flex: "0 0 auto" }}><StatusBadge status={app.status} small lang={lang} /></div>
      <div style={{ fontFamily: font.body, fontSize: 11, color: C.textMut, flex: "0 0 80px", textAlign: "right" }}>{app.submittedDate}</div>
    </div>
  )
}

/* ─── APP DETAIL VIEW ────────────────────────────────────────────── */
const AppDetail = ({ app, onClose, role, onAction, user, lang }) => {
  const [officerRemark, setOfficerRemark] = useState("")
  const [headReason, setHeadReason] = useState("")
  const [officerOutcome, setOfficerOutcome] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  const [forwardDepartments, setForwardDepartments] = useState({})
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ ...app })
  const [editProvince, setEditProvince] = useState(app.province || "")
  const [editDistrict, setEditDistrict] = useState(app.district || "")
  const [editMunicipality, setEditMunicipality] = useState(app.municipality || "")
  const [editOfficeName, setEditOfficeName] = useState(app.officeName || "")
  const [uploading, setUploading] = useState(false)

  const handleFinalUpload = async (fileData, fileName) => {
    await onAction("upload_final", { fileData, fileName })
  }

  useEffect(() => {
    setEditForm({ ...app })
    setEditProvince(app.province || "")
    setEditDistrict(app.district || "")
    setEditMunicipality(app.municipality || "")
    setEditOfficeName(app.officeName || "")
    setForwardDepartments({})
    setEditMode(false)
  }, [app.id])

  const citizenCanEdit = role === ROLES.CITIZEN && [ST.REJECTED, ST.RETURNED, ST.INCOMPLETE].includes(app.status)
  const adminCanEdit = role === ROLES.ADMIN && ![ST.APPROVED].includes(app.status)
  const officerCanEdit = role === ROLES.OFFICER && [ST.FORWARDED_O, ST.UNDER_REVIEW, ST.RETURNED_FROM_HEAD].includes(app.status)
  const headCanEdit = role === ROLES.HEAD && [ST.FORWARDED_H].includes(app.status)
  const saCanEdit = role === ROLES.SA
  const canEdit = citizenCanEdit || adminCanEdit || officerCanEdit || headCanEdit || saCanEdit
  const provinces = Object.keys(NEPAL_GEO)
  const districts = editProvince ? Object.keys(NEPAL_GEO[editProvince] || {}) : []
  const municipalities = editDistrict ? Object.keys(NEPAL_GEO[editProvince]?.[editDistrict] || {}) : []
  const officeNameOptions = useMemo(() => {
    if (!editProvince || !editDistrict || !editMunicipality) return []
    const muniData = NEPAL_GEO[editProvince]?.[editDistrict]?.[editMunicipality]
    if (!muniData) return []
    const wardCount = muniData.wards || 35
    const muniType = muniData.type || ""
    const opts = []
    const mainLabel = lang === LANG.NP
      ? `${muniNP(editMunicipality) || editMunicipality} ${TYPE_NP[muniType] || muniType}`
      : `${editMunicipality} ${muniType}`
    opts.push({ value: `${editMunicipality} ${muniType}`, label: mainLabel })
    for (let i = 1; i <= wardCount; i++) {
      const wardLabel = lang === LANG.NP
        ? `${muniNP(editMunicipality) || editMunicipality} ${TYPE_NP[muniType] || muniType}, वडा ${i}`
        : `${editMunicipality} ${muniType} Ward ${i}`
      opts.push({ value: `${editMunicipality} ${muniType} Ward ${i}`, label: wardLabel })
    }
    return opts
  }, [editProvince, editDistrict, editMunicipality, lang])
  const ef = (k) => (v) => setEditForm(p => ({ ...p, [k]: v }))

  const tabs = ["overview", "documents", "timeline", "remarks"]
  const tabLabel = (t) => ({
    overview: tr(lang, "अवलोकन", "Overview"),
    documents: tr(lang, "कागजात", "Documents"),
    timeline: tr(lang, "समयरेखा", "Timeline"),
    remarks: tr(lang, "कैफियत", "Remarks"),
  }[t] || t)

  return (
    <Modal title={`${tr(lang, "दरखास्त", "Application")}: ${app.id}`} onClose={onClose} width={680}>
      {/* Queue Progress */}
      <QueueProgress app={app} lang={lang} />

      {/* Header */}
      <div style={{ background: C.bg, borderRadius: 8, padding: "12px 14px", marginBottom: 16,
        display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontFamily: font.body, fontSize: 15, fontWeight: 700, color: C.textPri }}>{trSvc(app.serviceId, lang)}</div>
          <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec, marginTop: 3 }}>
            {translateDept(app.department, lang)} · {tr(lang, "पेश मिति", "Submitted")}: {app.submittedDate}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <StatusBadge status={app.status} lang={lang} />
          {canEdit && !editMode && (
            <Btn small variant="ghost" onClick={() => {
              const existing = app.assignedDepartments || (app.assignedDepartment ? [app.assignedDepartment] : [])
              setForwardDepartments(existing.reduce((acc, d) => ({ ...acc, [d]: true }), {}))
              setEditMode(true)
            }}>
              {tr(lang, "सम्पादन गर्नुहोस्", "Edit Application")}
            </Btn>
          )}
          {canEdit && editMode && (
            <Btn small variant="ghost" onClick={() => { setEditMode(false); setEditForm({ ...app }); setEditProvince(app.province || ""); setEditDistrict(app.district || ""); setEditMunicipality(app.municipality || ""); setEditOfficeName(app.officeName || "") }}>
              {tr(lang, "रद्द गर्नुहोस्", "Cancel")}
            </Btn>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, borderBottom: `1px solid ${C.border}`, marginBottom: 16 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            style={{ fontFamily: font.body, fontSize: 12, fontWeight: 600, padding: "7px 14px",
              background: "none", border: "none", cursor: "pointer", textTransform: "capitalize",
              borderBottom: activeTab === t ? `2px solid ${C.navyMid}` : "2px solid transparent",
              color: activeTab === t ? C.navyMid : C.textSec }}>
            {tabLabel(t)}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {editMode ? (
            <>
              <Input label={tr(lang, "पहिलो नाम", "First Name")} value={editForm.firstName} onChange={ef("firstName")} required />
              <Input label={tr(lang, "बीचको नाम", "Middle Name")} value={editForm.middleName} onChange={ef("middleName")} />
              <Input label={tr(lang, "थर", "Last Name")} value={editForm.lastName} onChange={ef("lastName")} required />
              <Input label={tr(lang, "जन्म मिति (BS)", "Date of Birth (BS)")} value={editForm.dob} onChange={ef("dob")} required />
              <Select lang={lang} label={tr(lang, "लिङ्ग", "Gender")} value={editForm.gender} onChange={ef("gender")}
                options={[{ value: "Male", label: tr(lang, "पुरुष", "Male") }, { value: "Female", label: tr(lang, "महिला", "Female") }]} required />
              <Input label={tr(lang, "नागरिकता नं.", "Citizenship No.")} value={editForm.citizenshipNo} onChange={ef("citizenshipNo")} />
              <Input label={tr(lang, "बुवाको नाम", "Father's Name")} value={editForm.fatherName} onChange={ef("fatherName")} />
              <Input label={tr(lang, "आमाको नाम", "Mother's Name")} value={editForm.motherName} onChange={ef("motherName")} />
              <Input label={tr(lang, "हजुरबुवाको नाम", "Grandfather's Name")} value={editForm.grandfatherName} onChange={ef("grandfatherName")} />
              <Input label={tr(lang, "विषय / उद्देश्य", "Subject / Purpose")} value={editForm.subject} onChange={ef("subject")} required />
              <Select lang={lang} label={tr(lang, "प्रदेश", "Province")} value={editProvince} onChange={(v) => { setEditProvince(v); setEditDistrict(""); setEditMunicipality(""); setEditOfficeName(""); }}
                options={provinces.map(p => ({ value: p, label: lang === LANG.NP ? (PROV_NP[p] || p) : p }))} required />
              <Select lang={lang} label={tr(lang, "जिल्ला", "District")} value={editDistrict} onChange={(v) => { setEditDistrict(v); setEditMunicipality(""); setEditOfficeName(""); }}
                options={districts.map(d => ({ value: d, label: lang === LANG.NP ? (DIST_NP[d] || d) : d }))} required />
              <Select lang={lang} label={tr(lang, "न.पा./गा.पा.", "Municipality / Rural Municipality")} value={editMunicipality} onChange={(v) => { setEditMunicipality(v); setEditOfficeName(""); }}
                options={municipalities.map(m => { const md = NEPAL_GEO[editProvince]?.[editDistrict]?.[m]; return { value: m, label: geoLabel(m, md?.type || "", lang) } })} required />
              <Select lang={lang} label={tr(lang, "कार्यालयको नाम", "Office Name")} value={editOfficeName} onChange={setEditOfficeName}
                options={officeNameOptions.length ? officeNameOptions : [{ value: "", label: tr(lang, "— पहिले न.पा./गा.पा. छान्नुहोस् —", "— Select Municipality First —") }]} required />
              {!citizenCanEdit && (
                <div style={{ gridColumn: "1/-1", marginTop: 8, padding: "12px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, marginBottom: 8 }}>
                    {tr(lang, "पठाउने विभागहरू चयन गर्नुहोस्:", "Forward to Departments:")}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {DEPARTMENTS.map(d => {
                      const deptState = forwardDepartments[d.id]
                      return (
                        <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                          padding: "6px 10px", borderRadius: 6,
                          background: deptState ? C.greenBg : "transparent",
                          border: `1px solid ${deptState ? C.green : "transparent"}` }}>
                          <input type="checkbox" checked={!!deptState} onChange={() =>
                            setForwardDepartments(prev => ({ ...prev, [d.id]: !prev[d.id] }))
                          } style={{ accentColor: C.green }} />
                          <span style={{ fontSize: 14, fontWeight: 600, color: C.textPri }}>{lang === LANG.NP ? d.labelNP : d.labelEN}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}
              {canEdit && (
                <div style={{ gridColumn: "1/-1", marginTop: 8, display: "flex", gap: 8 }}>
                  <Btn variant="primary" onClick={() => {
                    const updatedData = {
                      firstName: editForm.firstName,
                      middleName: editForm.middleName,
                      lastName: editForm.lastName,
                      dob: editForm.dob,
                      dobAd: editForm.dobAd,
                      gender: editForm.gender,
                      citizenshipNo: editForm.citizenshipNo,
                      fatherName: editForm.fatherName,
                      motherName: editForm.motherName,
                      grandfatherName: editForm.grandfatherName,
                      subject: editForm.subject,
                      province: editProvince,
                      district: editDistrict,
                      municipality: editMunicipality,
                      officeName: editOfficeName,
                      ward: editOfficeName ? (editOfficeName.match(/Ward\s+(\d+)/i)?.[1] || "") : "",
                      docs: editForm.docs || app.docs,
                    }
                    if (citizenCanEdit) {
                      onAction("citizen_resubmit", { updatedData })
                    } else {
                      const selectedDepts = Object.entries(forwardDepartments).filter(([,v]) => v).map(([k]) => k)
                      if (selectedDepts.length) {
                        onAction("admin_resubmit", { updatedData, departments: selectedDepts })
                      } else {
                        onAction("admin_update", { updatedData })
                      }
                    }
                    setEditMode(false)
                  }}>
                    {citizenCanEdit
                      ? tr(lang, "परिवर्तन गरी पेश गर्नुहोस्", "Save & Resubmit")
                      : tr(lang, "परिवर्तन सुरक्षित गर्नुहोस्", "Save Changes")}
                  </Btn>
                </div>
              )}
            </>
          ) : (
            <>
              <Tag label={tr(lang, "निवेदक", "Applicant")} value={app.citizenName} />
              <Tag label={tr(lang, "फोन", "Phone")} value={app.citizenPhone} />
              <Tag label={tr(lang, "सेवा", "Service")} value={trSvc(app.serviceId, lang)} />
              <Tag label={tr(lang, "कार्यालय", "Department")} value={translateDept(app.department, lang)} />
              <Tag label={tr(lang, "जन्म मिति", "Date of Birth")} value={app.dob} />
              <Tag label={tr(lang, "लिङ्ग", "Gender")} value={app.gender === "Male" ? tr(lang, "पुरुष", "Male") : app.gender === "Female" ? tr(lang, "महिला", "Female") : tr(lang, "अन्य", "Other")} />
              <Tag label={tr(lang, "प्रदेश", "Province")} value={lang === LANG.NP ? (PROV_NP[app.province] || app.province) : app.province} />
              <Tag label={tr(lang, "न.पा./गा.पा. / वडा", "Municipality / Rural Municipality / Ward")} value={`${lang === LANG.NP ? (muniNP(app.municipality) || app.municipality) : app.municipality}, ${tr(lang, "वडा", "Ward")} ${app.ward}`} />
              {app.citizenshipNo && <Tag label={tr(lang, "नागरिकता नं.", "Citizenship No.")} value={app.citizenshipNo} />}
              {(app.assignedDepartments || (app.assignedDepartment ? [app.assignedDepartment] : [])).length > 0 && <Tag label={tr(lang, "जिम्मेवार विभाग", "Assigned Dept.")} value={(app.assignedDepartments || [app.assignedDepartment]).map(d => trDept(d, lang)).join(", ")} />}
              <Tag label={tr(lang, "विभाग", "Department")} value={trTier(app.tier, lang)} />
              {app.dobAd && <Tag label={tr(lang, "जन्म मिति (ई.सं.)", "Date of Birth (A.D.)")} value={app.dobAd} />}
              {app.fatherName && <Tag label={tr(lang, "बुवाको नाम", "Father's Name")} value={app.fatherName} />}
              {app.motherName && <Tag label={tr(lang, "आमाको नाम", "Mother's Name")} value={app.motherName} />}
              {app.grandfatherName && <Tag label={tr(lang, "हजुरबुवाको नाम", "Grandfather's Name")} value={app.grandfatherName} />}
              <div style={{ gridColumn: "1/-1" }}>
                <Tag label={tr(lang, "विषय / उद्देश्य", "Subject / Purpose")} value={app.subject} />
              </div>
            </>
          )}
          {app.missingDocs && (
            <div style={{ gridColumn: "1/-1", background: C.amberBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 4 }}>
                {tr(lang, "हराइएका कागजात — नागरिक कार्य आवश्यक", "Missing Documents — Citizen Action Required")}
              </div>
              {app.missingDocs.map(d => (
                <div key={d} style={{ fontSize: 12, color: C.amber, fontFamily: font.body }}>• {d}</div>
              ))}
            </div>
          )}
          {app.rejectionReason && (
            <div style={{ gridColumn: "1/-1", background: C.redBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.red, fontFamily: font.body, marginBottom: 4 }}>
                {tr(lang, "अस्वीकृत कारण", "Rejection Reason")}
              </div>
              <div style={{ fontSize: 12, color: C.red, fontFamily: font.body }}>{app.rejectionReason}</div>
            </div>
          )}
          {app.status === ST.APPROVED && role === ROLES.CITIZEN && (
            <div style={{ gridColumn: "1/-1", background: C.greenBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.green, fontFamily: font.body, marginBottom: 4 }}>
                {(() => {
                  if (app.finalDocsSent) return tr(lang, " स्वीकृत — कागजात अपलोड भयो", " Approved — Document Uploaded")
                  return tr(lang, " स्वीकृत — अन्तिम कागजातहरू", " Approved — Final Documents")
                })()}
              </div>
              <div style={{ fontSize: 12, color: C.green, fontFamily: font.body }}>
                {lang === LANG.NP ? `${app.approvalDate} मा ${app.approvedBy} द्वारा स्वीकृत` : `Approved on ${app.approvalDate} by ${app.approvedBy}`}
              </div>
              {(() => {
                const docs = app.finalDocuments || (app.finalDocumentUrl ? [{ url: app.finalDocumentUrl, name: app.finalDocumentName || "document" }] : [])
                return docs.length > 0 ? (
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                    {docs.map((doc, i) => (
                      <Btn key={i} small variant="success" onClick={() => {
                        const a = document.createElement("a")
                        a.href = doc.url; a.download = doc.name || "document"
                        document.body.appendChild(a); a.click(); document.body.removeChild(a)
                      }}>
                        {tr(lang, `डाउनलोड गर्नुहोस्: ${doc.name}`, `Download: ${doc.name}`)}
                      </Btn>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, marginTop: 8 }}>
                    {tr(lang, "कम्प्युटर अपरेटरले कागजात अपलोड गर्दैछ। कृपया केही समयपछि पुनः जाँच गर्नुहोस्।", "Documents are being uploaded. Please check back later.")}
                  </div>
                )
              })()}
            </div>
          )}
          {app.status === ST.APPROVED && role === ROLES.ADMIN && (
            <div style={{ gridColumn: "1/-1", background: app.finalDocsSent ? C.greenBg : C.amberBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: app.finalDocsSent ? C.green : C.amber, fontFamily: font.body, marginBottom: 4 }}>
                {(() => {
                  const docCount = (app.finalDocuments || []).length
                  if (app.finalDocsSent) return tr(lang, "अन्तिम कागजात पठाइयो", "Final Documents Sent")
                  if (docCount > 0) return tr(lang, "कागजात अपलोड भयो — नागरिकलाई पठाउनुहोस्", "Document Uploaded — Send to Citizen")
                  return tr(lang, "अन्तिम कागजातहरू अपलोड गर्नुहोस्", "Upload Final Documents")
                })()}
              </div>
              <div style={{ fontSize: 12, color: C.textSec, fontFamily: font.body }}>
                {lang === LANG.NP ? `${app.approvalDate} मा ${app.approvedBy} द्वारा स्वीकृत` : `Approved on ${app.approvalDate} by ${app.approvedBy}`}
              </div>
              {(() => {
                const docs = app.finalDocuments || (app.finalDocumentUrl ? [{ url: app.finalDocumentUrl, name: app.finalDocumentName || "document" }] : [])
                return docs.length > 0 && (
                  <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                    {docs.map((doc, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 12, color: C.green, fontFamily: font.body }}>{doc.name}</span>
                        <Btn small variant="success" onClick={() => {
                          const a = document.createElement("a")
                          a.href = doc.url; a.download = doc.name || "document"
                          document.body.appendChild(a); a.click(); document.body.removeChild(a)
                        }}>
                          {tr(lang, "डाउनलोड", "Download")}
                        </Btn>
                      </div>
                    ))}
                  </div>
                )
              })()}
              {!app.finalDocsSent && (
                <>
                  <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
                    <input type="file" multiple id="finalDocUpload" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      style={{ display: "none" }} disabled={uploading}
                      onChange={(e) => {
                        const files = Array.from(e.target.files || [])
                        if (!files.length) return
                        setUploading(true); let idx = 0
                        const next = () => {
                          if (idx >= files.length) { setUploading(false); return }
                          const file = files[idx++]
                          const reader = new FileReader()
                          reader.onload = () => { handleFinalUpload(reader.result, file.name).then(next) }
                          reader.readAsDataURL(file)
                        }
                        next()
                        e.target.value = ""
                      }} />
                    <Btn small variant="primary" disabled={uploading}
                      onClick={() => document.getElementById("finalDocUpload")?.click()}>
                      {uploading ? tr(lang, "अपलोड हुँदै...", "Uploading...") : tr(lang, "फाइलहरू छान्नुहोस्", "Choose Files")}
                    </Btn>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <Btn variant="success" disabled={(app.finalDocuments || []).length === 0}
                      onClick={() => { onAction("admin_send_docs", {}) }}>
                      {tr(lang, "नागरिकलाई पठाउनुहोस् →", "Send to Citizen →")}
                    </Btn>
                  </div>
                </>
              )}
            </div>
          )}
          {app.status === ST.APPROVED && role === ROLES.OFFICER && (
            <div style={{ gridColumn: "1/-1", background: C.greenBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.green, fontFamily: font.body, marginBottom: 4 }}>
                {app.finalDocsSent
                  ? tr(lang, " स्वीकृत — कागजात अपलोड भयो", " Approved — Document Uploaded")
                  : tr(lang, " स्वीकृत — अन्तिम कागजातहरू", " Approved — Final Documents")}
              </div>
              <div style={{ fontSize: 12, color: C.green, fontFamily: font.body }}>
                {lang === LANG.NP ? `${app.approvalDate} मा ${app.approvedBy} द्वारा स्वीकृत` : `Approved on ${app.approvalDate} by ${app.approvedBy}`}
              </div>
              {(() => {
                const docs = app.finalDocuments || (app.finalDocumentUrl ? [{ url: app.finalDocumentUrl, name: app.finalDocumentName || "document" }] : [])
                return docs.length > 0 ? (
                  <div style={{ marginTop: 8, fontSize: 12, color: C.textSec, fontFamily: font.body }}>
                    {docs.map(d => d.name).join(", ")}
                  </div>
                ) : (
                  <div style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, marginTop: 8 }}>
                    {tr(lang, "कागजात अपलोड भइरहेको छ।", "Documents are being uploaded.")}
                  </div>
                )
              })()}
            </div>
          )}
        </div>
      )}

      {activeTab === "documents" && (
        <div>
          <div style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, `${(editMode ? editForm.docs : app.docs).length} कागजात अपलोड गरिएको`, `${(editMode ? editForm.docs : app.docs).length} document(s) uploaded`)}
          </div>
          {(editMode ? editForm.docs : app.docs).map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 12px", background: C.bg, borderRadius: 6, marginBottom: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {d.url && (d.url.startsWith("data:image") || d.url.startsWith("http")) ? (
                  <img src={d.url} alt="doc" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4, border: `1px solid ${C.border}` }} />
                ) : (
                  <span style={{ fontSize: 18, fontWeight: 700, color: C.textMut }}>[DOC]</span>
                )}
                <div>
                  <div style={{ fontFamily: font.body, fontSize: 13, fontWeight: 600, color: C.textPri }}>{d.name}</div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: C.textMut }}>{d.size}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <Btn small variant="ghost"
                  onClick={() => {
                    if (d.url) {
                      const win = window.open();
                      if (d.url.startsWith("data:")) {
                        win.document.write(`<iframe src="${d.url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                      } else {
                        win.location.href = d.url;
                      }
                    } else {
                      alert(tr(lang, `प्रिभ्यू उपलब्ध छैन: ${d.name}`, `Preview not available for: ${d.name}`));
                    }
                  }}>
                  {tr(lang, "प्रिभ्यू", "Preview")}
                </Btn>
                {(citizenCanEdit || adminCanEdit) && editMode && (
                  <Btn small variant="danger" onClick={() => setEditForm(p => ({ ...p, docs: p.docs.filter((_, idx) => idx !== i) }))}>
                    {tr(lang, "हटाउनुहोस्", "Remove")}
                  </Btn>
                )}
              </div>
            </div>
          ))}
          {(citizenCanEdit || adminCanEdit) && editMode && (
            <label style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", border: `2px dashed ${C.border}`, borderRadius: 8, cursor: "pointer", background: C.surface }}>
              <input type="file" style={{ display: "none" }} accept="image/*,.pdf" multiple onChange={(e) => {
                const files = Array.from(e.target.files || []); if (!files.length) return;
                const newDocs = files.map(f => ({ name: f.name, size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`, url: URL.createObjectURL(f), file: f }));
                setEditForm(p => ({ ...p, docs: [...(p.docs || []), ...newDocs] }));
                e.target.value = "";
              }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: C.navyMid }}>{tr(lang, "+ कागजात थप्नुहोस्", "+ Add Documents")}</span>
            </label>
          )}
        </div>
      )}

      {activeTab === "timeline" && <Timeline events={app.timeline} lang={lang} />}

      {activeTab === "remarks" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {app.remarks.length === 0 && <div style={{ fontSize: 13, color: C.textMut, fontFamily: font.body }}>{tr(lang, "अहिलेसम्म कुनै कैफियत छैन।", "No remarks yet.")}</div>}
          {app.remarks.map((r, i) => (
            <div key={i} style={{ background: C.bg, borderRadius: 6, padding: "10px 12px",
              borderLeft: `3px solid ${C.navyMid}` }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.navyMid, fontFamily: font.body, marginBottom: 4, textTransform: "uppercase" }}>{r.by}</div>
              <div style={{ fontSize: 13, color: C.textPri, fontFamily: font.body }}>{r.text}</div>
            </div>
          ))}
        </div>
      )}

      {/* ACTION PANELS */}
      {!editMode && role === ROLES.ADMIN && app.status === ST.SUBMITTED && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, "एडमिन कार्य — कागजात पूरा भए/नभएको जाँच", "Admin Action — Document Completeness Check")}
          </div>
          <Textarea label={tr(lang, "एडमिन टिपन्नी", "Admin Notes (Karyalaya Sahayak Tipanni)")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "कागजात जाँच सम्बन्धी टिपन्नी लेख्नुहोस्...", "Enter notes about document verification...")} />
          <div style={{ margin: "12px 0", padding: "12px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, marginBottom: 8 }}>
              {tr(lang, "पठाउने विभागहरू चयन गर्नुहोस्:", "Forward to Departments:")}
            </div>
            {DEPARTMENTS.map(d => {
              const deptState = forwardDepartments[d.id]
              return (
                <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                  padding: "6px 10px", borderRadius: 6,
                  background: deptState ? C.greenBg : "transparent",
                  border: `1px solid ${deptState ? C.green : "transparent"}` }}>
                  <input type="checkbox" checked={!!deptState} onChange={() =>
                    setForwardDepartments(prev => ({ ...prev, [d.id]: !prev[d.id] }))
                  } style={{ accentColor: C.green }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{lang === LANG.NP ? d.labelNP : d.labelEN}</span>
                </label>
              )
            })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <Btn variant="success" onClick={() => {
              if (!officerRemark.trim()) { alert(tr(lang, "अगाडि बढ्नुअघि एडमिन टिपन्नी लेख्नुहोस्।", "Please add admin notes before proceeding.")); return }
              const selected = Object.entries(forwardDepartments).filter(([,v]) => v).map(([k]) => k)
              if (!selected.length) { alert(tr(lang, "कृपया कम्तीमा एउटा विभाग चयन गर्नुहोस्।", "Please select at least one department.")); return }
              onAction("admin_register_forward", { notes: officerRemark, departments: selected })
            }}>
              {tr(lang, " कागजात पूरा — दर्ता गरी विभागमा पठाउनुहोस् →", " Register & Forward to Dept →")}
            </Btn>
            <Btn variant="danger" onClick={() => { if (!officerRemark.trim()) { alert(tr(lang, "कुन कागजात हराएको हो लेख्नुहोस्।", "Please specify missing documents.")); return; } onAction("admin_incomplete", { notes: officerRemark }) }}>
              {tr(lang, "अधूरो चिन्ह लगाउनुहोस्", "Mark Incomplete (Adhuro)")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.ADMIN && app.status === ST.REGISTERED && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, "विभागहरूमा पठाउनुहोस्", "Forward to Departments (Ruju ko lagi Pathau)")}
          </div>
          <p style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, margin: "0 0 12px" }}>
            {tr(lang, "दरखास्त दर्ता भइसकेको छ। एक वा धेरै विभागहरू चयन गर्नुहोस्:", "Application is registered. Select one or more departments to forward to:")}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
            {DEPARTMENTS.map(d => {
              const deptState = forwardDepartments[d.id]
              return (
                <label key={d.id} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                  padding: "8px 12px", borderRadius: 6,
                  background: deptState ? C.greenBg : C.bg,
                  border: `1px solid ${deptState ? C.green : C.border}` }}>
                  <input type="checkbox" checked={!!deptState} onChange={() =>
                    setForwardDepartments(prev => ({ ...prev, [d.id]: !prev[d.id] }))
                  } style={{ accentColor: C.green }} />
                  <span style={{ fontSize: 16 }}>{d.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{lang === LANG.NP ? d.labelNP : d.labelEN}</span>
                </label>
              )
            })}
          </div>
          <Btn onClick={() => {
            const selected = Object.entries(forwardDepartments).filter(([,v]) => v).map(([k]) => k)
            if (!selected.length) { alert(tr(lang, "कृपया कम्तीमा एउटा विभाग छान्नुहोस्।", "Please select at least one department.")); return }
            onAction("admin_forward", { departments: selected })
          }}>{tr(lang, "चयन गरिएका विभागहरूमा पठाउनुहोस् →", "Forward to Selected Departments →")}</Btn>
        </div>
      )}

      {!editMode && role === ROLES.ADMIN && app.status === ST.REJECTED && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.red, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, " अस्वीकृत — नागरिकलाई सुधारका लागि फर्काउनुहोस्", " Rejected — Return to Citizen for Correction")}
          </div>
          <p style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, margin: "0 0 12px" }}>
            {tr(lang, "यो दरखास्त अस्वीकृत भइसकेको छ। नागरिकलाई सुधार गरी पुनः पेश गर्न अनुमति दिन सक्नुहुन्छ।", "This application has been rejected. You can return it to the citizen for correction and resubmission.")}
          </p>
          <Textarea label={tr(lang, "नागरिकलाई टिपन्नी", "Notes for Citizen")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "के सुधार गर्नुपर्छ लेख्नुहोस्...", "Specify what needs to be corrected...")} />
          <div style={{ marginTop: 12 }}>
            <Btn variant="danger" onClick={() => { if (!officerRemark.trim()) { alert(tr(lang, "कृपया सुधार टिपन्नी लेख्नुहोस्।", "Please specify correction notes.")); return; } onAction("admin_return_rejected", { notes: officerRemark }) }}>
              {tr(lang, "नागरिकलाई सुधारका लागि फर्काउनुहोस् →", "Return to Citizen for Correction →")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.ADMIN && app.status === ST.RETURNED_FROM_OFFICER && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, " अधिकृतबाट फर्काइएको — त्रुटि भेटियो", " Returned from Officer — Error Found")}
          </div>
          <p style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, margin: "0 0 12px" }}>
            {tr(lang, "अधिकृतले त्रुटि/कमजोरी भेटेको छ। नागरिकलाई सुधारका लागि पठाउनुहोस्।", "Officer found an error/mistake. Forward to Citizen for correction.")}
          </p>
          {app.remarks.length > 0 && (
            <div style={{ marginBottom: 12, background: C.amberBg, borderRadius: 6, padding: "10px 12px" }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 4, textTransform: "uppercase" }}>
                {tr(lang, "अधिकृतको टिप्पणी", "Officer's Remark")}
              </div>
              {app.remarks.slice(-1).map((r, i) => (
                <div key={i} style={{ fontSize: 12, color: C.textPri, fontFamily: font.body }}>
                  <span style={{ fontWeight: 600 }}>{r.by}:</span> {r.text}
                </div>
              ))}
            </div>
          )}
          <Textarea label={tr(lang, "नागरिकलाई पठाउने टिपन्नी", "Notes for Citizen")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "के सुधार गर्नुपर्छ लेख्नुहोस्...", "Specify what needs to be corrected...")} />
          <div style={{ marginTop: 12 }}>
            <Btn variant="danger" onClick={() => { if (!officerRemark.trim()) { alert(tr(lang, "कृपया सुधार टिपन्नी लेख्नुहोस्।", "Please specify correction notes.")); return; } onAction("admin_return_citizen", { notes: officerRemark }) }}>
              {tr(lang, "नागरिकलाई फर्काउनुहोस् →", "Return to Citizen →")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.ADMIN && app.status === ST.RETURNED_FROM_ADMIN && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, " हेड अधिकृतबाट फर्काइएको — त्रुटि भेटियो", " Returned from Head Officer — Error Found")}
          </div>
          <p style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, margin: "0 0 12px" }}>
            {tr(lang, "हेड अधिकृतले त्रुटि भेटेको छ। नागरिकलाई सुधारका लागि पठाउनुहोस्।", "Head Officer found an error. Forward to Citizen for correction.")}
          </p>
          <Textarea label={tr(lang, "नागरिकलाई पठाउने टिपन्नी", "Notes for Citizen")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "के सुधार गर्नुपर्छ लेख्नुहोस्...", "Specify what needs to be corrected...")} />
          <div style={{ marginTop: 12 }}>
            <Btn variant="danger" onClick={() => { if (!officerRemark.trim()) { alert(tr(lang, "कृपया सुधार टिपन्नी लेख्नुहोस्।", "Please specify correction notes.")); return; } onAction("admin_return_citizen", { notes: officerRemark }) }}>
              {tr(lang, "नागरिकलाई फर्काउनुहोस् →", "Return to Citizen →")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.OFFICER && (app.status === ST.FORWARDED_O || app.status === ST.UNDER_REVIEW) && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, "अधिकृत समीक्षा — रुजू / फर्छ्यौट", "Officer Review — Ruju / Pharchhyaut")}
            {(app.assignedDepartments || (app.assignedDepartment ? [app.assignedDepartment] : [])).length > 0 && <span style={{ color: C.gold, marginLeft: 8 }}>({(app.assignedDepartments || [app.assignedDepartment]).map(d => trDept(d, lang)).join(", ")})</span>}
          </div>
          <Textarea label={tr(lang, "टिपन्नी", "Tipanni (Official Remarks in Nepali/English)")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "आफ्नो आधिकारिक टिप्पणी यहाँ लेख्नुहोस्...", "Add your official review remarks here...")} rows={3} />
          <Select lang={lang} label={tr(lang, "रुजू नतिजा", "Ruju Outcome")} value={officerOutcome} onChange={setOfficerOutcome}
            options={[
              { value: "forward", label: tr(lang, "रुजू सम्पन्न — प्रमुखकहाँ पठाउनुहोस्", "Ruju Complete — Forward to Head Officer") },
              { value: "return_admin", label: tr(lang, "त्रुटि भेटियो — एडमिनमा फर्काउनुहोस्", "Error Found — Return to Admin") },
            ]} />
          <div style={{ marginTop: 12 }}>
            <Btn onClick={() => { if (!officerRemark.trim() || !officerOutcome) { alert(tr(lang, "कृपया टिप्पणी लेखी नतिजा छान्नुहोस्।", "Please add remarks and select an outcome.")); return; } onAction("officer_action", { remark: officerRemark, outcome: officerOutcome }) }}>
              {tr(lang, "रुजू निर्णय पेश गर्नुहोस्", "Submit Ruju Decision")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.OFFICER && app.status === ST.RETURNED_FROM_HEAD && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, " हेड अधिकृतबाट फर्काइएको — त्रुटि भेटियो", " Returned from Head Officer — Error Found")}
          </div>
          <p style={{ fontSize: 12, color: C.textSec, fontFamily: font.body, margin: "0 0 12px" }}>
            {tr(lang, "हेड अधिकृतले त्रुटि/कमजोरी भेटेको छ। एडमिनमा पठाउनुहोस् जसले नागरिकलाई फर्काउनेछ।", "Head Officer found an error/mistake. Return to Admin who will forward to Citizen for correction.")}
          </p>
          <Textarea label={tr(lang, "एडमिनलाई टिपन्नी", "Notes for Admin")} value={officerRemark}
            onChange={setOfficerRemark} placeholder={tr(lang, "के सुधार गर्नुपर्छ लेख्नुहोस्...", "Specify what needs to be corrected...")} />
          <div style={{ marginTop: 12 }}>
            <Btn variant="danger" onClick={() => { if (!officerRemark.trim()) { alert(tr(lang, "कृपया सुधार टिपन्नी लेख्नुहोस्।", "Please specify correction notes.")); return; } onAction("officer_return_admin", { notes: officerRemark }) }}>
              {tr(lang, "एडमिनमा फर्काउनुहोस् →", "Return to Admin →")}
            </Btn>
          </div>
        </div>
      )}

      {!editMode && role === ROLES.HEAD && app.status === ST.FORWARDED_H && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, "अन्तिम निर्णय — प्रमाणित प्रक्रिया", "Final Decision — Pramadit Prakriya")}
          </div>
          <div style={{ background: "#FEF9E7", border: `1px solid #F9E79F`, borderRadius: 6, padding: "8px 12px", marginBottom: 12, fontSize: 12, color: "#7D6608", fontFamily: font.body }}>
            {tr(lang, " ETA 2063 अनुसार अन्तिम निर्णय परिवर्तन गर्न मिल्दैन।", " Final decisions are immutable per ETA 2063 and cannot be modified after submission.")}
          </div>
          <Textarea label={tr(lang, "प्रमुख टिप्पणी / फिर्ता कारण", "Head Officer Remarks / Return Reason")} value={headReason}
            onChange={setHeadReason} placeholder={tr(lang, "अन्तिम टिप्पणी वा फिर्ता कारण लेख्नुहोस्...", "Enter final remarks or return reason...")} rows={3} />
          <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <Btn variant="success" onClick={() => { if (!headReason.trim()) { alert(tr(lang, "कृपया टिप्पणी लेख्नुहोस्।", "Please add remarks.")); return; } onAction("head_approve", { reason: headReason }) }}>
              {tr(lang, " स्वीकृत — कागजात जारी गर्नुहोस्", " Approved — Issue Document")}
            </Btn>
            <Btn variant="danger" onClick={() => { if (!headReason.trim()) { alert(tr(lang, "फिर्ता कारण अनिवार्य छ।", "Return reason is mandatory.")); return; } onAction("head_reject", { reason: headReason }) }}>
              {tr(lang, "अस्वीकृत — अन्तिम अस्वीकार", "Rejected — Final Rejection")}
            </Btn>
            <Btn variant="ghost" onClick={() => { if (!headReason.trim()) { alert(tr(lang, "फिर्ता कारण अनिवार्य छ।", "Return reason is mandatory.")); return; } onAction("head_return_officer", { reason: headReason }) }}>
              {tr(lang, "त्रुटि — अधिकृतमा फर्काउनुहोस्", "Error Found — Return to Officer")}
            </Btn>
          </div>
        </div>
      )}

      {role === ROLES.CITIZEN && (app.status === ST.RETURNED || app.status === ST.INCOMPLETE || app.status === ST.REJECTED) && (
        <div style={{ marginTop: 16, borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.amber, fontFamily: font.body, marginBottom: 10 }}>
            {tr(lang, " पुनः पेश गर्नुहोस्", " Resubmit Application")}
          </div>
          <div style={{ background: C.amberBg, borderRadius: 6, padding: "10px 12px", marginBottom: 12, fontSize: 12, color: C.amber, fontFamily: font.body }}>
            {tr(lang, "तपाईंको दरखास्तको डाटा अद्यावधिक गरी पुनः पेश गर्न सक्नुहुन्छ।", "You can update your application data and resubmit.")}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {!editMode && (
              <Btn variant="ghost" onClick={() => setEditMode(true)}>
                {tr(lang, "फारम सम्पादन गर्नुहोस्", "Edit Form")}
              </Btn>
            )}
            <Btn variant="success" onClick={() => {
              if (editMode) {
                const updatedData = {
                  firstName: editForm.firstName,
                  middleName: editForm.middleName,
                  lastName: editForm.lastName,
                  dob: editForm.dob,
                  dobAd: editForm.dobAd,
                  gender: editForm.gender,
                  citizenshipNo: editForm.citizenshipNo,
                  fatherName: editForm.fatherName,
                  motherName: editForm.motherName,
                  grandfatherName: editForm.grandfatherName,
                  subject: editForm.subject,
                  province: editProvince,
                  district: editDistrict,
                  municipality: editMunicipality,
                  officeName: editOfficeName,
                  ward: editOfficeName ? (editOfficeName.match(/Ward\s+(\d+)/i)?.[1] || "") : "",
                  docs: editForm.docs || app.docs,
                }
                onAction("citizen_resubmit", { updatedData })
              } else {
                onAction("citizen_resubmit", {})
              }
              setEditMode(false)
            }}>
              {tr(lang, " सुधार गरी पुनः पेश गर्नुहोस्", " Resubmit Application After Correction")}
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  )
}

/* ─── LOGIN SCREEN ───────────────────────────────────────────────── */
const LoginScreen = ({ onLogin, lang, setLang }) => {
  const [selectedRole, setSelectedRole] = useState("citizen")
  const [cred, setCred] = useState("")
  const [pass, setPass] = useState("")
  const [error, setError] = useState("")
  const [loginProvince, setLoginProvince] = useState("")
  const [loginDistrict, setLoginDistrict] = useState("")
  const [loginMunicipality, setLoginMunicipality] = useState("")
  const [loginOfficeName, setLoginOfficeName] = useState("")
  const [loginDepartment, setLoginDepartment] = useState("")

  const officerDeptMap = {
    "finance": { user: USERS.officer_finance,
      hint: tr(lang, "ID: O001 · पासवर्ड: Pass@1234", "ID: O001 · Pass: Pass@1234") },
    "co-operative": { user: USERS.officer_coop,
      hint: tr(lang, "ID: O002 · पासवर्ड: Pass@1234", "ID: O002 · Pass: Pass@1234") },
    "education": { user: USERS.officer_edu,
      hint: tr(lang, "ID: O003 · पासवर्ड: Pass@1234", "ID: O003 · Pass: Pass@1234") },
  }

  const roleConfig = {
    citizen: { label: tr(lang, "नागरिक", "Citizen"), icon: "", user: USERS.citizen,
      hint: tr(lang, "मोबाइल: 9841234567 · OTP: 1234", "Mobile: 9841234567 · OTP: 1234") },
    admin:   { label: tr(lang, "कम्प्युटर अपरेटर", "Computer Operator"), icon: "", user: USERS.admin,
      hint: tr(lang, "वडा: A001/Pass@1234 | मुख्य कार्यालय: A003/Pass@1234", "Ward: A001/Pass@1234 | Main Office: A003/Pass@1234") },
    officer: { label: tr(lang, "अधिकृत", "Officer"), icon: "", user: USERS.officer_finance,
      hint: tr(lang, "पहिले विभाग छान्नुहोस्", "Select department first") },
    head:    { label: tr(lang, "प्रमुख अधिकृत", "Head Officer"), icon: "", user: USERS.head,
      hint: tr(lang, "वडा: H001/Pass@1234 | मुख्य कार्यालय: H002/Pass@1234", "Ward: H001/Pass@1234 | Main Office: H002/Pass@1234") },
    sysadmin:{ label: tr(lang, "प्रणाली प्रशासक", "System Admin"), icon: "", user: USERS.sysadmin,
      hint: tr(lang, "ID: SA01 · पासवर्ड: SysAdmin@2082", "ID: SA01 · Pass: SysAdmin@2082") },
  }

  const isOfficer = selectedRole === "officer"
  const selectedDeptInfo = isOfficer ? officerDeptMap[loginDepartment] : null

  const provinces = Object.keys(NEPAL_GEO)
  const districts = loginProvince ? Object.keys(NEPAL_GEO[loginProvince] || {}) : []
  const municipalities = loginDistrict ? Object.keys(NEPAL_GEO[loginProvince]?.[loginDistrict] || {}) : []

  const officeNameOptions = useMemo(() => {
    if (!loginProvince || !loginDistrict || !loginMunicipality) return []
    const muniData = NEPAL_GEO[loginProvince]?.[loginDistrict]?.[loginMunicipality]
    if (!muniData) return []
    const wardCount = muniData.wards || 35
    const muniType = muniData.type || ""
    const opts = []
    const mainLabel = lang === LANG.NP
      ? `${muniNP(loginMunicipality) || loginMunicipality} ${TYPE_NP[muniType] || muniType}`
      : `${loginMunicipality} ${muniType}`
    opts.push({ value: `${loginMunicipality} ${muniType}`, label: mainLabel })
    for (let i = 1; i <= wardCount; i++) {
      const wardLabel = lang === LANG.NP
        ? `${muniNP(loginMunicipality) || loginMunicipality} ${TYPE_NP[muniType] || muniType}, वडा ${i}`
        : `${loginMunicipality} ${muniType} Ward ${i}`
      opts.push({ value: `${loginMunicipality} ${muniType} Ward ${i}`, label: wardLabel })
    }
    return opts
  }, [loginProvince, loginDistrict, loginMunicipality, lang])

const handleLogin = () => {
    setError("")
    if (!cred.trim() || !pass.trim()) { setError(tr(lang, "कृपया प्रमाणपत्र लेख्नुहोस्।", "Please enter credentials.")); return }
    if (isOfficer && !loginDepartment) { setError(tr(lang, "कृपया विभाग छान्नुहोस्।", "Please select a department.")); return }
    if (isStaff && (!loginProvince || !loginDistrict || !loginMunicipality || !loginOfficeName)) {
      setError(tr(lang, "कृपया लगइन गर्नुअघि आफ्नो कार्यालय स्थान (प्रदेश, जिल्ला, न.पा./गा.पा., र कार्यालयको नाम) छान्नुहोस्।", "Please select your complete office location (Province, District, Municipality, and Office Name) before logging in.")); return
    }
    const department = isOfficer ? loginDepartment : (roleConfig[selectedRole]?.user?.department || "")
    const ward = loginOfficeName ? (loginOfficeName.match(/Ward\s+(\d+)/i)?.[1] || "") : ""
    const locationData = selectedRole === "citizen" ? {} : { loginProvince, loginDistrict, loginMunicipality, loginOfficeName, ward, loginDepartment: department }
    Promise.resolve(onLogin({ role: selectedRole, cred, pass, ...locationData }))
      .catch((e) => setError(e?.message || "Login failed"))
  }

  const handleProvinceChange = (val) => {
    setLoginProvince(val); setLoginDistrict(""); setLoginMunicipality(""); setLoginOfficeName("")
  }
  const handleDistrictChange = (val) => {
    setLoginDistrict(val); setLoginMunicipality(""); setLoginOfficeName("")
  }
  const handleMunicipalityChange = (val) => {
    setLoginMunicipality(val); setLoginOfficeName("")
  }

  const isStaff = (selectedRole !== "citizen" && selectedRole !== "sysadmin") || isOfficer

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navyLt} 60%, #3A6EA5 100%)`,
      display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: font.body }}>
      <div style={{ width: 460, maxWidth: "100%" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 24, marginBottom: 8, fontWeight: 700, color: C.gold }}>NEPAL</div>
          <div style={{ color: C.gold, fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", marginBottom: 6 }}>
            {tr(lang, "नेपाल सरकार · सञ्चार तथा सूचना प्रविधि मन्त्रालय", "Government of Nepal · Ministry of Communication & IT")}
          </div>
          <h1 style={{ color: "#fff", fontSize: 26, fontWeight: 700, margin: "0 0 4px", fontFamily: font.display, letterSpacing: -0.5 }}>
            Auralith Bit Nexus
          </h1>
          <div style={{ color: "rgba(255,255,255,.65)", fontSize: 12 }}>
            {tr(lang, "कागजरहित सरकारी कार्यप्रवाह तथा दरखास्त अनुगमन प्रणाली", "Universal Paperless Government Workflow & Application Tracking")}
          </div>
          <div style={{ color: "rgba(255,255,255,.45)", fontSize: 11, marginTop: 4 }}>
            {tr(lang, "ABN-SRS-2081-001 · डिजिटल नेपाल फ्रेमवर्क २०७६", "ABN-SRS-2081-001 · Digital Nepal Framework 2076")}
          </div>
        </div>

        {/* Login Card */}
        <div style={{ background: C.surface, borderRadius: 12, padding: "1.75rem",
          boxShadow: "0 24px 60px rgba(0,0,0,.35)" }}>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
            <button onClick={() => setLang(lang === LANG.NP ? LANG.EN : LANG.NP)}
              style={{ background: C.bg, border: `1px solid ${C.border}`, color: C.textSec,
                borderRadius: 999, padding: "5px 10px", fontSize: 11, cursor: "pointer", fontFamily: font.body, fontWeight: 700 }}>
              {lang === LANG.NP ? "EN" : "ने"}
            </button>
          </div>
          {/* Role selector */}
          <div style={{ fontSize: 12, fontWeight: 700, color: C.textSec, marginBottom: 10, textTransform: "uppercase", letterSpacing: .5 }}>
            {tr(lang, "भूमिका छान्नुहोस्", "Select Role")}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
            {Object.entries(roleConfig).map(([key, rc]) => (
              <button key={key} onClick={() => { setSelectedRole(key); setCred(""); setPass(""); setError(""); setLoginDepartment(key === "officer" ? loginDepartment : "") }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 12px",
                  borderRadius: 7, border: selectedRole === key ? `2px solid ${C.navyMid}` : `1px solid ${C.border}`,
                  background: selectedRole === key ? C.blueBg : C.bg,
                  cursor: "pointer", transition: "all .15s", gridColumn: key === "sysadmin" ? "1/-1" : "auto" }}>
                <span style={{ fontSize: 16 }}>{rc.icon}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: selectedRole === key ? C.navyMid : C.textSec }}>
                  {rc.label}
                </span>
              </button>
            ))}
          </div>

          {/* Demo hint */}
          <div style={{ background: C.amberBg, borderRadius: 6, padding: "8px 12px", marginBottom: 16,
            fontSize: 11, color: C.amber, fontFamily: font.mono }}>
            {tr(lang, "डेमो प्रमाणपत्र: ", "Demo credentials: ")}{isOfficer ? (selectedDeptInfo?.hint || roleConfig.officer.hint) : roleConfig[selectedRole].hint}
          </div>

          {/* Form */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleLogin() } }}>
            {isStaff && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.textSec, textTransform: "uppercase", letterSpacing: .5 }}>
                  {tr(lang, "कार्यालय स्थान छान्नुहोस्", "Select Office Location")}
                </div>
                <Select lang={lang} label={tr(lang, "प्रदेश", "Province")} value={loginProvince} onChange={handleProvinceChange}
                  options={provinces.map(p => ({ value: p, label: lang === LANG.NP ? (PROV_NP[p] || p) : p }))} required />
                <Select lang={lang} label={tr(lang, "जिल्ला", "District")} value={loginDistrict} onChange={handleDistrictChange}
                  options={districts.map(d => ({ value: d, label: lang === LANG.NP ? (DIST_NP[d] || d) : d }))} required />
                <Select lang={lang} label={tr(lang, "न.पा./गा.पा.", "Municipality / Rural Municipality")} value={loginMunicipality} onChange={handleMunicipalityChange}
                  options={municipalities.map(m => { const md = NEPAL_GEO[loginProvince]?.[loginDistrict]?.[m]; return { value: m, label: geoLabel(m, md?.type || "", lang) } })} required />
                <Select lang={lang} label={tr(lang, "कार्यालयको नाम", "Office Name")} value={loginOfficeName} onChange={setLoginOfficeName}
                  options={officeNameOptions.length ? officeNameOptions : [{ value: "", label: tr(lang, "— पहिले न.पा./गा.पा. छान्नुहोस् —", "— Select Municipality First —") }]} required />
              </div>
            )}
            {isOfficer && (
              <Select lang={lang} label={tr(lang, "विभाग छान्नुहोस्", "Select Department")} value={loginDepartment}
                onChange={(v) => { setLoginDepartment(v); setCred(""); setPass(""); setError("") }}
                options={DEPARTMENTS.map(d => ({ value: d.id, label: `${d.icon} ${lang === LANG.NP ? d.labelNP : d.labelEN}` }))} required />
            )}
            <Input label={selectedRole === "citizen" ? tr(lang, "मोबाइल नम्बर", "Mobile Number") : tr(lang, "कर्मचारी आईडी", "Employee ID")}
              value={cred} onChange={setCred}
              placeholder={selectedRole === "citizen" ? "98XXXXXXXX" : "A001"} />
            <Input label={selectedRole === "citizen" ? tr(lang, "OTP कोड", "OTP Code") : tr(lang, "पासवर्ड", "Password")}
              value={pass} onChange={setPass}
              type={selectedRole === "citizen" ? "text" : "password"}
              placeholder={selectedRole === "citizen" ? tr(lang, "OTP लेख्नुहोस्", "Enter OTP") : "••••••••"} />
            {error && <div style={{ fontSize: 12, color: C.crimson }}>{error}</div>}
            <Btn onClick={handleLogin} style={{ width: "100%", marginTop: 4, justifyContent: "center" }}>
              {selectedRole === "citizen"
                ? tr(lang, "नागरिक पोर्टल लगइन →", "Login to Citizen Portal →")
                : tr(lang, "कर्मचारी प्यानल लगइन →", "Login to Staff Panel →")}
            </Btn>
          </div>

          <div style={{ textAlign: "center", fontSize: 11, color: C.textMut, marginTop: 14 }}>
            {tr(lang, "नेपाल PKI द्वारा सुरक्षित · ETA 2063 अनुरूप · डेटा GIDC, सिंहदरबारमा", "Secured by Nepal PKI · ETA 2063 Compliant · Data hosted at GIDC, Singha Durbar")}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── TOPBAR ─────────────────────────────────────────────────────── */
const Topbar = ({ user, onLogout, title, lang, setLang, onOpenSettings, notifications = [], onClearNotif, onSelectApp }) => {
  const [notifOpen, setNotifOpen] = useState(false)
  const unread = notifications.filter(n => !n.read).length
  return (
  <div style={{ background: C.navyMid, padding: "0 24px", height: 64,
    display: "flex", alignItems: "center", justifyContent: "space-between",
    boxShadow: "0 2px 8px rgba(0,0,0,.2)", position: "sticky", top: 0, zIndex: 50 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ fontSize: 14, fontWeight: 700, color: C.gold }}>NP</span>
      <div>
        <div style={{ color: C.gold, fontSize: 10, fontWeight: 700, letterSpacing: 1.5, fontFamily: font.body }}>AURALITH BIT NEXUS</div>
        <div style={{ color: "rgba(255,255,255,.7)", fontSize: 11, fontFamily: font.body }}>{title}</div>
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <button onClick={() => setLang(lang === LANG.NP ? LANG.EN : LANG.NP)}
        style={{ background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.3)",
          color: "#fff", borderRadius: 999, padding: "5px 10px", fontSize: 11, cursor: "pointer", fontFamily: font.body, fontWeight: 700 }}>
        {lang === LANG.NP ? "EN" : "ने"}
      </button>
      {/* Bell Icon */}
      <div style={{ position: "relative" }}>
        <button onClick={() => setNotifOpen(o => !o)}
          style={{ background: "none", border: "none", cursor: "pointer", color: "#fff", fontSize: 20, lineHeight: 1, padding: "4px 8px", position: "relative" }}>
          🔔
          {unread > 0 && (
            <span style={{ position: "absolute", top: 0, right: 0, background: C.crimson, color: "#fff",
              fontSize: 9, fontWeight: 700, borderRadius: "50%", width: 16, height: 16,
              display: "flex", alignItems: "center", justifyContent: "center" }}>
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
        {notifOpen && (
          <div style={{ position: "absolute", right: 0, top: "100%", marginTop: 8, width: 340,
            background: "#fff", borderRadius: 8, boxShadow: "0 8px 32px rgba(0,0,0,.2)", zIndex: 200,
            maxHeight: 360, overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 14px", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: C.textPri }}>
                {tr(lang, "सूचनाहरू", "Notifications")}
              </span>
              {notifications.length > 0 && (
                <button onClick={() => { onClearNotif && onClearNotif(); setNotifOpen(false) }}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: C.navyMid, fontWeight: 600, fontFamily: font.body }}>
                  {tr(lang, "सबै हटाउनुहोस्", "Clear All")}
                </button>
              )}
            </div>
            {notifications.length === 0 && (
              <div style={{ padding: "24px 14px", textAlign: "center", fontSize: 12, color: C.textMut }}>
                {tr(lang, "कुनै सूचना छैन", "No notifications")}
              </div>
            )}
            {notifications.map(n => (
              <div key={n.id} onClick={() => { if (onSelectApp && n.appId) onSelectApp({ id: n.appId }); setNotifOpen(false) }}
                style={{ padding: "10px 14px", borderBottom: `1px solid ${C.border}`, cursor: "pointer",
                  background: n.read ? "#fff" : C.blueBg, transition: "background .15s" }}
                onMouseEnter={e => e.currentTarget.style.background = C.bg}
                onMouseLeave={e => e.currentTarget.style.background = n.read ? "#fff" : C.blueBg}>
                <div style={{ fontSize: 12, color: C.textPri, fontFamily: font.body, marginBottom: 2 }}>{n.message}</div>
                <div style={{ fontSize: 10, color: C.textMut }}>{n.time}</div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={{ textAlign: "right", lineHeight: 1.2 }}>
        <div style={{ color: "#fff", fontSize: 12, fontWeight: 600, fontFamily: font.body }}>{user.id}</div>
        <div style={{ color: "rgba(255,255,255,.6)", fontSize: 10, fontFamily: font.body, display: "flex", alignItems: "center", gap: 6 }}>
          {user.designation || (lang === LANG.NP ? trRole(user.role, lang) : user.role.toUpperCase())}
          {user.pisSyncedAt && (
            <span style={{ background: "#065F46", color: "#A7F3D0", fontSize: 8, fontWeight: 700, padding: "1px 6px", borderRadius: 8, letterSpacing: 0.5 }}>
              PIS
            </span>
          )}
        </div>
            {user.department && (
              <div style={{ color: C.gold, fontSize: 9, fontFamily: font.body, fontWeight: 600, marginTop: 1 }}>
                {trDept(user.department, lang)} {tr(lang, "विभाग", "Dept.")}
              </div>
            )}
            {user.province && (
          <div style={{ color: "rgba(255,255,255,.45)", fontSize: 9, fontFamily: font.body, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {lang === LANG.NP ? (PROV_NP[user.province] || user.province) : user.province} · {lang === LANG.NP ? (DIST_NP[user.district] || user.district) : user.district} · {lang === LANG.NP ? (muniNP(user.municipality) || user.municipality) : user.municipality} · {tr(lang, "वडा", "Ward")}-{user.ward}
          </div>
        )}
      </div>
      <button onClick={onOpenSettings} style={{ background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.3)",
        color: "#fff", borderRadius: 6, padding: "5px 10px", fontSize: 14, cursor: "pointer", fontFamily: font.body, flexShrink: 0, lineHeight: 1 }}
        title="Settings">Settings</button>
      <button onClick={onLogout} style={{ background: "rgba(255,255,255,.15)", border: "1px solid rgba(255,255,255,.3)",
        color: "#fff", borderRadius: 6, padding: "5px 12px", fontSize: 11, cursor: "pointer", fontFamily: font.body, flexShrink: 0 }}>
        {tr(lang, "लगआउट", "Logout")}
      </button>
    </div>
  </div>
)}

/* ─── STAT CARD ──────────────────────────────────────────────────── */
const StatCard = ({ label, value, color = C.navyMid, sublabel }) => (
  <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 16px",
    borderTop: `3px solid ${color}` }}>
    <div style={{ fontSize: 24, fontWeight: 700, color, fontFamily: font.body }}>{value}</div>
    <div style={{ fontSize: 12, color: C.textPri, fontFamily: font.body, fontWeight: 600, marginTop: 2 }}>{label}</div>
    {sublabel && <div style={{ fontSize: 11, color: C.textMut, fontFamily: font.body, marginTop: 1 }}>{sublabel}</div>}
  </div>
)

/* ─── SETTINGS MODAL ─────────────────────────────────────────────── */
const SettingsModal = ({ user, token, onClose, onUpdate, lang }) => {
  const [username, setUsername] = useState(user.username || "")
  const [oldPass, setOldPass] = useState("")
  const [newPass, setNewPass] = useState("")
  const [confirmPass, setConfirmPass] = useState("")
  const [msg, setMsg] = useState("")
  const [msgType, setMsgType] = useState("")

  const handleSave = async () => {
    setMsg("")
    if (newPass && !oldPass) {
      setMsg(tr(lang, "पासवर्ड परिवर्तन गर्न कृपया आफ्नो वर्तमान पासवर्ड लेख्नुहोस्।", "Please enter your current password to change it.")); setMsgType("error"); return
    }
    if (newPass && newPass !== confirmPass) {
      setMsg(tr(lang, "पासवर्ड मिलेन।", "Passwords do not match.")); setMsgType("error"); return
    }
    if (newPass && newPass.length < 6) {
      setMsg(tr(lang, "पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ।", "Password must be at least 6 characters.")); setMsgType("error"); return
    }
    try {
      await apiJson("/user/settings", { token, method: "POST", body: { username: username || null, oldPassword: oldPass || undefined, newPassword: newPass || undefined } })
      setMsg(tr(lang, "सेटिङ सफलतापूर्वक अपडेट भयो।", "Settings updated successfully.")); setMsgType("success")
      setOldPass(""); setNewPass(""); setConfirmPass("")
      onUpdate({ username })
    } catch (e) {
      setMsg(e?.message || tr(lang, "सेटिङ अपडेट गर्न असफल भयो।", "Failed to update settings.")); setMsgType("error")
    }
  }

  return (
    <Modal title={tr(lang, "सेटिङ", "Settings")} onClose={onClose} width={420}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label={tr(lang, "प्रयोगकर्ता नाम", "Username")} value={username} onChange={setUsername}
          placeholder={tr(lang, "आफ्नो प्रयोगकर्ता नाम लेख्नुहोस्", "Enter your username")} />
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.textSec, textTransform: "uppercase", letterSpacing: .5, marginBottom: 10 }}>{tr(lang, "पासवर्ड परिवर्तन", "Change Password")}</div>
          <Input label={tr(lang, "वर्तमान पासवर्ड", "Current Password")} value={oldPass} onChange={setOldPass}
            type="password" placeholder={tr(lang, "वर्तमान पासवर्ड लेख्नुहोस्", "Enter current password")} />
          <div style={{ marginTop: 12 }}>
            <Input label={tr(lang, "नयाँ पासवर्ड", "New Password")} value={newPass} onChange={setNewPass}
              type="password" placeholder={tr(lang, "नयाँ पासवर्ड लेख्नुहोस्", "Enter new password")} />
          </div>
          <div style={{ marginTop: 12 }}>
            <Input label={tr(lang, "नयाँ पासवर्ड पुष्टि गर्नुहोस्", "Confirm New Password")} value={confirmPass} onChange={setConfirmPass}
              type="password" placeholder={tr(lang, "नयाँ पासवर्ड पुष्टि गर्नुहोस्", "Confirm new password")} />
          </div>
        </div>
        {msg && (
          <div style={{ fontSize: 12, color: msgType === "success" ? C.green : C.crimson, fontWeight: 600, fontFamily: font.body }}>
            {msg}
          </div>
        )}
        <Btn onClick={handleSave} variant="primary" style={{ justifyContent: "center" }}>
          {tr(lang, "परिवर्तन सेभ गर्नुहोस्", "Save Changes")}
        </Btn>
      </div>
    </Modal>
  )
}

const Toast = ({ message, onClose }) => {
  useEffect(() => {
    const t = setTimeout(onClose, 3500)
    return () => clearTimeout(t)
  }, [onClose])
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 200,
      background: "#15803D", color: "#fff", borderRadius: 8, padding: "12px 20px",
      boxShadow: "0 8px 24px rgba(0,0,0,.2)", display: "flex", alignItems: "center", gap: 10,
      fontFamily: font.body, fontSize: 13, fontWeight: 600, maxWidth: 360 }}>
      <span style={{ fontSize: 16, fontWeight: 700 }}>OK</span>
      <span>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: 16, marginLeft: 8, opacity: .7 }}>×</button>
    </div>
  )
}

export default function AuralithBitNexus() {
  const [lang, setLang] = useState(LANG.NP)
  const [user, setUser] = useState(() => {
    try { const s = localStorage.getItem("abn_user"); return s ? JSON.parse(s) : null } catch { return null }
  })
  const [token, setToken] = useState(() => {
    return localStorage.getItem("abn_token") || ""
  })
  const [apps, setApps] = useState([])
  const [selectedApp, setSelectedApp] = useState(null)
  const [view, setView] = useState("dashboard")
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [notifications, setNotifications] = useState([])

  const handleLogin = async ({ role, cred, pass, loginProvince, loginDistrict, loginMunicipality, ward, loginDepartment }) => {
    if (["admin", "officer", "head"].includes(role)) {
      const r = await apiJson("/auth/login", { method: "POST", body: { role, cred, pass, province: loginProvince, district: loginDistrict, municipality: loginMunicipality, ward, department: loginDepartment } })
      setToken(r.token)
      setUser(r.user)
      setView("dashboard")
    } else {
      const r = await apiJson("/auth/login", { method: "POST", body: { role, cred, pass } })
      setToken(r.token)
      setUser(r.user)
      setView("dashboard")
    }
  }
  const handleLogout = () => { localStorage.removeItem("abn_token"); localStorage.removeItem("abn_user"); setUser(null); setToken(""); setApps([]); setSelectedApp(null); setView("dashboard"); setSettingsOpen(false); setToast("") }
  const handleUpdateSettings = (updates) => { setUser(prev => ({ ...prev, ...updates })) }

  useEffect(() => {
    if (token) localStorage.setItem("abn_token", token)
    else localStorage.removeItem("abn_token")
  }, [token])

  useEffect(() => {
    if (user) localStorage.setItem("abn_user", JSON.stringify(user))
    else localStorage.removeItem("abn_user")
  }, [user])

  useEffect(() => {
    if (!user || !token) return
    apiJson("/apps", { token })
      .then(setApps)
      .catch(() => setApps([]))
  }, [user, token])

  useEffect(() => {
    if (!user || !token) return
    const iv = setInterval(() => {
      apiJson("/apps", { token }).then(setApps).catch(() => {})
    }, 10000)
    return () => clearInterval(iv)
  }, [user, token])

  const handleAction = async (action, data) => {
    if (action === "upload_final") {
      try {
        const result = await apiJson(`/apps/${selectedApp.id}/upload-final`, { token, method: "POST", body: { fileData: data.fileData, fileName: data.fileName } })
        setApps(prev => prev.map(a => a.id === result.id ? result : a))
        setSelectedApp(result)
        setToast(tr(lang, "अन्तिम कागजात अपलोड भयो!", "Final document uploaded!"))
      } catch (e) {
        alert(tr(lang, "अपलोड असफल भयो: ", "Upload failed: ") + e.message)
      }
      return
    }
    if (!selectedApp || !token) return
    const remark = data?.remark || data?.notes || data?.reason || ""
    const now = new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
    const actorName = user?.name || ""
    const actorRole = user?.role || ""
    const buildLocal = (base) => {
      let app = { ...base }
      if (remark) {
        app.timeline = [...(app.timeline || []), { date: now, action: remark, actor: actorName, role: actorRole }]
        app.remarks = [...(app.remarks || []), { by: `${actorName} (${trRole(actorRole, lang)})`, text: remark }]
      }
      if (action === "admin_approve") app.status = ST.REGISTERED
      else if (action === "admin_register_forward") { app.status = ST.FORWARDED_O; app.assignedDepartments = data?.departments || []; app.assignedDepartment = app.assignedDepartments[0] || app.assignedDepartment }
      else if (action === "admin_incomplete") app.status = ST.INCOMPLETE
      else if (action === "admin_forward") { app.status = ST.FORWARDED_O; app.assignedDepartments = data?.departments || (data?.department ? [data.department] : []); app.assignedDepartment = app.assignedDepartments[0] }
      else if (action === "officer_action" && data.outcome === "forward") app.status = ST.FORWARDED_H
      else if (action === "officer_action" && data.outcome === "return_admin") app.status = ST.RETURNED_FROM_OFFICER
      else if (action === "head_approve") app.status = ST.APPROVED
      else if (action === "head_reject") app.status = ST.REJECTED
      else if (action === "head_return_officer") app.status = ST.RETURNED_FROM_HEAD
      else if (action === "admin_return_rejected") app.status = ST.RETURNED
      else if (action === "admin_return_citizen") app.status = ST.RETURNED
      else if (action === "officer_return_admin") app.status = ST.RETURNED_FROM_ADMIN
      else if (action === "admin_resubmit") { app.status = ST.FORWARDED_O; app.assignedDepartments = data?.departments || app.assignedDepartments || (app.assignedDepartment ? [app.assignedDepartment] : []); app.assignedDepartment = app.assignedDepartments?.[0] || app.assignedDepartment }
      else if (action === "citizen_resubmit") app.status = ST.SUBMITTED
      else if (action === "admin_finalize") app.finalDocsSent = true
      else if (action === "admin_send_docs") app.finalDocsSent = true
      return app
    }
    if (action !== "admin_send_docs") {
      try {
        await apiJson(`/apps/${selectedApp.id}/actions`, { token, method: "POST", body: { action, data } })
      } catch (e) {
        console.error("Action failed:", action, e.message)
        alert(tr(lang, `कार्य असफल: ${e.message}`, `Action failed: ${e.message}`))
        return
      }
    }
    const updated = buildLocal(selectedApp)
    setApps(prev => prev.map(a => a.id === updated.id ? updated : a))
    setSelectedApp(updated)
      if (action === "admin_send_docs") {
        apiJson(`/apps/${selectedApp.id}/actions`, { token, method: "POST", body: { action: "admin_finalize", data } })
          .then(result => {
            setApps(prev => prev.map(a => a.id === result.id ? result : a))
            setSelectedApp(result)
          }).catch(() => {})
        setApps(prev => prev.map(a => a.id === updated.id ? { ...a, finalDocsSent: true } : a))
        setSelectedApp({ ...updated, finalDocsSent: true })
        setToast(tr(lang, "अन्तिम कागजात नागरिकलाई पठाइयो!", "Final documents sent to citizen!"))
        addNotif(tr(lang, `अन्तिम कागजात पठाइयो — ${selectedApp.id}`, `Final documents sent — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "admin_forward") {
        const depts = data?.departments || (data?.department ? [data.department] : [])
        const deptLabels = depts.map(d => trDept(d, lang)).join(", ")
        setToast(tr(lang, `दरखास्त ${deptLabels} विभागहरूमा सफलतापूर्वक पठाइयो!`, `Application forwarded to ${deptLabels} departments successfully!`))
        setSelectedApp(null)
        addNotif(tr(lang, `दरखास्त ${deptLabels} विभागहरूमा पठाइयो — ${selectedApp.id}`, `Application forwarded to ${deptLabels} depts — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "admin_approve") {
        setToast(tr(lang, "दरखास्त दर्ता भयो!", "Application registered successfully!"))
        setSelectedApp(null)
        addNotif(tr(lang, `दरखास्त दर्ता भयो — ${selectedApp.id}`, `Application registered — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "admin_register_forward") {
        const depts = data?.departments || []
        const deptLabels = depts.map(d => trDept(d, lang)).join(", ")
        setToast(tr(lang, `दरखास्त दर्ता गरी ${deptLabels} मा पठाइयो!`, `Application registered & forwarded to ${deptLabels}!`))
        setSelectedApp(null)
        addNotif(tr(lang, `दरखास्त दर्ता गरी पठाइयो — ${selectedApp.id}`, `App registered & forwarded — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "officer_action" && data.outcome === "forward") {
        setToast(tr(lang, "रुजू सम्पन्न — प्रमुखकहाँ पठाइयो!", "Ruju complete — forwarded to Head Officer!"))
        setSelectedApp(null)
        addNotif(tr(lang, `रुजू सम्पन्न — प्रमुखकहाँ पठाइयो — ${selectedApp.id}`, `Ruju complete — forwarded to Head — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "head_approve") {
        setToast(tr(lang, "दरखास्त स्वीकृत भयो!", "Application approved!"))
        setSelectedApp(null)
        addNotif(tr(lang, `दरखास्त स्वीकृत भयो — ${selectedApp.id}`, `Application approved — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "head_reject") {
        setToast(tr(lang, "दरखास्त अस्वीकृत भयो।", "Application rejected."))
        setSelectedApp(null)
        addNotif(tr(lang, `दरखास्त अस्वीकृत भयो — ${selectedApp.id}`, `Application rejected — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "admin_return_rejected") {
        setToast(tr(lang, "अस्वीकृत दरखास्त नागरिकलाई सुधारका लागि फर्काइयो!", "Rejected application returned to citizen for correction!"))
        setSelectedApp(null)
        addNotif(tr(lang, `अस्वीकृत दरखास्त फर्काइयो — ${selectedApp.id}`, `Rejected app returned — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "admin_update") {
        setToast(tr(lang, "दरखास्त डाटा सफलतापूर्वक अद्यावधिक गरियो!", "Application data updated successfully!"))
      } else if (action === "admin_resubmit") {
        const depts = data?.departments || selectedApp?.assignedDepartments || (selectedApp?.assignedDepartment ? [selectedApp.assignedDepartment] : [])
        const deptLabels = depts.map(d => trDept(d, lang)).join(", ")
        setToast(tr(lang, `दरखास्त सम्पादन गरी ${deptLabels} मा पठाइयो!`, `Application edited & forwarded to ${deptLabels}!`))
        addNotif(tr(lang, `दरखास्त सम्पादन गरी पठाइयो — ${selectedApp.id}`, `App edited & forwarded — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "citizen_resubmit") {
        setToast(tr(lang, "दरखास्त सफलतापूर्वक पुनः पेश गरियो!", "Application resubmitted successfully!"))
        addNotif(tr(lang, `नागरिकले पुनः पेश गरे — ${selectedApp.id}`, `Citizen resubmitted — ${selectedApp.id}`), selectedApp.id)
      } else if (action === "citizen_update") {
        setToast(tr(lang, "दरखास्त डाटा सफलतापूर्वक अद्यावधिक गरियो!", "Application data updated successfully!"))
      }
  }

  if (!user) return <LoginScreen onLogin={handleLogin} lang={lang} setLang={setLang} />

  const addNotif = (message, appId) => {
    setNotifications(prev => [{ id: Date.now(), message, appId, time: new Date().toLocaleTimeString(), read: false }, ...prev].slice(0, 20))
  }

  const topbarProps = { user, onLogout: handleLogout, lang, setLang, onOpenSettings: () => setSettingsOpen(true), notifications, onClearNotif: () => setNotifications([]), onSelectApp: setSelectedApp }

  const panels = {
    [ROLES.CITIZEN]: <CitizenPanel user={user} token={token} apps={apps} setApps={setApps} selectedApp={selectedApp}
      setSelectedApp={setSelectedApp} handleAction={handleAction} onLogout={handleLogout} lang={lang} setLang={setLang} />,
    [ROLES.ADMIN]: <AdminPanel user={user} apps={apps} selectedApp={selectedApp}
      setSelectedApp={setSelectedApp} handleAction={handleAction} onLogout={handleLogout} lang={lang} setLang={setLang} topbarProps={topbarProps} />,
    [ROLES.OFFICER]: <OfficerPanel user={user} apps={apps} selectedApp={selectedApp}
      setSelectedApp={setSelectedApp} handleAction={handleAction} onLogout={handleLogout} lang={lang} setLang={setLang} topbarProps={topbarProps} />,
    [ROLES.HEAD]: <HeadPanel user={user} apps={apps} selectedApp={selectedApp}
      setSelectedApp={setSelectedApp} handleAction={handleAction} onLogout={handleLogout} lang={lang} setLang={setLang} topbarProps={topbarProps} />,
    [ROLES.SA]: <SysAdminPanel user={user} apps={apps} token={token} onLogout={handleLogout} lang={lang} setLang={setLang} />,
  }

  return (
    <div style={{ fontFamily: font.body, minHeight: "100vh", background: C.bg }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600;700&family=IBM+Plex+Mono&family=Tiro+Devanagari&display=swap" rel="stylesheet" />
      {panels[user.role]}
      {settingsOpen && (
        <SettingsModal user={user} token={token} onClose={() => setSettingsOpen(false)} onUpdate={handleUpdateSettings} lang={lang} />
      )}
      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  )
}

/* ─── CITIZEN PANEL ──────────────────────────────────────────────── */
function CitizenPanel({ user, token, apps, setApps, selectedApp, setSelectedApp, handleAction, onLogout, lang, setLang }) {
  const [view, setView] = useState("dashboard")
  const myApps = apps.filter(a => a.citizenId === user.id)

  return (
    <div>
      <Topbar user={user} onLogout={onLogout} title={tr(lang, "नागरिक पोर्टल", "Citizen Portal")} lang={lang} setLang={setLang} />
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 20px" }}>
        {/* Nav */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {[["dashboard", tr(lang, "मेरा दरखास्तहरू", "My Applications")], ["new", tr(lang, "नयाँ दरखास्त", "New Application")], ["track", tr(lang, "दरखास्त अनुगमन", "Track Application")]].map(([v, l]) => (
            <button key={v} onClick={() => setView(v)}
              style={{ fontFamily: font.body, fontSize: 13, fontWeight: 600, padding: "8px 16px",
                borderRadius: 6, cursor: "pointer",
                background: view === v ? C.navyMid : C.surface,
                color: view === v ? "#fff" : C.textSec,
                border: view === v ? "none" : `1px solid ${C.border}` }}>
              {l}
            </button>
          ))}
        </div>

        {view === "dashboard" && <CitizenDashboard user={user} myApps={myApps} onSelect={setSelectedApp} lang={lang} />}
        {view === "new" && <NewApplicationForm user={user} token={token} apps={apps} setApps={setApps} onDone={() => setView("dashboard")} lang={lang} />}
        {view === "track" && <TrackApplication apps={myApps} onSelect={setSelectedApp} lang={lang} />}

        {selectedApp && (
          <AppDetail app={apps.find(a => a.id === selectedApp.id) || selectedApp}
            onClose={() => setSelectedApp(null)} role={ROLES.CITIZEN} onAction={handleAction} user={user} lang={lang} />
        )}
      </div>
    </div>
  )
}

function CitizenDashboard({ user, myApps, onSelect, lang }) {
  const counts = {
    total: myApps.length,
    pending: myApps.filter(a => ![ST.APPROVED, ST.REJECTED].includes(a.status)).length,
    approved: myApps.filter(a => a.status === ST.APPROVED).length,
    rejected: myApps.filter(a => a.status === ST.REJECTED).length,
  }
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 700, color: C.textPri }}>
          {tr(lang, `नमस्ते, ${user.nameNp}`, `Hello, ${user.name}`)}
        </h2>
        <div style={{ fontSize: 13, color: C.textSec }}>{tr(lang, "नागरिक पोर्टलमा स्वागत छ", "Welcome to your portal")}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label={tr(lang, "कुल दरखास्त", "Total Applications")} value={counts.total} color={C.navyMid} />
        <StatCard label={tr(lang, "प्रक्रियामा", "In Progress")} value={counts.pending} color="#7C3AED" />
        <StatCard label={tr(lang, "स्वीकृत", "Approved")} value={counts.approved} color="#16A34A" />
        <StatCard label={tr(lang, "अस्वीकृत", "Rejected")} value={counts.rejected} color={C.crimson} />
      </div>
      <Card>
        <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>{tr(lang, "मेरा दरखास्तहरू", "My Applications")}</div>
        {myApps.length === 0 && <div style={{ fontSize: 13, color: C.textMut, padding: "20px 0", textAlign: "center" }}>{tr(lang, "अहिलेसम्म कुनै दरखास्त छैन। पहिलो दरखास्त पेश गर्नुहोस्।", "No applications yet. Submit your first application.")}</div>}
        {[...myApps].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => <AppRow key={a.id} app={a} onClick={() => onSelect(a)} lang={lang} />)}
      </Card>
    </div>
  )
}

function TrackApplication({ apps, onSelect, lang }) {
  const [q, setQ] = useState("")
  const found = q.trim() ? apps.filter(a =>
    a.id.toLowerCase().includes(q.toLowerCase()) ||
    a.citizenName.toLowerCase().includes(q.toLowerCase()) ||
    a.service.toLowerCase().includes(q.toLowerCase())
  ) : []
  return (
    <Card>
      <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>{tr(lang, "दरखास्त अनुगमन", "Track Application")}</div>
      <Input label={tr(lang, "दरखास्त सन्दर्भ नम्बर", "Application Reference Number")} value={q} onChange={setQ}
        placeholder={tr(lang, "उदा: SID-2081-000001 वा नाम", "e.g. SID-2081-000001 or name")} />
      {q.trim() && (
        <div style={{ marginTop: 16 }}>
          {found.length === 0 && <div style={{ fontSize: 13, color: C.textMut }}>{tr(lang, "कुनै दरखास्त भेटिएन।", "No applications found.")}</div>}
          {found.map(a => (
            <div key={a.id}>
              <AppRow app={a} onClick={() => onSelect(a)} lang={lang} />
              <QueueProgress app={a} lang={lang} />
            </div>
          ))}
        </div>
      )}
      {!q.trim() && <div style={{ fontSize: 13, color: C.textMut, padding: "12px 0" }}>{tr(lang, "आफ्नो आवेदन सन्दर्भ नम्बर लेख्नुहोस्...", "Type your application reference number...")}</div>}
    </Card>
  )
}

function NewApplicationForm({ user, token, apps, setApps, onDone, lang }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    serviceId: "", tier: "Sthaniya", province: "", district: "", municipality: "",
    citizenshipNo: "", dob: "", dobAd: "", gender: "", subject: "", docs: [], fatherName: "", motherName: "", grandfatherName: "",
    firstName: user.name.split(" ")[0] || "",
    middleName: user.name.split(" ").length > 2 ? user.name.split(" ").slice(1, -1).join(" ") : "",
    lastName: user.name.split(" ").length > 1 ? user.name.split(" ").pop() : "",
    officeName: "",
    customService: ""
  })
  const service = form.serviceId === "__other__" ? null : ALL_SERVICES.find(s => s.name === form.serviceId || s.id === form.serviceId || s.nameEn === form.serviceId)
  const serviceName = form.serviceId === "__other__" ? form.customService : trSvc(form.serviceId, lang)
  const f = (k) => (v) => setForm(p => ({ ...p, [k]: v }))

  const bsMonthDays = {
    2000: [31,31,32,31,31,31,30,29,30,29,30,30],
    2001: [31,31,32,31,31,31,30,29,30,29,30,30],
    2002: [31,31,32,32,31,30,30,29,30,29,30,30],
    2003: [31,32,31,32,31,30,30,30,29,29,30,31],
    2004: [30,32,31,32,31,30,30,30,29,30,29,31],
    2005: [31,31,32,31,31,31,30,29,30,29,30,30],
    2006: [31,31,32,32,31,30,30,29,30,29,30,30],
    2007: [31,32,31,32,31,30,30,30,29,29,30,31],
    2008: [31,31,31,32,31,31,29,30,30,29,29,31],
    2009: [31,31,32,31,31,31,30,29,30,29,30,30],
    2010: [31,31,32,32,31,30,30,29,30,29,30,30],
    2011: [31,32,31,32,31,30,30,30,29,29,30,31],
    2012: [31,31,31,32,31,31,29,30,30,29,30,30],
    2013: [31,31,32,31,31,31,30,29,30,29,30,30],
    2014: [31,31,32,32,31,30,30,29,30,29,30,30],
    2015: [31,32,31,32,31,30,30,30,29,29,30,31],
    2016: [31,31,31,32,31,31,29,30,30,29,30,30],
    2017: [31,31,32,31,31,31,30,29,30,29,30,30],
    2018: [31,32,31,32,31,30,30,29,30,29,30,30],
    2019: [31,32,31,32,31,30,30,30,29,30,29,31],
    2020: [31,31,31,32,31,31,30,29,30,29,30,30],
    2021: [31,31,32,31,31,31,30,29,30,29,30,30],
    2022: [31,32,31,32,31,30,30,30,29,29,30,30],
    2023: [31,32,31,32,31,30,30,30,29,30,29,31],
    2024: [31,31,31,32,31,31,30,29,30,29,30,30],
    2025: [31,31,32,31,31,31,30,29,30,29,30,30],
    2026: [31,32,31,32,31,30,30,30,29,29,30,31],
    2027: [30,32,31,32,31,30,30,30,29,30,29,31],
    2028: [31,31,32,31,31,31,30,29,30,29,30,30],
    2029: [31,31,32,31,32,30,30,29,30,29,30,30],
    2030: [31,32,31,32,31,30,30,30,29,29,30,31],
    2031: [30,32,31,32,31,30,30,30,29,30,29,31],
    2032: [31,31,32,31,31,31,30,29,30,29,30,30],
    2033: [31,31,32,32,31,30,30,29,30,29,30,30],
    2034: [31,32,31,32,31,30,30,30,29,29,30,31],
    2035: [30,32,31,32,31,31,29,30,30,29,29,31],
    2036: [31,31,32,31,31,31,30,29,30,29,30,30],
    2037: [31,31,32,32,31,30,30,29,30,29,30,30],
    2038: [31,32,31,32,31,30,30,30,29,29,30,31],
    2039: [31,31,31,32,31,31,29,30,30,29,30,30],
    2040: [31,31,32,31,31,31,30,29,30,29,30,30],
    2041: [31,31,32,32,31,30,30,29,30,29,30,30],
    2042: [31,32,31,32,31,30,30,30,29,29,30,31],
    2043: [31,31,31,32,31,31,29,30,30,29,30,30],
    2044: [31,31,32,31,31,31,30,29,30,29,30,30],
    2045: [31,32,31,32,31,30,30,29,30,29,30,30],
    2046: [31,32,31,32,31,30,30,30,29,29,30,31],
    2047: [31,31,31,32,31,31,30,29,30,29,30,30],
    2048: [31,31,32,31,31,31,30,29,30,29,30,30],
    2049: [31,32,31,32,31,30,30,30,29,29,30,30],
    2050: [31,32,31,32,31,30,30,30,29,30,29,31],
    2051: [31,31,31,32,31,31,30,29,30,29,30,30],
    2052: [31,31,32,31,31,31,30,29,30,29,30,30],
    2053: [31,32,31,32,31,30,30,30,29,29,30,30],
    2054: [31,32,31,32,31,30,30,30,29,30,29,31],
    2055: [31,31,32,31,31,31,30,29,30,29,30,30],
    2056: [31,31,32,31,32,30,30,29,30,29,30,30],
    2057: [31,32,31,32,31,30,30,30,29,29,30,31],
    2058: [30,32,31,32,31,30,30,30,29,30,29,31],
    2059: [31,31,32,31,31,31,30,29,30,29,30,30],
    2060: [31,31,32,31,32,30,30,29,30,29,30,30],
    2061: [31,32,31,32,31,30,30,30,29,29,30,31],
    2062: [30,32,31,32,31,31,29,30,29,30,29,31],
    2063: [31,31,32,31,31,31,30,29,30,29,30,30],
    2064: [31,31,32,32,31,30,30,29,30,29,30,30],
    2065: [31,32,31,32,31,30,30,30,29,29,30,31],
    2066: [31,31,31,32,31,31,29,30,30,29,29,31],
    2067: [31,31,32,31,31,31,30,29,30,29,30,30],
    2068: [31,31,32,32,31,30,30,29,30,29,30,30],
    2069: [31,32,31,32,31,30,30,30,29,29,30,31],
    2070: [31,31,31,32,31,31,29,30,30,29,30,30],
    2071: [31,31,32,31,31,31,30,29,30,29,30,30],
    2072: [31,32,31,32,31,30,30,29,30,29,30,30],
    2073: [31,32,31,32,31,30,30,30,29,29,30,31],
    2074: [31,31,31,32,31,31,30,29,30,29,30,30],
    2075: [31,31,32,31,31,31,30,29,30,29,30,30],
    2076: [31,32,31,32,31,30,30,30,29,29,30,30],
    2077: [31,32,31,32,31,30,30,30,29,30,29,31],
    2078: [31,31,31,32,31,31,30,29,30,29,30,30],
    2079: [31,31,32,31,31,31,30,29,30,29,30,30],
    2080: [31,32,31,32,31,30,30,30,29,29,30,30],
    2081: [31,31,32,32,31,30,30,30,29,30,30,30],
    2082: [30,32,31,32,31,30,30,30,29,30,30,30],
    2083: [31,31,32,31,31,30,30,30,29,30,30,30],
    2084: [31,31,32,31,31,30,30,30,29,30,30,30],
    2085: [31,32,31,32,30,31,30,30,29,30,30,30],
    2086: [30,32,31,32,31,30,30,30,29,30,30,30],
    2087: [31,31,32,31,31,31,30,30,29,30,30,30],
    2088: [30,31,32,32,30,31,30,30,29,30,30,30],
    2089: [30,32,31,32,31,30,30,30,29,30,30,30],
    2090: [30,32,31,32,31,30,30,30,29,30,30,30],
  }

  const bsToAd = (bsY, bsM, bsD) => {
    // Count BS days from BS 2000/1/1
    let bsDays = 0
    for (let y = 2000; y < bsY; y++) {
      bsDays += bsMonthDays[y].reduce((a, b) => a + b, 0)
    }
    for (let m = 0; m < bsM - 1; m++) {
      bsDays += bsMonthDays[bsY][m]
    }
    bsDays += bsD

    // Verified constant offset: adDayNum = bsDays + 709403
    let adDayNum = bsDays + 709403

    // Convert AD day number to (adY, adM, adD)
    let adY = 1
    while (true) {
      const isLeap = (adY % 4 === 0 && adY % 100 !== 0) || (adY % 400 === 0)
      const yDays = isLeap ? 366 : 365
      if (adDayNum <= yDays) break
      adDayNum -= yDays
      adY += 1
    }
    let adM = 1
    const adm = [31,28,31,30,31,30,31,31,30,31,30,31]
    while (true) {
      const isLeap = (adY % 4 === 0 && adY % 100 !== 0) || (adY % 400 === 0)
      const feb = isLeap ? 29 : 28
      const dim = adM === 2 ? feb : adm[adM - 1]
      if (adDayNum <= dim) break
      adDayNum -= dim
      adM += 1
    }
    return { adY, adM, adD: adDayNum }
  }

  const adToBs = (adY, adM, adD) => {
    // Count AD days from AD 1/1/1
    let adDayNum = 0
    for (let y = 1; y < adY; y++) {
      const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0)
      adDayNum += isLeap ? 366 : 365
    }
    const adm = [31,28,31,30,31,30,31,31,30,31,30,31]
    const isLeap = (adY % 4 === 0 && adY % 100 !== 0) || (adY % 400 === 0)
    for (let m = 1; m < adM; m++) {
      adDayNum += m === 2 ? (isLeap ? 29 : 28) : adm[m - 1]
    }
    adDayNum += adD

    // bsDays from BS 2000/1/1
    let bsDays = adDayNum - 709403

    // Convert to BS (y, m, d) starting from BS 2000
    let bsY = 2000
    while (true) {
      const yDays = bsMonthDays[bsY].reduce((a, b) => a + b, 0)
      if (bsDays <= yDays) break
      bsDays -= yDays
      bsY += 1
    }
    let bsM = 1
    while (true) {
      const dim = bsMonthDays[bsY][bsM - 1]
      if (bsDays <= dim) break
      bsDays -= dim
      bsM += 1
    }
    return { bsY, bsM, bsD: bsDays }
  }

  const handleDobBsChange = (val) => {
    setForm(p => {
      const updates = { dob: val }
      if (val.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [y, m, d] = val.split("-").map(Number)
        const { adY, adM, adD } = bsToAd(y, m, d)
        updates.dobAd = `${adY}-${String(adM).padStart(2,'0')}-${String(adD).padStart(2,'0')}`
      }
      return { ...p, ...updates }
    })
  }

  const handleDobAdChange = (val) => {
    setForm(p => {
      const updates = { dobAd: val }
      if (val.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [y, m, d] = val.split("-").map(Number)
        const { bsY, bsM, bsD } = adToBs(y, m, d)
        updates.dob = `${bsY}-${String(bsM).padStart(2,'0')}-${String(bsD).padStart(2,'0')}`
      }
      return { ...p, ...updates }
    })
  }

  const handleCitizenshipChange = (val) => {
    const cleaned = val.replace(/[^0-9]/g, "").slice(0, 11)
    let formatted = ""
    for (let i = 0; i < cleaned.length; i++) {
      if (i === 2 || i === 4 || i === 6) formatted += "-"
      formatted += cleaned[i]
    }
    setForm(p => ({ ...p, citizenshipNo: formatted }))
  }

  const handleSubmit = async () => {
    const svc = form.serviceId === "__other__" ? { id: form.customService.toLowerCase().replace(/\s+/g, "_"), name: form.customService, docs: [] } : (service || { id: form.serviceId.toLowerCase().replace(/\s+/g, "_"), name: form.serviceId, docs: [] })
    const payload = {
      serviceId: svc.id,
      service: svc.name,
      subject: form.subject || tr(lang, "आवेदन", "Application for ") + trSvc(svc.id, lang),
      tier: form.tier,
      officeName: form.officeName,
      province: form.province || "Bagmati",
      district: form.district || "Kathmandu",
      municipality: form.municipality === "Other" ? form.customMunicipality : (form.municipality || "Kathmandu Metropolitan"),
      citizenName: [form.firstName, form.middleName, form.lastName].filter(Boolean).join(" "),
      firstName: form.firstName,
      middleName: form.middleName,
      lastName: form.lastName,
      citizenshipNo: form.citizenshipNo || "",
      fatherName: form.fatherName,
      motherName: form.motherName,
      grandfatherName: form.grandfatherName,
      dob: form.dob || "N/A",
      dobAd: form.dobAd || "N/A",
      gender: form.gender || "Male",
      docs: (form.docs.length > 0 ? form.docs : (svc.docs.length > 0 ? svc.docs.map((d) => ({ name: `${d.toLowerCase().replace(/ /g, "_")}.pdf`, size: "1.0 MB" })) : [{ name: "document.pdf", size: "1.0 MB" }])),
    }
    try {
      const created = await apiJson("/apps", { token, method: "POST", body: payload })
      setApps(prev => [...prev, created])
      onDone()
    } catch (e) {
      alert(tr(lang, "पेश गर्न असफल भयो: ", "Submission failed: ") + e.message)
    }
  }

  return (
    <Card>
      <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 6 }}>{tr(lang, "नयाँ दरखास्त", "New Application")}</div>
      {/* Steps */}
      <div style={{ display: "flex", gap: 0, marginBottom: 24 }}>
        {[tr(lang, "सेवा छनोट", "Service Selection"), tr(lang, "व्यक्तिगत विवरण", "Personal Details"), tr(lang, "कागजात", "Documents"), tr(lang, "जाँच र पेश", "Review & Submit")].map((s, i) => (
          <div key={i} style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: step > i+1 ? C.green : step === i+1 ? C.navyMid : C.bg,
                color: step >= i+1 ? "#fff" : C.textMut, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                {step > i+1 ? "Y" : i+1}
              </div>
              <span style={{ fontSize: 11, color: step === i+1 ? C.navyMid : C.textMut, fontWeight: step === i+1 ? 700 : 400 }}>
                {s}
              </span>
              {i < 3 && <div style={{ flex: 1, height: 1, background: step > i+1 ? C.green : C.border, margin: "0 6px" }} />}
            </div>
          </div>
        ))}
      </div>

      {step === 1 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const f = e.currentTarget.querySelectorAll('input, select, textarea, button'); const i = Array.from(f).indexOf(e.target); i >= 0 && i < f.length - 1 ? f[i + 1].focus() : (() => { if (form.tier !== "Sthaniya" || !form.province || !form.district || !form.municipality || !form.officeName || !form.serviceId || form.serviceId === "__other__" || !form.subject.trim()) { alert(tr(lang, "कृपया सबै विवरण भर्नुहोस्।", "Please fill all required details.")); return; } setStep(2) })() } }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.navyMid, marginBottom: 4 }}>
            {tr(lang, "सरकारी तह छान्नुहोस्", "Select Government Tier")}
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <button onClick={() => setForm(p => ({...p, tier: "Sanghiya", province: "", district: "", municipality: "", officeName: ""}))}
              style={{ flex: 1, padding: "12px 16px", borderRadius: 8, border: `2px solid ${C.border}`, background: form.tier === "Sanghiya" ? "#FEE2E2" : C.bg,
                cursor: form.tier === "Sanghiya" ? "pointer" : "not-allowed", opacity: 0.5, textAlign: "center", position: "relative" }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>🏛</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.textMut }}>
                {tr(lang, "संघीय", "Sanghiya")}
              </div>
              <div style={{ fontSize: 10, color: C.crimson, fontWeight: 600 }}>{tr(lang, "(संघीय)", "(Federal)")}</div>
              <div style={{ fontSize: 9, color: C.crimson, marginTop: 4, fontWeight: 700 }}>
                {tr(lang, "उपलब्ध छैन", "Not Available")}
              </div>
            </button>
            <button onClick={() => setForm(p => ({...p, tier: "Praadeshik", province: "", district: "", municipality: "", officeName: ""}))}
              style={{ flex: 1, padding: "12px 16px", borderRadius: 8, border: `2px solid ${C.border}`, background: form.tier === "Praadeshik" ? "#FEE2E2" : C.bg,
                cursor: form.tier === "Praadeshik" ? "pointer" : "not-allowed", opacity: 0.5, textAlign: "center" }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>🏢</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.textMut }}>
                {tr(lang, "प्रादेशिक", "Praadeshik")}
              </div>
              <div style={{ fontSize: 10, color: C.crimson, fontWeight: 600 }}>{tr(lang, "(प्रादेशिक)", "(Provincial)")}</div>
              <div style={{ fontSize: 9, color: C.crimson, marginTop: 4, fontWeight: 700 }}>
                {tr(lang, "उपलब्ध छैन", "Not Available")}
              </div>
            </button>
            <button onClick={() => setForm(p => ({...p, tier: "Sthaniya", province: "", district: "", municipality: "", officeName: ""}))}
              style={{ flex: 1, padding: "12px 16px", borderRadius: 8, border: `2px solid ${form.tier === "Sthaniya" ? C.green : C.border}`,
                background: form.tier === "Sthaniya" ? C.greenBg : C.bg, cursor: "pointer", textAlign: "center", transition: "all .2s" }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>🏘</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: form.tier === "Sthaniya" ? C.green : C.textPri }}>
                {tr(lang, "स्थानीय", "Sthaniya")}
              </div>
              <div style={{ fontSize: 10, color: form.tier === "Sthaniya" ? C.green : C.textSec, fontWeight: 600 }}>{tr(lang, "(स्थानीय)", "(Local)")}</div>
              {form.tier === "Sthaniya" && <div style={{ fontSize: 10, color: C.green, marginTop: 4, fontWeight: 700 }}>
                {tr(lang, " उपलब्ध", " Available")}
              </div>}
            </button>
          </div>
          {form.tier === "Sthaniya" && (
            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, marginTop: 4 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: C.navyMid, marginBottom: 14 }}>
                {tr(lang, "सरकारी कार्यालय विवरण", "Government Office Details")}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <Select lang={lang} label={tr(lang, "प्रदेश", "Province")} value={form.province} onChange={(p) => setForm(prev => ({...prev, province: p, district: "", municipality: "", officeName: ""}))}
                  options={Object.keys(NEPAL_GEO).map(p => ({ value: p, label: lang === LANG.NP ? (PROV_NP[p] || p) : p }))} required />
                <Select lang={lang} label={tr(lang, "जिल्ला", "District")} value={form.district} onChange={(d) => setForm(prev => ({...prev, district: d, municipality: "", officeName: ""}))} 
                  options={form.province ? Object.keys(NEPAL_GEO[form.province] || {}).map(d => ({ value: d, label: lang === LANG.NP ? (DIST_NP[d] || d) : d })) : []} required />
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <Select lang={lang} label={tr(lang, "न.पा./गा.पा.", "Municipality / Rural Municipality")} value={form.municipality} onChange={(m) => setForm(prev => ({...prev, municipality: m, officeName: ""}))} 
                    options={[...(form.province && form.district && NEPAL_GEO[form.province]?.[form.district] ? Object.entries(NEPAL_GEO[form.province][form.district]).map(([name, data]) => ({ value: name, label: geoLabel(name, data.type, lang) })) : []), { value: "Other", label: tr(lang, "अन्य (आफ्नो लेख्नुहोस्)", "Other (Type your own)") }]} required />
                  {form.municipality === "Other" && (
                    <Input label={tr(lang, "आफ्नो न.पा./गा.पा. लेख्नुहोस्", "Type your Municipality")} 
                           value={form.customMunicipality || ""} 
                           onChange={(val) => setForm(p => ({...p, customMunicipality: val, officeName: ""}))} required />
                  )}
                </div>
                <Select lang={lang} label={tr(lang, "कार्यालयको नाम", "Office Name")} value={form.officeName || ""} onChange={f("officeName")}
                  options={(() => {
                    if (form.municipality === "Other") return [{ value: form.customMunicipality || "", label: form.customMunicipality || tr(lang, "— पहिले न.पा./गा.पा. लेख्नुहोस् —", "— Enter Municipality First —") }]
                    const muniData = form.province && form.district ? NEPAL_GEO[form.province]?.[form.district]?.[form.municipality] : null
                    if (!muniData) return [{ value: "", label: tr(lang, "— पहिले न.पा./गा.पा. छान्नुहोस् —", "— Select Municipality First —") }]
                    const wardCount = muniData.wards || 35
                    const muniType = muniData.type || ""
                    const options = []
                    const baseLabel = lang === LANG.NP ? `${muniNP(form.municipality) || form.municipality} ${TYPE_NP[muniType] || muniType}` : `${form.municipality} ${muniType}`
                    options.push({ value: `${form.municipality} ${muniType}`, label: baseLabel })
                    for (let i = 1; i <= wardCount; i++) {
                      const wardLabel = lang === LANG.NP ? `${muniNP(form.municipality) || form.municipality} ${TYPE_NP[muniType] || muniType}, वडा ${i}` : `${form.municipality} ${muniType} Ward ${i}`
                      options.push({ value: `${form.municipality} ${muniType} Ward ${i}`, label: wardLabel })
                    }
                    return options
                  })()} required />
              </div>
            </div>
          )}
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, marginTop: 4 }}>
            <Select lang={lang} label={tr(lang, "सेवा चयन गर्नुहोस्", "Select Service Name")} value={form.serviceId} onChange={(val) => setForm(p => ({ ...p, serviceId: val, customService: val !== "__other__" ? "" : (p.customService || "") }))}
              options={[
                ...CITIZEN_CHARTER.map(s => ({ value: s.nameEn, label: tr(lang, s.nameNp, s.nameEn) })),
                ...SERVICES.map(s => ({ value: s.name, label: tr(lang, SERVICE_NP[s.id] || s.name, s.name) })),
                { value: "__other__", label: tr(lang, "अन्य (आफैं लेख्नुहोस्)", "Other (Type your own)") },
              ]} required />
            {form.serviceId === "__other__" && (
              <Input label={tr(lang, "सेवाको नाम लेख्नुहोस्", "Type Service Name")} value={form.customService || ""} onChange={(val) => setForm(p => ({ ...p, customService: val }))}
                placeholder={tr(lang, "आफ्नो सेवा टाइप गर्नुहोस्...", "Type your service...")} required />
            )}
            <div style={{ marginTop: 14 }}>
              <Textarea label={tr(lang, "विषय / उद्देश्य", "Subject / Purpose")} value={form.subject} onChange={f("subject")}
                placeholder={tr(lang, "आवेदनको कारण छोटकरीमा लेख्नुहोस्...", "Briefly describe your reason for applying...")} required rows={2} />
            </div>
          </div>
          <Btn onClick={() => { if (form.tier !== "Sthaniya" || !form.province || !form.district || !form.municipality || !form.officeName || !form.serviceId || form.serviceId === "__other__" || !form.subject.trim()) { alert(tr(lang, "कृपया सबै विवरण भर्नुहोस्।", "Please fill all required details.")); return; } setStep(2) }}>
            {tr(lang, "अर्को →", "Next →")}
          </Btn>
        </div>
      )}

      {step === 2 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const f = e.currentTarget.querySelectorAll('input, select, textarea, button'); const i = Array.from(f).indexOf(e.target); i >= 0 && i < f.length - 1 ? f[i + 1].focus() : (() => { if (!form.firstName || !form.lastName || !form.dob || !form.dobAd || !form.fatherName || !form.motherName || !form.grandfatherName) { alert(tr(lang, "कृपया अनिवार्य विवरण भर्नुहोस्।", "Please fill required fields.")); return; } setStep(3) })() } }}>
          <div style={{ gridColumn: "1/-1", fontSize: 13, fontWeight: 700, color: C.navyMid }}>
            {tr(lang, "व्यक्तिगत विवरण — प्रोफाइलबाट स्वतः भरिएको", "Personal Information — pre-filled from your profile")}
          </div>
          <div style={{ gridColumn: "1/-1", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
            <Input label={tr(lang, "पहिलो नाम", "First Name")} value={form.firstName} onChange={f("firstName")} required />
            <Input label={tr(lang, "बिचको नाम", "Middle Name")} value={form.middleName} onChange={f("middleName")} />
            <Input label={tr(lang, "थर", "Last Name")} value={form.lastName} onChange={f("lastName")} required />
          </div>
          <div style={{ gridColumn: "1/-1", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label={tr(lang, "जन्म मिति (वि.सं.)", "Date of Birth (B.S.)")} value={form.dob} onChange={handleDobBsChange} placeholder="YYYY-MM-DD" required />
            <Input label={tr(lang, "जन्म मिति (ई.सं.)", "Date of Birth (A.D.)")} value={form.dobAd} onChange={handleDobAdChange} placeholder="YYYY-MM-DD" required />
          </div>
          <div style={{ gridColumn: "1/-1", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label={tr(lang, "बुवाको नाम", "Father's Name")} value={form.fatherName} onChange={f("fatherName")} required />
            <Input label={tr(lang, "नागरिकता / NID नम्बर", "Citizenship / NID Number")} value={form.citizenshipNo} onChange={handleCitizenshipChange} placeholder="DD-DD-YYYY-XXXXX" maxLength={15} />
          </div>
          <Select lang={lang} label={tr(lang, "लिङ्ग", "Gender")} value={form.gender} onChange={f("gender")} options={[{ value: "Male", label: tr(lang, "पुरुष", "Male") }, { value: "Female", label: tr(lang, "महिला", "Female") }, { value: "Other", label: tr(lang, "अन्य", "Other") }]} required />
          <Input label={tr(lang, "आमाको नाम", "Mother's Name")} value={form.motherName} onChange={f("motherName")} required />
          <Input label={tr(lang, "हजुरबुवाको नाम", "Grandfather's Name")} value={form.grandfatherName} onChange={f("grandfatherName")} required />
          <Input label={tr(lang, "मोबाइल नम्बर", "Mobile Number")} value={user.phone} onChange={() => {}} />
          <div style={{ gridColumn: "1/-1", display: "flex", gap: 8 }}>
            <Btn variant="muted" onClick={() => setStep(1)}>{tr(lang, "← पछाडि", "← Back")}</Btn>
            <Btn onClick={() => { if (!form.firstName || !form.lastName || !form.dob || !form.dobAd || !form.fatherName || !form.motherName || !form.grandfatherName) { alert(tr(lang, "कृपया अनिवार्य विवरण भर्नुहोस्।", "Please fill required fields.")); return; } setStep(3) }}>{tr(lang, "अर्को →", "Next →")}</Btn>
          </div>
        </div>
      )}

      {step === 3 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); const f = e.currentTarget.querySelectorAll('input, select, textarea, button'); const i = Array.from(f).indexOf(e.target); i >= 0 && i < f.length - 1 ? f[i + 1].focus() : setStep(4) } }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.navyMid }}>{tr(lang, "आवश्यक कागजात अपलोड", "Upload Required Documents")}</div>
          {form.serviceId && (
            <div style={{ background: C.blueBg, borderRadius: 6, padding: "10px 12px", fontSize: 12, color: C.blue, fontFamily: font.body }}>
              {tr(lang, `आफ्ना कागजातहरू अपलोड गर्नुहोस् — "${serviceName}"`, `Upload your relevant documents for "${serviceName}"`)}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {form.docs.map((d, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: C.bg, borderRadius: 6 }}>
                {d.url && d.url.startsWith("data:image") ? (
                  <img src={d.url} alt="doc" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4, border: `1px solid ${C.border}` }} />
                ) : (
                  <span style={{ fontSize: 18, fontWeight: 700, color: C.textMut }}>[DOC]</span>
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: font.body, fontSize: 13, fontWeight: 600, color: C.textPri }}>{d.name}</div>
                  <div style={{ fontFamily: font.body, fontSize: 11, color: C.textMut }}>{d.size}</div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <Btn small variant="ghost" onClick={() => {
                    if (d.url) {
                      const win = window.open();
                      if (d.url.startsWith("data:")) {
                        win.document.write(`<iframe src="${d.url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                      } else {
                        win.location.href = d.url;
                      }
                    }
                  }}>
                    {tr(lang, "प्रिभ्यू", "Preview")}
                  </Btn>
                  <Btn small variant="ghost" onClick={() => setForm(p => ({ ...p, docs: p.docs.filter((_, idx) => idx !== i) }))}>
                    {tr(lang, "हटाउनुहोस्", "Remove")}
                  </Btn>
                </div>
              </div>
            ))}
          </div>
          <label style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", border: `2px dashed ${C.border}`, borderRadius: 8, cursor: "pointer", background: C.surface }}>
            <input type="file" style={{ display: "none" }} accept="image/*,.pdf" multiple onChange={(e) => {
              const files = Array.from(e.target.files || []); if (!files.length) return;
              const newDocs = files.map(f => ({ name: f.name, size: `${(f.size / (1024 * 1024)).toFixed(2)} MB`, url: URL.createObjectURL(f), file: f }));
              setForm(p => ({ ...p, docs: [...p.docs, ...newDocs] }));
              e.target.value = "";
            }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: C.navyMid }}>{tr(lang, "+ कागजात थप्नुहोस्", "+ Add Documents")}</span>
          </label>
          <div style={{ fontSize: 11, color: C.textMut }}>
            {tr(lang, "* तपाईंको डिभाइसबाट सिधै फाइल अपलोड गर्न सक्नुहुन्छ।", "* You can now upload real files directly from your device.")}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="muted" onClick={() => setStep(2)}>{tr(lang, "← पछाडि", "← Back")}</Btn>
            <Btn onClick={() => setStep(4)}>{tr(lang, "जाँच गर्नुहोस् →", "Review Application →")}</Btn>
          </div>
        </div>
      )}

      {step === 4 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit() } }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.navyMid }}>{tr(lang, "जाँच गरी पेश गर्नुहोस्", "Review & Submit")}</div>
          <div style={{ background: C.bg, borderRadius: 8, padding: "14px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <Tag label={tr(lang, "निवेदकको नाम", "Full Name")} value={[form.firstName, form.middleName, form.lastName].filter(Boolean).join(" ")} />
              <Tag label={tr(lang, "सेवा", "Service")} value={serviceName} />
              <Tag label={tr(lang, "सरकारी तह", "Government Tier")} value={trTier(form.tier, lang)} />
              <Tag label={tr(lang, "कार्यालयको नाम", "Office Name")} value={translateDept(form.officeName, lang)} />
              <Tag label={tr(lang, "प्रदेश", "Province")} value={lang === LANG.NP ? (PROV_NP[form.province] || form.province) : form.province} />
              <Tag label={tr(lang, "जिल्ला", "District")} value={lang === LANG.NP ? (DIST_NP[form.district] || form.district) : form.district} />
              <Tag label={tr(lang, "न.पा./गा.पा.", "Municipality")} value={lang === LANG.NP ? (muniNP(form.municipality) || form.municipality) : form.municipality} />
              <Tag label={tr(lang, "नागरिकता नं.", "Citizenship No.")} value={form.citizenshipNo} />
              <Tag label={tr(lang, "जन्म मिति (BS)", "Date of Birth (BS)")} value={form.dob || "N/A"} />
              <Tag label={tr(lang, "लिङ्ग", "Gender")} value={form.gender === "Male" ? tr(lang, "पुरुष", "Male") : form.gender === "Female" ? tr(lang, "महिला", "Female") : tr(lang, "अन्य", "Other")} />
              <Tag label={tr(lang, "बुवाको नाम", "Father's Name")} value={form.fatherName || "—"} />
              <Tag label={tr(lang, "आमाको नाम", "Mother's Name")} value={form.motherName || "—"} />
              {form.grandfatherName && <Tag label={tr(lang, "हजुरबुवाको नाम", "Grandfather's Name")} value={form.grandfatherName} />}
              <div style={{ gridColumn: "1/-1" }}><Tag label={tr(lang, "उद्देश्य", "Purpose")} value={form.subject} /></div>
            </div>
          </div>
          {form.docs.length > 0 && (
            <div style={{ background: C.surface, borderRadius: 8, padding: "14px" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: C.textPri, fontFamily: font.body, marginBottom: 8 }}>
                {tr(lang, `संलग्न कागजात (${form.docs.length})`, `Attached Documents (${form.docs.length})`)}
              </div>
              {form.docs.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 0", borderBottom: i < form.docs.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  {d.url && d.url.startsWith("data:image") ? (
                    <img src={d.url} alt="doc" style={{ width: 28, height: 28, objectFit: "cover", borderRadius: 4, border: `1px solid ${C.border}` }} />
                  ) : (
                    <span style={{ fontSize: 16, fontWeight: 700, color: C.textMut }}>[DOC]</span>
                  )}
                  <span style={{ fontSize: 12, fontFamily: font.body, color: C.textPri }}>{d.name}</span>
                  <span style={{ fontSize: 11, color: C.textMut }}>({d.size})</span>
                  <Btn small variant="ghost" onClick={() => {
                    if (d.url) {
                      const win = window.open();
                      if (d.url.startsWith("data:")) {
                        win.document.write(`<iframe src="${d.url}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                      } else {
                        win.location.href = d.url;
                      }
                    }
                  }}>
                    {tr(lang, "प्रिभ्यू", "Preview")}
                  </Btn>
                </div>
              ))}
            </div>
          )}
          <div style={{ background: C.amberBg, borderRadius: 6, padding: "10px 12px", fontSize: 12, color: C.amber }}>
            {tr(lang, "पेश गर्दा सबै जानकारी सही भएको पुष्टि हुन्छ। गलत कागजात/जानकारी कानूनी कारबाही हुन सक्छ।", "By submitting, you confirm all information is accurate. False documents may lead to legal action under Nepal law.")}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="muted" onClick={() => setStep(3)}>{tr(lang, "← पछाडि", "← Back")}</Btn>
            <Btn variant="success" onClick={handleSubmit}>{tr(lang, "दरखास्त पेश गर्नुहोस्", "Submit Application")}</Btn>
          </div>
        </div>
      )}
    </Card>
  )
}

/* ─── ADMIN PANEL ────────────────────────────────────────────────── */
function AdminPanel({ user, apps, selectedApp, setSelectedApp, handleAction, onLogout, lang, setLang, topbarProps }) {
  const [filter, setFilter] = useState("all")
  const [search, setSearch] = useState("")

  const officeLabel = user.province ? `${lang === LANG.NP ? (PROV_NP[user.province] || user.province) : user.province} · ${lang === LANG.NP ? (DIST_NP[user.district] || user.district) : user.district} · ${lang === LANG.NP ? (muniNP(user.municipality) || user.municipality) : user.municipality} · ${tr(lang, "वडा", "Ward")} ${user.ward}` : ""
  const officeShort = user.dept || ""
  const myApps = apps.filter(a => a.deptId === user.deptId)
  const filtered = myApps.filter(a => {
    const statusMatch = filter === "all" || a.status === filter
    const searchMatch = !search || a.id.toLowerCase().includes(search.toLowerCase()) ||
      a.citizenName.toLowerCase().includes(search.toLowerCase())
    return statusMatch && searchMatch
  })

  const counts = {
    new: myApps.filter(a => a.status === ST.SUBMITTED).length,
    pending: myApps.filter(a => [ST.REGISTERED, ST.INCOMPLETE, ST.RETURNED_FROM_OFFICER, ST.RETURNED_FROM_ADMIN, ST.RETURNED].includes(a.status)).length,
    forwarded: myApps.filter(a => [ST.FORWARDED_O, ST.UNDER_REVIEW, ST.FORWARDED_H].includes(a.status)).length,
    completed: myApps.filter(a => [ST.APPROVED, ST.REJECTED].includes(a.status)).length,
  }

  return (
    <div>
      <Topbar {...topbarProps} title={`${tr(lang, "कम्प्युटर अपरेटर प्यानल", "Computer Operator Panel")} — ${user.id}`} />
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 20,
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.textPri }}>{user.id}</div>
            <div style={{ fontSize: 12, color: C.textSec }}>{user.designation}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.navyMid, textTransform: "uppercase", letterSpacing: .5 }}>{tr(lang, "कार्यालय", "Office")}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{translateDept(officeShort, lang)}</div>
            <div style={{ fontSize: 11, color: C.textMut }}>{officeLabel}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          <StatCard label={tr(lang, "नयाँ आगमन", "New Incoming")} value={counts.new} color={C.blue} />
          <StatCard label={tr(lang, "कार्य बाँकी", "Pending Action")} value={counts.pending} color={C.amber} />
          <StatCard label={tr(lang, "पठाइएको", "Forwarded")} value={counts.forwarded} color="#7C3AED" />
          <StatCard label={tr(lang, "सम्पन्न", "Completed")} value={counts.completed} color={C.green} />
        </div>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: C.navyMid }}>
              {tr(lang, "इन्टेक सूची", "Intake Queue")} — {translateDept(officeShort, lang)}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder={tr(lang, "आईडी वा नामबाट खोज्नुहोस्...", "Search by ID or name...")}
                style={{ padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}`,
                  fontSize: 12, fontFamily: font.body, width: 220 }} />
              <select value={filter} onChange={e => setFilter(e.target.value)}
                style={{ padding: "8px 12px", borderRadius: 6, border: `1px solid ${C.border}`,
                  fontSize: 12, fontFamily: font.body, background: "#fff" }}>
                <option value="all">{tr(lang, "सबै अवस्था", "All Status")}</option>
                {Object.values(ST).map(s => <option key={s} value={s}>{lang === LANG.NP ? ST_NP[s] : ST_EN[s]}</option>)}
              </select>
            </div>
          </div>
          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12 }}>
            <div style={{ display: "flex", gap: 6, fontFamily: font.body, fontSize: 11, fontWeight: 700,
              color: C.textMut, padding: "0 0 8px", textTransform: "uppercase" }}>
              <div style={{ flex: 1 }}>{tr(lang, "आवेदन आईडी / सेवा", "Application ID / Service")}</div>
              <div style={{ flex: 1 }}>{tr(lang, "नागरिक", "Citizen")}</div>
              <div style={{ flex: "0 0 auto" }}>{tr(lang, "स्थिति", "Status")}</div>
              <div style={{ flex: "0 0 80px", textAlign: "right" }}>{tr(lang, "मिति", "Date")}</div>
            </div>
            {filtered.length === 0 && <div style={{ fontSize: 13, color: C.textMut, padding: "20px 0", textAlign: "center" }}>{tr(lang, "फिल्टर अनुसार कुनै दरखास्त छैन।", "No applications match current filter.")}</div>}
            {[...filtered].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => <AppRow key={a.id} app={a} onClick={() => setSelectedApp(a)} lang={lang} />)}
          </div>
        </Card>
      </div>
      {selectedApp && (
        <AppDetail app={apps.find(a => a.id === selectedApp.id) || selectedApp}
          onClose={() => setSelectedApp(null)} role={ROLES.ADMIN} onAction={handleAction} user={user} lang={lang} />
      )}
    </div>
  )
}

/* ─── OFFICER PANEL ──────────────────────────────────────────────── */
function OfficerPanel({ user, apps, selectedApp, setSelectedApp, handleAction, onLogout, lang, setLang, topbarProps }) {
  const officeLabel = user.province ? `${lang === LANG.NP ? (PROV_NP[user.province] || user.province) : user.province} · ${lang === LANG.NP ? (DIST_NP[user.district] || user.district) : user.district} · ${lang === LANG.NP ? (muniNP(user.municipality) || user.municipality) : user.municipality} · ${tr(lang, "वडा", "Ward")} ${user.ward}` : ""
  const officeShort = user.dept || ""
  const userDept = user.department
  const myApps = apps.filter(a => a.deptId === user.deptId &&
    (!userDept || (a.assignedDepartments || [a.assignedDepartment]).includes(userDept)) &&
    [ST.FORWARDED_O, ST.UNDER_REVIEW, ST.RETURNED_FROM_HEAD, ST.APPROVED].includes(a.status))
  const allDeptApps = apps.filter(a => a.deptId === user.deptId &&
    (!userDept || (a.assignedDepartments || [a.assignedDepartment]).includes(userDept)))

  return (
    <div>
      <Topbar {...topbarProps} title={`${tr(lang, "अधिकृत प्यानल", "Officer Panel")} — ${user.id}${user.department ? ` (${trDept(user.department, lang)})` : ""}`} />
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 20,
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.textPri }}>{user.id}</div>
            <div style={{ fontSize: 12, color: C.textSec }}>{user.designation}</div>
            {user.department && <div style={{ fontSize: 11, color: C.gold, fontWeight: 600, marginTop: 2 }}>{trDept(user.department, lang)} {tr(lang, "विभाग", "Dept.")}</div>}
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.navyMid, textTransform: "uppercase", letterSpacing: .5 }}>{tr(lang, "कार्यालय", "Office")}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{translateDept(officeShort, lang)}</div>
            <div style={{ fontSize: 11, color: C.textMut }}>{officeLabel}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          <StatCard label={tr(lang, "मलाई तोकेको", "Assigned to Me")} value={myApps.length} color={C.navyMid} />
          <StatCard label={tr(lang, "रुजू बाँकी", "Pending Ruju")} value={myApps.filter(a => a.status === ST.FORWARDED_O || a.status === ST.UNDER_REVIEW).length} color="#7C3AED" />
          <StatCard label={tr(lang, "प्रमुखबाट फर्काइएको", "Returned from Head")} value={myApps.filter(a => a.status === ST.RETURNED_FROM_HEAD).length} color={C.crimson} />
        </div>

        <Card style={{ marginTop: 16 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>{tr(lang, "कार्यालय अवलोकन", "Department Overview")} — {translateDept(officeShort, lang)}</div>
          {[...allDeptApps].sort((a, b) => (b.seq || 0) - (a.seq || 0)).slice(0, 5).map(a => <AppRow key={a.id} app={a} onClick={() => setSelectedApp(a)} lang={lang} />)}
        </Card>
      </div>
      {selectedApp && (
        <AppDetail app={apps.find(a => a.id === selectedApp.id) || selectedApp}
          onClose={() => setSelectedApp(null)} role={ROLES.OFFICER} onAction={handleAction} user={user} lang={lang} />
      )}
    </div>
  )
}

/* ─── HEAD OFFICER PANEL ─────────────────────────────────────────── */
function HeadPanel({ user, apps, selectedApp, setSelectedApp, handleAction, onLogout, lang, setLang, topbarProps }) {
  const [activeTab, setActiveTab] = useState("pending")
  const officeLabel = user.province ? `${lang === LANG.NP ? (PROV_NP[user.province] || user.province) : user.province} · ${lang === LANG.NP ? (DIST_NP[user.district] || user.district) : user.district} · ${lang === LANG.NP ? (muniNP(user.municipality) || user.municipality) : user.municipality} · ${tr(lang, "वडा", "Ward")} ${user.ward}` : ""
  const officeShort = user.dept || ""
  const pending = apps.filter(a => a.deptId === user.deptId && a.status === ST.FORWARDED_H)
  const all = apps.filter(a => a.deptId === user.deptId && [ST.FORWARDED_H, ST.APPROVED].includes(a.status))
  const approved = all.filter(a => a.status === ST.APPROVED)
  const rejected = apps.filter(a => a.deptId === user.deptId && a.status === ST.REJECTED)

  const pendingByDept = {}
  DEPARTMENTS.forEach(d => {
    const deptApps = pending.filter(a => (a.assignedDepartments || [a.assignedDepartment]).includes(d.id))
    if (deptApps.length) pendingByDept[d.id] = deptApps
  })

  const avgDays = (arr) => {
    const completed = arr.filter(a => a.approvalDate || a.status === ST.REJECTED)
    if (!completed.length) return "N/A"
    return "4.2"
  }

  return (
    <div>
      <Topbar {...topbarProps} title={`${tr(lang, "प्रमुख प्यानल", "Head Officer Panel")} — ${user.id}`} />
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, padding: "12px 16px", marginBottom: 20,
          display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: C.textPri }}>{user.id}</div>
            <div style={{ fontSize: 12, color: C.textSec }}>{user.designation}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.navyMid, textTransform: "uppercase", letterSpacing: .5 }}>{tr(lang, "कार्यालय", "Office")}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{translateDept(officeShort, lang)}</div>
            <div style={{ fontSize: 11, color: C.gold, fontWeight: 600 }}>{tr(lang, "सबै विभागको प्रमुख", "Oversees All Departments")}</div>
            <div style={{ fontSize: 11, color: C.textMut }}>{officeLabel}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
          <StatCard label={tr(lang, "निर्णयको प्रतिक्षामा", "Awaiting Decision")} value={pending.length} color={C.crimson} />
          <StatCard label={tr(lang, "कुल दरखास्त", "Total Applications")} value={all.length} color={C.navyMid} />
          <StatCard label={tr(lang, "स्वीकृत", "Approved")} value={approved.length} color={C.green} />
          <StatCard label={tr(lang, "अस्वीकृत", "Rejected")} value={rejected.length} color={C.crimson} />
          <StatCard label={tr(lang, "औसत प्रशोधन दिन", "Avg Processing Days")} value={avgDays(all)} color={C.gold} sublabel={tr(lang, "सार्वजनिक सेवा ऐन २०७० अनुसार", "Per Public Service Act 2070")} />
        </div>

        {/* Department Breakdown */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
          {DEPARTMENTS.map(d => {
            const deptPending = pending.filter(a => (a.assignedDepartments || [a.assignedDepartment]).includes(d.id)).length
            const deptTotal = all.filter(a => (a.assignedDepartments || [a.assignedDepartment]).includes(d.id)).length
            return (
              <StatCard key={d.id}
                label={`${trDept(d.id, lang)} ${tr(lang, "विभाग", "Dept.")}`}
                value={`${deptPending}/${deptTotal}`}
                color={C.navyMid}
                sublabel={`${d.icon} ${deptPending} ${tr(lang, "निर्णय पर्खाइमा", "pending")} · ${deptTotal} ${tr(lang, "कुल", "total")}`} />
            )
          })}
        </div>

        <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
          {[["pending", `${tr(lang, "बाँकी निर्णय", "Pending Decisions")} (${pending.length})`], ["all", tr(lang, "सबै दरखास्त", "All Applications")], ["monitoring", tr(lang, "अनुगमन ड्यासबोर्ड", "Monitoring Dashboard")]].map(([v, l]) => (
            <button key={v} onClick={() => setActiveTab(v)}
              style={{ fontFamily: font.body, fontSize: 12, fontWeight: 600, padding: "8px 16px",
                borderRadius: 6, cursor: "pointer",
                background: activeTab === v ? C.navyMid : C.surface,
                color: activeTab === v ? "#fff" : C.textSec,
                border: activeTab === v ? "none" : `1px solid ${C.border}` }}>
              {l}
            </button>
          ))}
        </div>

        {activeTab === "pending" && (
          <Card>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>
              {tr(lang, "अन्तिम निर्णयको प्रतिक्षामा रहेका दरखास्त", "Applications Awaiting Final Decision")} — {translateDept(officeShort, lang)}
            </div>
            {pending.length === 0 && <div style={{ fontSize: 13, color: C.textMut, padding: "20px 0", textAlign: "center" }}>{tr(lang, "कुनै पनि दरखास्त निर्णयको प्रतिक्षामा छैन।", "No applications pending decision.")}</div>}
            {Object.keys(pendingByDept).length > 0 ? Object.entries(pendingByDept).map(([deptId, deptApps]) => (
              <div key={deptId} style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.navyMid, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <span>{DEPARTMENTS.find(d => d.id === deptId)?.icon || ""}</span>
                  <span>{trDept(deptId, lang)} {tr(lang, "विभाग", "Department")}</span>
                  <span style={{ background: C.navyMid, color: "#fff", fontSize: 10, borderRadius: 10, padding: "1px 8px" }}>{deptApps.length}</span>
                </div>
                {[...deptApps].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => (
                  <div key={a.id} onClick={() => setSelectedApp(a)}
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0",
                      borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.bg}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontFamily: font.body, fontSize: 13, fontWeight: 700, color: C.textPri }}>{a.id}</div>
                      <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec }}>{trSvc(a.serviceId, lang)}</div>
                    </div>
                    <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec, flex: 1 }}>{a.citizenName}</div>
                    <div style={{ fontFamily: font.body, fontSize: 11, color: C.textMut }}>{a.submittedDate}</div>
                    <Btn small variant="primary" onClick={(e) => { e.stopPropagation(); setSelectedApp(a) }}>
                      {tr(lang, "समीक्षा र निर्णय", "Review & Decide")}
                    </Btn>
                  </div>
                ))}
              </div>
            )) : [...pending].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => (
              <div key={a.id} onClick={() => setSelectedApp(a)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0",
                  borderBottom: `1px solid ${C.border}`, cursor: "pointer" }}
                onMouseEnter={e => e.currentTarget.style.background = C.bg}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: font.body, fontSize: 13, fontWeight: 700, color: C.textPri }}>{a.id}</div>
                  <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec }}>{trSvc(a.serviceId, lang)}</div>
                </div>
                <div style={{ fontFamily: font.body, fontSize: 12, color: C.textSec, flex: 1 }}>{a.citizenName}</div>
                <div style={{ fontFamily: font.body, fontSize: 11, color: C.textMut }}>{a.submittedDate}</div>
                <Btn small variant="primary" onClick={(e) => { e.stopPropagation(); setSelectedApp(a) }}>
                  {tr(lang, "समीक्षा र निर्णय", "Review & Decide")}
                </Btn>
              </div>
            ))}
          </Card>
        )}

        {activeTab === "all" && (
          <Card>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>{tr(lang, "कार्यालयका सबै दरखास्त", "All Department Applications")} — {translateDept(officeShort, lang)}</div>
            {DEPARTMENTS.map(d => {
              const deptApps = all.filter(a => (a.assignedDepartments || [a.assignedDepartment]).includes(d.id) && a.status !== ST.REJECTED)
              if (!deptApps.length) return null
              return (
                <div key={d.id} style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.navyMid, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                    <span>{d.icon}</span>
                    <span>{trDept(d.id, lang)} {tr(lang, "विभाग", "Department")}</span>
                    <span style={{ background: C.border, color: C.textSec, fontSize: 10, borderRadius: 10, padding: "1px 8px" }}>{deptApps.length}</span>
                  </div>
                  {[...deptApps].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => <AppRow key={a.id} app={a} onClick={() => setSelectedApp(a)} lang={lang} />)}
                </div>
              )
            })}
            {[...all.filter(a => !a.assignedDepartments && !a.assignedDepartment && a.status !== ST.REJECTED)].sort((a, b) => (b.seq || 0) - (a.seq || 0)).map(a => <AppRow key={a.id} app={a} onClick={() => setSelectedApp(a)} lang={lang} />)}
          </Card>
        )}

        {activeTab === "monitoring" && (
          <div style={{ display: "grid", gap: 16 }}>
            <Card>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 16 }}>
                {tr(lang, "कार्य सम्पादन ड्यासबोर्ड", "Department Performance Dashboard")} — {translateDept(officeShort, lang)}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: C.textSec, fontWeight: 700, marginBottom: 8 }}>{tr(lang, "आवेदन वितरण", "Application Status Distribution")}</div>
                  {Object.values(ST).map(s => {
                    const count = all.filter(a => a.status === s).length
                    if (!count) return null
                    const sc = STATUS_COLORS[s]
                    return (
                      <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: sc?.dot, flexShrink: 0 }} />
                        <div style={{ fontSize: 12, color: C.textSec, flex: 1 }}>{lang === LANG.NP ? ST_NP[s] : ST_EN[s]}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: C.textPri }}>{count}</div>
                        <div style={{ width: 80, height: 6, background: C.border, borderRadius: 3 }}>
                          <div style={{ width: `${(count / all.length) * 100}%`, height: "100%",
                            background: sc?.dot, borderRadius: 3 }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div>
                  <div style={{ fontSize: 12, color: C.textSec, fontWeight: 700, marginBottom: 8 }}>{tr(lang, "सेवा प्रकार वितरण", "Service Type Distribution")}</div>
                  {SERVICES.slice(0, 5).map(s => {
                    const count = all.filter(a => a.serviceId === s.id).length
                    return (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                        <div style={{ fontSize: 12, color: C.textSec, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {trSvc(s.id, lang)}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: C.textPri }}>{count}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Card>
            <Card>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>
                {tr(lang, "सार्वजनिक सेवा प्रवाह ऐन २०७० — अनुपालन", "Public Service Delivery Act 2070 — Compliance")}
              </div>
              {SERVICES.slice(0, 4).map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                  <div style={{ flex: 1, fontSize: 12, color: C.textPri }}>{trSvc(s.id, lang)}</div>
                  <div style={{ fontSize: 11, color: C.textSec }}>{tr(lang, "दिन SLA", "-day SLA")}</div>
                  <span style={{ background: C.greenBg, color: C.green, fontSize: 11, fontWeight: 700,
                    padding: "3px 8px", borderRadius: 12 }}>{tr(lang, " SLA भित्र", " Within SLA")}</span>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
      {selectedApp && (
        <AppDetail app={apps.find(a => a.id === selectedApp.id) || selectedApp}
          onClose={() => setSelectedApp(null)} role={ROLES.HEAD} onAction={handleAction} user={user} lang={lang} />
      )}
    </div>
  )
}

/* ─── EDIT USER MODAL ────────────────────────────────────────────── */
const EditUserModal = ({ user: targetUser, token, onClose, onSaved, lang }) => {
  const [name, setName] = useState(targetUser.name || "")
  const [nameNp, setNameNp] = useState(targetUser.nameNp || "")
  const [designation, setDesignation] = useState(targetUser.designation || "")
  const [department, setDepartment] = useState(targetUser.department || "")
  const [active, setActive] = useState(targetUser.active !== false)
  const [newPassword, setNewPassword] = useState("")
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState("")
  const [msgType, setMsgType] = useState("")

  const isOfficer = targetUser.role === ROLES.OFFICER

  const handleSave = async () => {
    if (!active && targetUser.active !== false) {
      if (!confirm(tr(lang, "के तपाईं यो प्रयोगकर्तालाई निष्क्रिय गर्न चाहनुहुन्छ? उनीहरूले लगइन गर्न सक्ने छैनन्।", "Deactivate this user? They will not be able to login."))) {
        setSaving(false); return
      }
    }
    setSaving(true); setMsg("")
    try {
      const body = {}
      if (name !== targetUser.name) body.name = name
      if (nameNp !== (targetUser.nameNp || "")) body.name_np = nameNp
      if (designation !== (targetUser.designation || "")) body.designation = designation
      if (isOfficer && department !== (targetUser.department || "")) body.department = department
      if (active !== (targetUser.active !== false)) body.active = active
      if (newPassword) body.password = newPassword

      if (Object.keys(body).length === 0) { setMsg(tr(lang, "कुनै परिवर्तन गरिएन।", "No changes made.")); setMsgType("error"); setSaving(false); return }

      await apiJson(`/users/${targetUser.id}`, { token, method: "PATCH", body })
      setMsg(tr(lang, "प्रयोगकर्ता सफलतापूर्वक अपडेट गरियो!", "User updated successfully!")); setMsgType("success")
      onSaved({ ...targetUser, name, nameNp, designation, department, active })
    } catch (e) {
      setMsg(e?.message || tr(lang, "अपडेट गर्न असफल भयो।", "Failed to update.")); setMsgType("error")
    }
    setSaving(false)
  }

  return (
    <Modal title={`${tr(lang, "प्रयोगकर्ता सम्पादन", "Edit User")}: ${targetUser.id}`} onClose={onClose} width={440}>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label={tr(lang, "नाम (अंग्रेजी)", "Name (English)")} value={name} onChange={setName} />
        <Input label={tr(lang, "नाम (नेपाली)", "Name (Nepali)")} value={nameNp} onChange={setNameNp} />
        <Input label={tr(lang, "पद", "Designation")} value={designation} onChange={setDesignation} placeholder="e.g. Finance Officer" />
        {isOfficer && (
          <Select lang={lang} label={tr(lang, "विभाग", "Department")} value={department} onChange={setDepartment}
            options={DEPARTMENTS.map(d => ({ value: d.id, label: `${d.icon} ${lang === LANG.NP ? d.labelNP : d.labelEN}` }))} />
        )}
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: active ? C.green : C.crimson }}>
              {active ? tr(lang, " सक्रिय", " Active") : tr(lang, "निष्क्रिय", "Inactive")}
            </div>
            <button onClick={() => setActive(!active)}
              style={{ padding: "6px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontWeight: 600, fontSize: 12,
                background: active ? C.redBg : C.greenBg, color: active ? C.crimson : C.green, fontFamily: font.body }}>
              {active ? tr(lang, "निष्क्रिय गर्नुहोस्", "Deactivate") : tr(lang, "सक्रिय गर्नुहोस्", "Activate")}
            </button>
          </div>
          <Input label={tr(lang, "नयाँ पासवर्ड (खाली राख्दा परिवर्तन हुँदैन)", "New Password (leave blank to keep)")}
            value={newPassword} onChange={setNewPassword} type="password" placeholder={tr(lang, "नयाँ पासवर्ड लेख्नुहोस्", "Enter new password")} />
        </div>
        {msg && <div style={{ fontSize: 12, color: msgType === "success" ? C.green : C.crimson, fontWeight: 600 }}>{msg}</div>}
        <Btn onClick={handleSave} disabled={saving} style={{ justifyContent: "center" }}>
          {saving ? tr(lang, "सेभ हुँदै...", "Saving...") : tr(lang, "परिवर्तन सेभ गर्नुहोस्", "Save Changes")}
        </Btn>
      </div>
    </Modal>
  )
}

/* ─── SYSTEM ADMIN PANEL ─────────────────────────────────────────── */
function SysAdminPanel({ user, apps, token, onLogout, lang, setLang }) {
  const [tab, setTab] = useState("users")
  const [auditLogs, setAuditLogs] = useState([])
  const [editingUser, setEditingUser] = useState(null)
  const [users, setUsers] = useState(Object.values(USERS))

  useEffect(() => {
    if (!token) return
    apiJson("/audit", { token }).then(setAuditLogs).catch(() => {})
  }, [token])

  return (
    <div>
      <Topbar user={user} onLogout={onLogout} title={tr(lang, "प्रणाली प्रशासन प्यानल", "System Administration Panel")} lang={lang} setLang={setLang} />
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "24px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          <StatCard label={tr(lang, "कुल दरखास्त", "Total Applications")} value={apps.length} color={C.navyMid} />
          <StatCard label={tr(lang, "सक्रिय प्रयोगकर्ता", "Active Users")} value={Object.values(USERS).length} color={C.green} />
          <StatCard label={tr(lang, "विभाग", "Departments")} value={DEPARTMENTS.length} color={C.gold} sublabel={tr(lang, "अर्थ, सहकारी, शिक्षा", "Finance, Co-operative, Education")} />
          <StatCard label={tr(lang, "सेवा कन्फिगर", "Services Configured")} value={SERVICES.length} color="#7C3AED" />
        </div>
        <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
          {[["users", tr(lang, "प्रयोगकर्ता व्यवस्थापन", "User Management")], ["depts", tr(lang, "विभाग र सेवा", "Departments & Services")], ["audit", tr(lang, "अडिट लग", "Audit Logs")], ["config", tr(lang, "प्रणाली कन्फिग", "System Config")]].map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)}
              style={{ fontFamily: font.body, fontSize: 12, fontWeight: 600, padding: "8px 14px",
                borderRadius: 6, cursor: "pointer",
                background: tab === v ? C.navyMid : C.surface,
                color: tab === v ? "#fff" : C.textSec,
                border: tab === v ? "none" : `1px solid ${C.border}` }}>
              {l}
            </button>
          ))}
        </div>

        {tab === "users" && (
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri }}>{tr(lang, "प्रयोगकर्ता खाता", "User Accounts")} (FR-SA-001)</div>
              <Btn small onClick={() => alert(tr(lang, "वास्तविक प्रणालीमा: भूमिका र कार्यालय सहित प्रयोगकर्ता सिर्जना फारम खुल्छ।", "In production: Opens create user form with role and department assignment."))}>
                {tr(lang, "+ प्रयोगकर्ता सिर्जना", "+ Create User")}
              </Btn>
            </div>
            {users.map(u => (
              <div key={u.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0",
                borderBottom: `1px solid ${C.border}` }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: C.blueBg,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 700, color: C.blue }}>
                  {u.name.split(" ").map(n => n[0]).slice(0, 2).join("")}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: C.textMut }}>{u.nameNp} · {u.designation || (lang === LANG.NP ? trRole(u.role, lang) : u.role.toUpperCase())}</div>
                </div>
                <div style={{ fontSize: 11, color: C.textSec }}>{translateDept(u.dept, lang) || tr(lang, "प्रणाली", "System")}{u.department ? ` · ${trDept(u.department, lang)}` : ""}</div>
                <span style={{ background: C.greenBg, color: C.green, fontSize: 11, fontWeight: 700,
                  padding: "3px 8px", borderRadius: 12 }}>{tr(lang, "सक्रिय", "Active")}</span>
                <Btn small variant="ghost" onClick={() => setEditingUser(u)}>{tr(lang, "सम्पादन", "Edit")}</Btn>
              </div>
            ))}
          </Card>
        )}

        {tab === "depts" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <Card>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>
                {tr(lang, "विभाग व्यवस्थापन", "Department Management")}
              </div>
              {DEPARTMENTS.map(d => (
                <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0",
                  borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: 20 }}>{d.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{lang === LANG.NP ? d.labelNP : d.labelEN}</div>
                    <div style={{ fontSize: 11, color: C.textMut }}>
                      {tr(lang, "अधिकृत", "Officer")}: {USERS[`officer_${d.id === "co-operative" ? "coop" : d.id}`]?.name || "-"}
                    </div>
                  </div>
                  <Btn small variant="ghost" onClick={() => alert(tr(lang, "वास्तविक प्रणालीमा: विभाग सम्पादन फारम खुल्छ।", "In production: Opens department edit form."))}>{tr(lang, "सम्पादन", "Edit")}</Btn>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>
                {tr(lang, "सेवा कन्फिगरेसन", "Service Configuration")} (FR-SA-002)
              </div>
              {SERVICES.map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0",
                  borderBottom: `1px solid ${C.border}` }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{trSvc(s.id, lang)}</div>
                    <div style={{ fontSize: 11, color: C.textMut }}>
                      {tr(lang, "आवश्यक कागजात", "required docs")}: {s.docs.length} · {tr(lang, "दिन SLA", "days SLA")}: {s.days} · {tr(lang, "कार्यालय", "Dept")}: {s.dept}
                    </div>
                  </div>
                  <Btn small variant="ghost" onClick={() => alert(tr(lang, "वास्तविक प्रणालीमा: सेवा कन्फिगरेसन सम्पादक खुल्छ।", "In production: Opens service configuration editor."))}>{tr(lang, "कन्फिगर", "Configure")}</Btn>
                </div>
              ))}
            </Card>
          </div>
        )}

        {tab === "audit" && (
          <Card>
            <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 14 }}>
              {tr(lang, "अडिट लग — सूचनाको अधिकार ऐन २०६४", "Audit Logs — Right to Information Act 2064")} (FR-SA-003)
            </div>
            {auditLogs.length === 0 && <div style={{ fontSize: 13, color: C.textMut, padding: "20px 0", textAlign: "center" }}>{tr(lang, "कुनै अडिट लगहरू छैनन्।", "No audit logs yet.")}</div>}
            {auditLogs.slice(0, 50).map((e, i) => (
              <div key={e.id || i} style={{ display: "flex", gap: 12, padding: "8px 0", borderBottom: `1px solid ${C.border}`,
                alignItems: "flex-start" }}>
                <div style={{ fontFamily: font.mono, fontSize: 11, color: C.textMut, flexShrink: 0, width: 90 }}>
                  {e.timestamp ? new Date(e.timestamp).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "-"}
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: C.navyMid, fontFamily: font.mono }}>{e.app_id}</span>
                  <span style={{ fontSize: 12, color: C.textPri, fontFamily: font.body, marginLeft: 8 }}>{e.action}</span>
                  {e.new_status && <span style={{ marginLeft: 8 }}><StatusBadge status={e.new_status} small lang={lang} /></span>}
                </div>
                <div style={{ fontSize: 11, color: C.textSec, flexShrink: 0 }}>{e.actor_name}</div>
                <div style={{ fontSize: 10, color: C.textMut, flexShrink: 0, fontFamily: font.mono }}>{e.actor_role}</div>
              </div>
            ))}
          </Card>
        )}

        {tab === "config" && (
          <div style={{ display: "grid", gap: 16 }}>
            {[
              { title: tr(lang, "SMS ढाँचा (NTC गेटवे)", "SMS Templates (NTC Gateway)"), desc: tr(lang, "स्थिति सूचनाका लागि नेपाली SMS ढाँचा कन्फिगर गर्नुहोस्", "Configure Nepali SMS templates for status notifications") + " (FR-SA-004)", items: [
                { np: "आवेदन पेश सूचना", en: "Application submitted notification" },
                { np: "अधूरो कागजात सचेत", en: "Incomplete documents alert" },
                { np: "स्वीकृति सूचना", en: "Approval notification" },
                { np: "अस्वीकृति सूचना", en: "Rejection notification" }
              ] },
              { title: tr(lang, "सेवा प्रवाह समयरेखा", "Service Delivery Timelines"), desc: tr(lang, "सार्वजनिक सेवा प्रवाह ऐन २०७० अनुसार SLA समयरेखा कन्फिगर गर्नुहोस्", "Configure SLA timelines per Public Service Delivery Act 2070") + " (FR-SA-005)", items: SERVICES.map(s => ({ np: `${trSvc(s.id, LANG.NP)}: ${s.days} दिन`, en: `${trSvc(s.id, LANG.EN)}: ${s.days} days` })) },
              { title: tr(lang, "प्रणाली एकीकरण", "System Integrations"), desc: tr(lang, "बाह्य प्रणाली जडान स्थिति", "External system connectivity status"), items: [
                { np: "NID API (DoIT) — जडान [OK]", en: "NID API (DoIT) — Connected [OK]" },
                { np: "PIS (कर्मचारी सूचना प्रणाली) — जडान [mock]", en: "PIS (Employee Information System) — Connected [mock]" },
                { np: "NTC SMS गेटवे — सक्रिय [OK]", en: "NTC SMS Gateway — Active [OK]" },
                { np: "नेपाल PKI / DoIT — सक्रिय [OK]", en: "Nepal PKI / DoIT — Active [OK]" },
                { np: "GIDC होस्टिङ — प्राथमिक UP [OK]", en: "GIDC Hosting — Primary UP [OK]" },
                { np: "NepPay गेटवे — स्ट्यान्डबाइ", en: "NepPay Gateway — Standby" }
              ] },
            ].map(section => (
              <Card key={section.title}>
                <div style={{ fontWeight: 700, fontSize: 14, color: C.textPri, marginBottom: 4 }}>{section.title}</div>
                <div style={{ fontSize: 12, color: C.textSec, marginBottom: 12 }}>{section.desc}</div>
                {section.items.map((item, idx) => (
                  <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ fontSize: 12, color: C.textPri }}>{typeof item === "string" ? item : tr(lang, item.np, item.en)}</span>
                    <Btn small variant="ghost" onClick={() => alert(`${tr(lang, "कन्फिगर", "Configure")}: ${typeof item === "string" ? item : tr(lang, item.np, item.en)}`)}>{tr(lang, "सम्पादन", "Edit")}</Btn>
                  </div>
                ))}
              </Card>
            ))}
          </div>
        )}
      </div>
      {editingUser && (
        <EditUserModal user={editingUser} token={token} lang={lang}
          onClose={() => setEditingUser(null)}
          onSaved={(updated) => {
            setUsers(prev => prev.map(u => u.id === updated.id ? updated : u))
            setEditingUser(null)
          }} />
      )}
    </div>
  )
}
