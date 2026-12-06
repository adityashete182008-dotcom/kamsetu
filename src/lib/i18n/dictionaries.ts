import type { Language } from "@/types/database";

export interface TranslationDictionary {
  brand: {
    name: string;
    tagline: string;
    taglineHindi: string;
  };
  nav: {
    findWorkers: string;
    browseJobs: string;
    compare: string;
    dashboard: string;
    createId: string;
    login: string;
    register: string;
    logout: string;
    admin: string;
    postJob: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    searchTradePlaceholder: string;
    searchLocationPlaceholder: string;
    searchButton: string;
  };
  landing: {
    statsTitle: string;
    tradesTitle: string;
    tradesSubtitle: string;
    howItWorksTitle: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllWorkers: string;
    qrTitle: string;
    qrDesc: string;
    qrSampleAction: string;
    testimonialsTitle: string;
    testimonialsDisclaimer: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    voiceSectionTitle: string;
    voiceSectionDesc: string;
    startVoice: string;
    stopVoice: string;
    voiceListening: string;
    voiceUnsupported: string;
    recognizedLabel: string;
    fullName: string;
    phone: string;
    selectTrade: string;
    skills: string;
    skillsHint: string;
    experience: string;
    city: string;
    area: string;
    pincode: string;
    workType: string;
    availableNow: string;
    bio: string;
    saveProfile: string;
  };
  worker: {
    verified: string;
    pending: string;
    rejected: string;
    available: string;
    unavailable: string;
    yearsExp: string;
    completedJobs: string;
    trustScore: string;
    trustBreakdown: string;
    portfolio: string;
    reviews: string;
    workHistory: string;
    viewProfile: string;
    viewIdCard: string;
    downloadIdCard: string;
    printIdCard: string;
    shareWhatsapp: string;
    addToCompare: string;
    removeFromCompare: string;
  };
  jobs: {
    title: string;
    postJobTitle: string;
    jobTitleLabel: string;
    descriptionLabel: string;
    tradeLabel: string;
    skillsLabel: string;
    locationLabel: string;
    pincodeLabel: string;
    budgetMinLabel: string;
    budgetMaxLabel: string;
    durationLabel: string;
    applyNow: string;
    shortlist: string;
    hire: string;
    reject: string;
    markCompleted: string;
    leaveReview: string;
    aiMatchesTitle: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    back: string;
    noResults: string;
    submit: string;
  };
}

