export interface TradeDefinition {
  id: string;
  label: {
    en: string;
    hi: string;
    mr: string;
  };
  iconName: string;
  suggestedSkills: string[];
  dailyWageRange: string;
}

export const TRADES: TradeDefinition[] = [
  {
    id: "Mason",
    label: { en: "Mason", hi: "राजमिस्त्री / मिस्त्री", mr: "गवंडी" },
    iconName: "Hammer",
    suggestedSkills: ["Brickwork", "Plastering", "Tile Laying", "RCC Slab", "Waterproofing"],
    dailyWageRange: "₹800 – ₹1,200/day",
  },
  {
    id: "Carpenter",
    label: { en: "Carpenter", hi: "बढ़ई", mr: "सुतार" },
    iconName: "Ruler",
    suggestedSkills: ["Door Fitting", "Modular Kitchen", "Plywood Work", "Wood Polishing", "Repair"],
    dailyWageRange: "₹850 – ₹1,300/day",
  },
  {
    id: "Electrician",
    label: { en: "Electrician", hi: "इलेक्ट्रीशियन", mr: "वीजतंत्री" },
    iconName: "Zap",
    suggestedSkills: ["House Wiring", "MCB & Panel", "Inverter Setup", "Fault Diagnosis", "LED Fixtures"],
    dailyWageRange: "₹750 – ₹1,200/day",
  },
  {
    id: "Plumber",
    label: { en: "Plumber", hi: "प्लंबर", mr: "नळ कारागीर" },
    iconName: "Wrench",
    suggestedSkills: ["CPVC/UPVC Piping", "Bathroom Fittings", "Leak Repair", "Tank Installation", "Motor Pump"],
    dailyWageRange: "₹750 – ₹1,150/day",
  },
  {
    id: "Painter",
    label: { en: "Painter", hi: "पेंटर", mr: "रंगारी" },
    iconName: "PaintRoller",
    suggestedSkills: ["Interior Emulsion", "Exterior Weatherproof", "Wall Putty", "Texture Finish", "Wood Paint"],
    dailyWageRange: "₹700 – ₹1,100/day",
  },
  {
    id: "Welder",
    label: { en: "Welder", hi: "वेल्डर", mr: "वेल्डर" },
    iconName: "Flame",
    suggestedSkills: ["Arc Welding", "MS Gate & Grill", "Roofing Shed", "Railing Fabrication", "MIG Welding"],
    dailyWageRange: "₹850 – ₹1,350/day",
  },
  {
    id: "Labourer",
    label: { en: "Labourer", hi: "मजदूर / सहायक", mr: "मजूर / कामगार" },
    iconName: "HardHat",
    suggestedSkills: ["Site Loading", "Excavation", "Concrete Mixing", "Material Handling", "Site Cleanup"],
    dailyWageRange: "₹550 – ₹750/day",
  },
  {
    id: "Furniture craftsman",
    label: { en: "Furniture craftsman", hi: "फर्नीचर कारीगर", mr: "फर्निचर कारागीर" },
    iconName: "Armchair",
    suggestedSkills: ["Wardrobe Design", "Custom Bed & Sofa", "Veneer & Laminate", "Office Desk", "Restoration"],
    dailyWageRange: "₹950 – ₹1,500/day",
  },
  {
    id: "Other",
    label: { en: "Other", hi: "अन्य कौशल", mr: "इतर कौशल्य" },
    iconName: "Briefcase",
    suggestedSkills: ["General Maintenance", "AC Servicing", "Solar Installation", "Glass Work"],
    dailyWageRange: "₹650 – ₹1,100/day",
  },
];

export const WORK_TYPES = [
  { id: "daily", label: { en: "Daily Wage", hi: "दैनिक मजदूरी", mr: "रोजंदारी" } },
  { id: "contract", label: { en: "Contract / Per Sq.Ft", hi: "ठेका काम", mr: "ठेका काम" } },
  { id: "project", label: { en: "Project Based", hi: "प्रोजेक्ट आधारित", mr: "प्रकल्प आधारित" } },
  { id: "full_time", label: { en: "Full Time", hi: "पूर्णकालिक", mr: "पूर्णवेळ" } },
] as const;

export const SAFETY_AND_WAGE_TIPS = [
  {
    title: "Minimum Fair Wage Awareness",
    body: "Skilled trades in Maharashtra typically range from ₹750–₹1,400/day depending on specialization. Always agree on scope, daily/contract rate, and payment schedule before starting.",
  },
  {
    title: "Essential PPE Checklist",
    body: "Use safety helmets on construction sites, insulated gloves & testers for electrical work, welding shields for fabrication, and dust masks while sanding or mixing cement.",
  },
  {
    title: "Written Job Scope via KAAM-SETU",
    body: "Accept jobs through KAAM-SETU so budget range, duration, and completion confirmation stay recorded — building your verified work history and Trust Score.",
  },
];

