export interface ParsedVoiceOnboarding {
  fullName?: string;
  occupation?: string;
  experienceYears?: number;
  city?: string;
  skills: string[];
}

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, fifteen: 15, twenty: 20,
  एक: 1, दो: 2, दोन: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, पाच: 5,
  छह: 6, सहा: 6, सात: 7, आठ: 8, नौ: 9, नऊ: 9,
  दस: 10, दहा: 10, ग्यारह: 11, अकरा: 11, बारह: 12, बारा: 12,
  पंद्रह: 15, पंधरा: 15, बीस: 20, वीस: 20,
  "१": 1, "२": 2, "३": 3, "४": 4, "५": 5,
  "६": 6, "७": 7, "८": 8, "९": 9, "१०": 10,
};

const OCCUPATION_KEYWORDS: Array<{ keywords: string[]; trade: string; defaultSkills: string[] }> = [
  {
    keywords: ["mason", "mistri", "मिस्त्री", "राजमिस्त्री", "गवंडी", "gavandi", "brick", "plaster"],
    trade: "Mason",
    defaultSkills: ["Brickwork", "Plastering"],
  },
  {
    keywords: ["electrician", "इलेक्ट्रीशियन", "वीजतंत्री", "इलेक्ट्रिशियन", "wiring", "बिजली", "वीज"],
    trade: "Electrician",
    defaultSkills: ["House Wiring", "Fault Diagnosis"],
  },
  {
    keywords: ["carpenter", "बढ़ई", "सुतार", "sutar", "wood", "लाकूड"],
    trade: "Carpenter",
    defaultSkills: ["Door Fitting", "Plywood Work"],
  },
  {
    keywords: ["plumber", "प्लंबर", "नळ", "नल", "pipe", "पाइप"],
    trade: "Plumber",
    defaultSkills: ["CPVC/UPVC Piping", "Leak Repair"],
  },
  {
    keywords: ["painter", "पेंटर", "रंगारी", "रंगकाम", "paint", "पुट्टी"],
    trade: "Painter",
    defaultSkills: ["Interior Emulsion", "Wall Putty"],
  },
  {
    keywords: ["welder", "वेल्डर", "welding", "वेल्डिंग", "fabrication", "लोहार"],
    trade: "Welder",
    defaultSkills: ["Arc Welding", "MS Gate & Grill"],
  },
  {
    keywords: ["furniture", "फर्निचर", "फर्नीचर", "wardrobe", "modular"],
    trade: "Furniture craftsman",
    defaultSkills: ["Wardrobe Design", "Veneer & Laminate"],
  },
  {
    keywords: ["labourer", "laborer", "labour", "मजदूर", "मजूर", "कामगार", "सहायक", "helper"],
    trade: "Labourer",
    defaultSkills: ["Site Loading", "Material Handling"],
  },
];

const KNOWN_CITIES: Array<{ patterns: string[]; city: string }> = [
  { patterns: ["solapur", "सोलापुर", "सोलापूर"], city: "Solapur" },
  { patterns: ["pune", "पुणे", "पुना"], city: "Pune" },
  { patterns: ["pimpri", "पिंपरी", "chinchwad", "चिंचवड"], city: "Pimpri" },
  { patterns: ["talegaon", "तळेगाव", "तलेगांव"], city: "Talegaon" },
  { patterns: ["mumbai", "मुंबई"], city: "Mumbai" },
  { patterns: ["nashik", "नाशिक", "नासिक"], city: "Nashik" },
  { patterns: ["nagpur", "नागपुर", "नागपूर"], city: "Nagpur" },
  { patterns: ["kolhapur", "कोल्हापुर", "कोल्हापूर"], city: "Kolhapur" },
  { patterns: ["satara", "सातारा", "सतारा"], city: "Satara" },
  { patterns: ["thane", "ठाणे"], city: "Thane" },
  { patterns: ["aurangabad", "औरंगाबाद", "sambhajinagar"], city: "Chhatrapati Sambhajinagar" },
  { patterns: ["delhi", "दिल्ली"], city: "Delhi" },
  { patterns: ["bengaluru", "bangalore", "बेंगलुरु"], city: "Bengaluru" },
];

export function parseVoiceTranscript(transcript: string): ParsedVoiceOnboarding {
  const clean = transcript.trim();
  const lower = clean.toLowerCase();
  const result: ParsedVoiceOnboarding = { skills: [] };

  // 1. Extract Name (English, Hindi, Marathi)
  const namePatterns = [
    /(?:my name is|i am|this is)\s+([a-z]+(?:\s+[a-z]+)?)/i,
    /(?:मेरा नाम|माझं नाव|माझे नाव)\s+([^\s।.,]+(?:\s+[^\s।.,]+)?)/i,
  ];
  for (const pattern of namePatterns) {
    const match = clean.match(pattern);
    if (match?.[1]) {
      let candidate = match[1]
        .replace(/\s+(है|आहे|हूँ|हूं|is|and|from)$/i, "")
        .trim();
      // Avoid capturing trade phrases if "I am an electrician"
      if (
        candidate &&
        !/^(an?\s+|electrician|mason|carpenter|plumber|painter|welder|labourer)/i.test(
          candidate
        )
      ) {
        candidate = candidate
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        result.fullName = candidate;
        break;
      }
    }
  }

  // 2. Extract Occupation & starter skills
  for (const item of OCCUPATION_KEYWORDS) {
    if (item.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      result.occupation = item.trade;
      result.skills = [...item.defaultSkills];
      break;
    }
  }

  // 3. Extract Experience Years
  const digitExp = clean.match(
    /(\d+)\s*(?:\+?\s*)?(?:years?|yrs?|साल|वर्ष|वर्षांचा|वर्षाचा|वर्षे)/i
  );
  if (digitExp?.[1]) {
    const num = parseInt(digitExp[1], 10);
    if (!Number.isNaN(num) && num >= 0 && num <= 70) {
      result.experienceYears = num;
    }
  } else {
    for (const [word, val] of Object.entries(NUMBER_WORDS)) {
      const wordRegex = new RegExp(
        `${word}\\s*(?:years?|yrs?|साल|वर्ष|वर्षांचा|वर्षाचा|वर्षे)`,
        "i"
      );
      if (wordRegex.test(clean)) {
        result.experienceYears = val;
        break;
      }
    }
  }

  // 4. Extract City
  for (const entry of KNOWN_CITIES) {
    if (entry.patterns.some((p) => lower.includes(p.toLowerCase()))) {
      result.city = entry.city;
      break;
    }
  }
  if (!result.city) {
    const fromMatch = clean.match(
      /(?:from|in)\s+([A-Z][a-z]+)|([^\s।.,]+?)(?:चा|ची|चे| से हूँ| से हूं| से)/
    );
    const extracted = fromMatch?.[1] || fromMatch?.[2];
    if (extracted && extracted.length >= 3) {
      result.city = extracted.trim();
    }
  }

  return result;
}