export const DICTIONARIES: Record<Language, TranslationDictionary> = {
  en: {
    brand: {
      name: "KAAM-SETU",
      tagline: "Har Hunar Ki Pehchaan. Har Worker Ko Kaam.",
      taglineHindi: "हर हुनर की पहचान। हर वर्कर को काम।",
    },
    nav: {
      findWorkers: "Find Workers",
      browseJobs: "Browse Jobs",
      compare: "Compare",
      dashboard: "Dashboard",
      createId: "Create Worker ID",
      login: "Log In",
      register: "Register",
      logout: "Log Out",
      admin: "Admin",
      postJob: "Post a Job",
    },
    hero: {
      badge: "Digital Trust Infrastructure for India's Workforce",
      headline: "Your Skills Deserve Recognition.",
      subheadline: "हर हुनर की पहचान। हर वर्कर को काम।",
      description:
        "Empowering masons, electricians, carpenters, plumbers, painters, and craftsmen with a verifiable Worker ID, voice-created profile, work portfolio, and QR identity card.",
      ctaPrimary: "Find Skilled Workers",
      ctaSecondary: "Create Your Worker ID",
      searchTradePlaceholder: "Select profession (e.g. Mason, Electrician)",
      searchLocationPlaceholder: "City or pincode (e.g. Pune, Solapur)",
      searchButton: "Search Workers",
    },
    landing: {
      statsTitle: "Building Verifiable Work Reputation",
      tradesTitle: "Popular Skilled Trades",
      tradesSubtitle: "Discover local tradespeople with documented work portfolios and verified identities.",
      howItWorksTitle: "How KAAM-SETU Works",
      step1Title: "1. Speak & Create Worker ID",
      step1Desc: "Workers speak in Marathi, Hindi, or English for under-2-minute onboarding and receive a unique KS-000001 ID.",
      step2Title: "2. Upload Work Portfolio & QR Card",
      step2Desc: "Add before/after project photos with AI-assisted captions and download a printable QR identity card.",
      step3Title: "3. Get Discovered & Hired Fairly",
      step3Desc: "Homeowners & contractors verify skills via QR scan, compare workers, hire transparently, and leave verified reviews.",
      featuredTitle: "Featured Skilled Workers",
      featuredSubtitle: "Real profiles from the platform directory with transparent Trust Scores.",
      viewAllWorkers: "Explore All Workers",
      qrTitle: "One QR Scan. Instant Proof of Skill.",
      qrDesc: "Every worker receives a scannable digital ID card linking directly to their verified work history, portfolio proofs, and Trust Score breakdown — replacing unverified word-of-mouth.",
      qrSampleAction: "View Sample Worker ID Card",
      testimonialsTitle: "Community Impact Stories (Demo Showcase)",
      testimonialsDisclaimer: "Note: The stories below are illustrative demo scenarios representing typical worker and homeowner journeys.",
    },
    onboarding: {
      title: "Create Your Worker Digital Identity",
      subtitle: "Speak in Marathi, Hindi, or English — or fill in your details below in under 2 minutes.",
      voiceSectionTitle: "Voice-Assisted Onboarding (Marathi / Hindi / English)",
      voiceSectionDesc: "Tap the microphone and introduce your name, city, trade, and years of experience.",
      startVoice: "Tap to Speak",
      stopVoice: "Stop Listening",
      voiceListening: "Listening... speak clearly",
      voiceUnsupported: "Voice input is not supported in this browser. Please use the quick manual form below.",
      recognizedLabel: "Recognized Speech (editable in fields below):",
      fullName: "Full Name",
      phone: "Mobile Number",
      selectTrade: "Select Your Primary Trade",
      skills: "Skills",
      skillsHint: "Tap suggested skills or add your own",
      experience: "Years of Experience",
      city: "City / Town",
      area: "Locality / Area",
      pincode: "6-Digit Pincode",
      workType: "Preferred Work Type",
      availableNow: "Available for work right now",
      bio: "Short Work Summary",
      saveProfile: "Generate My Worker ID",
    },
    worker: {
      verified: "Verified Worker",
      pending: "Verification Pending",
      rejected: "Verification Rejected",
      available: "Available Now",
      unavailable: "Currently Busy",
      yearsExp: "yrs experience",
      completedJobs: "Completed Jobs",
      trustScore: "Trust Score",
      trustBreakdown: "Transparent Trust Score Breakdown",
      portfolio: "Work Portfolio",
      reviews: "Verified Customer Reviews",
      workHistory: "Work History Timeline",
      viewProfile: "View Profile",
      viewIdCard: "View QR ID Card",
      downloadIdCard: "Download PNG Card",
      printIdCard: "Print ID Card",
      shareWhatsapp: "Share on WhatsApp",
      addToCompare: "Compare",
      removeFromCompare: "In Compare",
    },
    jobs: {
      title: "Local Job Opportunities",
      postJobTitle: "Post a Skilled Job",
      jobTitleLabel: "Job Title",
      descriptionLabel: "Work Description & Requirements",
      tradeLabel: "Required Trade",
      skillsLabel: "Required Skills (comma separated)",
      locationLabel: "City / Locality",
      pincodeLabel: "Pincode",
      budgetMinLabel: "Minimum Budget (₹)",
      budgetMaxLabel: "Maximum Budget (₹)",
      durationLabel: "Estimated Duration",
      applyNow: "Apply for This Job",
      shortlist: "Shortlist",
      hire: "Hire Worker",
      reject: "Decline",
      markCompleted: "Confirm Completion",
      leaveReview: "Submit Verified Review",
      aiMatchesTitle: "Recommended Workers (Transparent Match Score)",
    },
    common: {
      loading: "Loading...",
      save: "Save Changes",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      back: "Back",
      noResults: "No matching records found.",
      submit: "Submit",
    },
  },
  hi: {
    brand: {
      name: "काम-सेतु",
      tagline: "हर हुनर की पहचान। हर वर्कर को काम।",
      taglineHindi: "हर हुनर की पहचान। हर वर्कर को काम।",
    },
    nav: {
      findWorkers: "कारीगर खोजें",
      browseJobs: "काम देखें",
      compare: "तुलना करें",
      dashboard: "डैशबोर्ड",
      createId: "वर्कर आईडी बनाएं",
      login: "लॉग इन",
      register: "रजिस्टर करें",
      logout: "लॉग आउट",
      admin: "एडमिन",
      postJob: "काम पोस्ट करें",
    },
    hero: {
      badge: "भारत के कामगारों के लिए डिजिटल विश्वास मंच",
      headline: "आपके हुनर को मिले सही पहचान।",
      subheadline: "हर हुनर की पहचान। हर वर्कर को काम।",
      description:
        "राजमिस्त्री, इलेक्ट्रीशियन, बढ़ई, प्लंबर, पेंटर और कारीगरों को मिलता है यूनिक वर्कर आईडी, आवाज़ से प्रोफ़ाइल, काम का पोर्टफोलियो और QR पहचान पत्र।",
      ctaPrimary: "कुशल कारीगर खोजें",
      ctaSecondary: "अपना वर्कर आईडी बनाएं",
      searchTradePlaceholder: "काम चुनें (जैसे मिस्त्री, इलेक्ट्रीशियन)",
      searchLocationPlaceholder: "शहर या पिनकोड (जैसे पुणे, सोलापुर)",
      searchButton: "कारीगर खोजें",
    },
    landing: {
      statsTitle: "विश्वसनीय कार्य प्रतिष्ठा का निर्माण",
      tradesTitle: "प्रमुख कुशल व्यवसाय",
      tradesSubtitle: "प्रमाणित पहचान और काम की तस्वीरों के साथ स्थानीय कारीगर खोजें।",
      howItWorksTitle: "काम-सेतु कैसे काम करता है",
      step1Title: "1. बोलकर वर्कर आईडी बनाएं",
      step1Desc: "मराठी, हिंदी या अंग्रेजी में बोलकर 2 मिनट में प्रोफ़ाइल बनाएं और KS-000001 जैसा आईडी पाएं।",
      step2Title: "2. पोर्टफोलियो और QR कार्ड पाएं",
      step2Desc: "अपने काम की पहले/बाद की तस्वीरें अपलोड करें और प्रिंट करने योग्य QR पहचान पत्र डाउनलोड करें।",
      step3Title: "3. सीधे काम और सम्मान पाएं",
      step3Desc: "ग्राहक QR स्कैन से आपका अनुभव देखते हैं, काम देते हैं और पूरा होने पर समीक्षा लिखते हैं।",
      featuredTitle: "प्रमुख कुशल कामगार",
      featuredSubtitle: "पारदर्शी ट्रस्ट स्कोर के साथ सत्यापित कामगार प्रोफ़ाइल।",
      viewAllWorkers: "सभी कारीगर देखें",
      qrTitle: "एक QR स्कैन। हुनर का पक्का प्रमाण।",
      qrDesc: "हर कारीगर को एक QR पहचान पत्र मिलता है जो सीधे उनके काम के इतिहास, पोर्टफोलियो और ट्रस्ट स्कोर से जुड़ता है।",
      qrSampleAction: "सैंपल वर्कर आईडी कार्ड देखें",
      testimonialsTitle: "सामुदायिक प्रभाव कहानियाँ (डेमो प्रदर्शनी)",
      testimonialsDisclaimer: "नोट: नीचे दी गई कहानियाँ डेमो उदाहरण हैं।",
    },
    onboarding: {
      title: "अपनी डिजिटल वर्कर पहचान बनाएं",
      subtitle: "मराठी, हिंदी या अंग्रेजी में बोलें — या नीचे फॉर्म भरें।",
      voiceSectionTitle: "आवाज़ से आसान रजिस्ट्रेशन (मराठी / हिंदी / अंग्रेजी)",
      voiceSectionDesc: "माइक बटन दबाएं और अपना नाम, शहर, काम और अनुभव बताएं।",
      startVoice: "बोलने के लिए दबाएं",
      stopVoice: "सुनना बंद करें",
      voiceListening: "सुन रहे हैं... स्पष्ट बोलें",
      voiceUnsupported: "इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया नीचे फॉर्म भरें।",
      recognizedLabel: "पहचाना गया पाठ:",
      fullName: "पूरा नाम",
      phone: "मोबाइल नंबर",
      selectTrade: "अपना मुख्य काम चुनें",
      skills: "कौशल",
      skillsHint: "सुझाए गए कौशल चुनें या अपना जोड़ें",
      experience: "अनुभव (वर्षों में)",
      city: "शहर / कस्बा",
      area: "इलाका / मोहल्ला",
      pincode: "6 अंकों का पिनकोड",
      workType: "पसंदीदा काम का प्रकार",
      availableNow: "अभी काम के लिए उपलब्ध हूँ",
      bio: "काम का संक्षिप्त विवरण",
      saveProfile: "मेरा वर्कर आईडी बनाएं",
    },
    worker: {
      verified: "सत्यापित कारीगर",
      pending: "सत्यापन लंबित",
      rejected: "सत्यापन अस्वीकृत",
      available: "अभी उपलब्ध",
      unavailable: "व्यस्त",
      yearsExp: "साल का अनुभव",
      completedJobs: "पूरे किए गए काम",
      trustScore: "ट्रस्ट स्कोर",
      trustBreakdown: "पारदर्शी ट्रस्ट स्कोर विवरण",
      portfolio: "काम का पोर्टफोलियो",
      reviews: "ग्राहक समीक्षाएं",
      workHistory: "काम का इतिहास",
      viewProfile: "प्रोफ़ाइल देखें",
      viewIdCard: "QR आईडी कार्ड देखें",
      downloadIdCard: "PNG कार्ड डाउनलोड करें",
      printIdCard: "आईडी कार्ड प्रिंट करें",
      shareWhatsapp: "WhatsApp पर साझा करें",
      addToCompare: "तुलना",
      removeFromCompare: "तुलना में",
    },
    jobs: {
      title: "स्थानीय काम के अवसर",
      postJobTitle: "नया काम पोस्ट करें",
      jobTitleLabel: "काम का शीर्षक",
      descriptionLabel: "काम का विवरण",
      tradeLabel: "आवश्यक कारीगर",
      skillsLabel: "आवश्यक कौशल (कॉमा से अलग करें)",
      locationLabel: "शहर / इलाका",
      pincodeLabel: "पिनकोड",
      budgetMinLabel: "न्यूनतम बजट (₹)",
      budgetMaxLabel: "अधिकतम बजट (₹)",
      durationLabel: "अनुमानित समय",
      applyNow: "इस काम के लिए आवेदन करें",
      shortlist: "शॉर्टलिस्ट करें",
      hire: "काम पर रखें",
      reject: "अस्वीकार करें",
      markCompleted: "काम पूरा हुआ घोषित करें",
      leaveReview: "समीक्षा सबमिट करें",
      aiMatchesTitle: "सुझाए गए कारीगर (पारदर्शी मैच स्कोर)",
    },
    common: {
      loading: "लोड हो रहा है...",
      save: "सहेजें",
      cancel: "रद्द करें",
      delete: "हटाएं",
      edit: "संपादित करें",
      back: "वापस",
      noResults: "कोई परिणाम नहीं मिला।",
      submit: "सबमिट करें",
    },
  },
  mr: {
    brand: {
      name: "काम-सेतू",
      tagline: "हर हुनर की पहचान। हर वर्कर को काम।",
      taglineHindi: "प्रत्येक कौशल्याची ओळख. प्रत्येक कामगाराला काम.",
    },
    nav: {
      findWorkers: "कारागीर शोधा",
      browseJobs: "कामे पहा",
      compare: "तुलना करा",
      dashboard: "डॅशबोर्ड",
      createId: "वर्कर आयडी बनवा",
      login: "लॉग इन",
      register: "नोंदणी करा",
      logout: "लॉग आउट",
      admin: "अॅडमिन",
      postJob: "काम पोस्ट करा",
    },
    hero: {
      badge: "भारताच्या कामगारांसाठी डिजिटल विश्वास व्यासपीठ",
      headline: "तुमच्या कौशल्याला मिळाली खरी ओळख.",
      subheadline: "हर हुनर की पहचान। हर वर्कर को काम।",
      description:
        "गवंडी, वीजतंत्री, सुतार, नळ कारागीर, रंगारी आणि कामगारांसाठी अद्वितीय वर्कर आयडी, आवाजाद्वारे प्रोफाइल, कामाचा पोर्टफोलिओ आणि QR ओळखपत्र.",
      ctaPrimary: "कुशल कारागीर शोधा",
      ctaSecondary: "तुमचा वर्कर आयडी बनवा",
      searchTradePlaceholder: "व्यवसाय निवडा (उदा. गवंडी, वीजतंत्री)",
      searchLocationPlaceholder: "शहर किंवा पिनकोड (उदा. पुणे, सोलापूर)",
      searchButton: "कारागीर शोधा",
    },
    landing: {
      statsTitle: "विश्वासार्ह कामाची ओळख",
      tradesTitle: "लोकप्रिय कुशल व्यवसाय",
      tradesSubtitle: "कामाचे फोटो आणि सत्यापित ओळखीसह स्थानिक कारागीर शोधा.",
      howItWorksTitle: "काम-सेतू कसे कार्य करते",
      step1Title: "1. बोलून वर्कर आयडी बनवा",
      step1Desc: "मराठी, हिंदी किंवा इंग्रजीतून बोलून २ मिनिटांत प्रोफाइल बनवा आणि KS-000001 आयडी मिळवा.",
      step2Title: "2. पोर्टफोलिओ आणि QR कार्ड मिळवा",
      step2Desc: "कामाचे आधी/नंतरचे फोटो अपलोड करा आणि प्रिंट करता येणारे QR ओळखपत्र डाउनलोड करा.",
      step3Title: "3. थेट काम आणि विश्वास मिळवा",
      step3Desc: "ग्राहक QR स्कॅन करून अनुभव पाहतात, काम देतात आणि काम पूर्ण झाल्यावर रिव्ह्यू देतात.",
      featuredTitle: "निवडक कुशल कारागीर",
      featuredSubtitle: "पारदर्शक ट्रस्ट स्कोरसह सत्यापित कारागीर प्रोफाइल.",
      viewAllWorkers: "सर्व कारागीर पहा",
      qrTitle: "एक QR स्कॅन. कौशल्याचा पक्का पुरावा.",
      qrDesc: "प्रत्येक कामगाराला QR ओळखपत्र मिळते जे थेट त्यांच्या कामाचा इतिहास, पोर्टफोलिओ आणि ट्रस्ट स्कोर दाखवते.",
      qrSampleAction: "नमुना वर्कर आयडी कार्ड पहा",
      testimonialsTitle: "समुदाय प्रभाव कथा (डेमो)",
      testimonialsDisclaimer: "टीप: खालील कथा प्रातिनिधिक डेमो उदाहरणे आहेत.",
    },
    onboarding: {
      title: "तुमची डिजिटल कामगार ओळख तयार करा",
      subtitle: "मराठी, हिंदी किंवा इंग्रजीमध्ये बोला — किंवा खालील माहिती भरा.",
      voiceSectionTitle: "आवाजाद्वारे सोपी नोंदणी (मराठी / हिंदी / इंग्रजी)",
      voiceSectionDesc: "माइक बटण दाबा आणि तुमचे नाव, शहर, काम व अनुभव सांगा.",
      startVoice: "बोलण्यासाठी दाबा",
      stopVoice: "ऐकणे थांबवा",
      voiceListening: "ऐकत आहे... स्पष्ट बोला",
      voiceUnsupported: "या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही. कृपया खाली फॉर्म भरा.",
      recognizedLabel: "ओळखलेला मजकूर:",
      fullName: "पूर्ण नाव",
      phone: "मोबाईल नंबर",
      selectTrade: "तुमचा मुख्य व्यवसाय निवडा",
      skills: "कौशल्ये",
      skillsHint: "सुचवलेली कौशल्ये निवडा किंवा नवीन जोडा",
      experience: "अनुभव (वर्षे)",
      city: "शहर / गाव",
      area: "परिसर / भाग",
      pincode: "६ अंकी पिनकोड",
      workType: "कामाचा पसंतीचा प्रकार",
      availableNow: "सध्या कामासाठी उपलब्ध आहे",
      bio: "कामाची थोडक्यात माहिती",
      saveProfile: "माझा वर्कर आयडी तयार करा",
    },
    worker: {
      verified: "सत्यापित कारागीर",
      pending: "सत्यापन प्रलंबित",
      rejected: "सत्यापन नाकारले",
      available: "सध्या उपलब्ध",
      unavailable: "व्यस्त",
      yearsExp: "वर्षांचा अनुभव",
      completedJobs: "पूर्ण कामे",
      trustScore: "ट्रस्ट स्कोर",
      trustBreakdown: "पारदर्शक ट्रस्ट स्कोर तपशील",
      portfolio: "कामाचा पोर्टफोलिओ",
      reviews: "ग्राहकांचे रिव्ह्यू",
      workHistory: "कामाचा इतिहास",
      viewProfile: "प्रोफाइल पहा",
      viewIdCard: "QR आयडी कार्ड पहा",
      downloadIdCard: "PNG कार्ड डाउनलोड करा",
      printIdCard: "आयडी कार्ड प्रिंट करा",
      shareWhatsapp: "WhatsApp वर शेअर करा",
      addToCompare: "तुलना",
      removeFromCompare: "तुलनेत आहे",
    },
    jobs: {
      title: "स्थानिक कामाच्या संधी",
      postJobTitle: "नवीन काम पोस्ट करा",
      jobTitleLabel: "कामाचे शीर्षक",
      descriptionLabel: "कामाचा तपशील",
      tradeLabel: "आवश्यक कारागीर",
      skillsLabel: "आवश्यक कौशल्ये (स्वल्पविरामाने वेगळी करा)",
      locationLabel: "शहर / परिसर",
      pincodeLabel: "पिनकोड",
      budgetMinLabel: "किमान बजेट (₹)",
      budgetMaxLabel: "कमाल बजेट (₹)",
      durationLabel: "अंदाजित कालावधी",
      applyNow: "या कामासाठी अर्ज करा",
      shortlist: "शॉर्टलिस्ट करा",
      hire: "कामावर ठेवा",
      reject: "नाकारा",
      markCompleted: "काम पूर्ण झाल्याचे निश्चित करा",
      leaveReview: "रिव्ह्यू सबमिट करा",
      aiMatchesTitle: "सुचवलेले कारागीर (पारदर्शक मॅच स्कोर)",
    },
    common: {
      loading: "लोड होत आहे...",
      save: "जतन करा",
      cancel: "रद्द करा",
      delete: "हटवा",
      edit: "संपादित करा",
      back: "मागे",
      noResults: "कोणतीही माहिती सापडली नाही.",
      submit: "सबमिट करा",
    },
  },
};

