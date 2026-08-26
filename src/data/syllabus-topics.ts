// Syllabus content per class, transcribed from NECTA's approved format
// booklets. The lists are not hand-written: the FTNA 2022 "ASSESSMENT
// CONTENTS" section gives the Form I–II content and the CSEE 2022
// "EXAMINATION CONTENT" section gives the whole Form I–IV content, and the
// first list is a strict prefix of the second — so subtracting one from the
// other yields the Form III–IV content exactly as NECTA scopes it.
//
//   ftna  — content examined in Form I and Form II
//   csee  — content ADDED in Form III and Form IV
//   acsee — Form V and Form VI content (ACSEE 2019 booklet; NECTA does not
//           split it between the two years)
//
// A Form III or IV paper sitting a full national format examines the union of
// ftna and csee; a terminal or mid-term paper for those classes draws on csee
// alone. Subjects marked `recurring` revisit the same areas at greater depth
// every year, so their Form III–IV papers always draw on the union.
//
// Subjects absent from this table fall back to the subject's whole-cycle topic
// list — see docs/topic-coverage-audit.md for which ones and why.

export interface SyllabusStages {
  sfna?: string[];
  psle?: string[];
  ftna?: string[];
  csee?: string[];
  acsee?: string[];
  recurring?: boolean;
}

export const SYLLABUS_STAGES: Record<string, SyllabusStages> = {
  // 011 CIVICS
  "011": {
    ftna: [
      "Our nation",
      "Promotion of life skills",
      "Human rights",
      "Responsible citizenship",
      "Work",
      "Family life",
      "Proper behaviour and responsible decision-making",
      "Road safety education",
      "Government of Tanzania",
      "Democracy",
      "Gender",
    ],
    csee: ["Economic and social development", "Poverty", "Culture", "Globalisation"],
  },

  // 012 HISTORY
  "012": {
    ftna: [
      "Sources and importance of History",
      "Development of social and political systems",
      "Interactions among the people of Africa",
      "Socio-economic development and production in pre-colonial Africa",
      "Africa and the external world",
      "Industrial capitalism",
    ],
    csee: [
      "Evolution of man, technology and the environment",
      "Development of economic activities and their impact",
      "Establishment of colonialism",
      "Colonial administrative systems",
      "Colonial economy",
      "Colonial social services",
      "Crises in the capitalist system",
      "Nationalism and decolonisation",
      "Changes in political, social and economic policies in Africa after independence",
      "Africa in international affairs",
    ],
  },

  // 013 GEOGRAPHY
  "013": {
    ftna: [
      "The solar system",
      "Major features of the Earth's surface",
      "Weather",
      "Climate",
      "Agriculture",
      "Water management for economic development",
      "Sustainable use of forest resources",
      "Sustainable mining",
      "Manufacturing industry",
      "Sustainable use of power and energy resources",
    ],
    csee: [
      "The concept of Geography",
      "Map reading and interpretation",
      "Photograph reading and interpretation",
      "Elementary surveying and map making",
      "Introduction to research",
      "Application of statistics",
      "Tourism industry",
      "Transport",
      "Structure of the Earth",
      "Forces that affect the Earth",
      "Climate and natural regions",
      "Soil",
      "Human population",
      "Settlements",
      "Environmental issues and management",
    ],
  },

  // 014 BIBLE KNOWLEDGE
  "014": {
    ftna: [
      "Creation",
      "Life of Abraham",
      "The sons of Isaac",
      "The Hebrews in Egypt",
      "Israelites' journey through the desert",
      "Israel under the leadership of Joshua",
      "Israel under the leadership of Judges",
    ],
    csee: [
      "Old Testament",
      "The fall of man and its outcome",
      "New Testament: Gospels of Matthew and Luke",
      "General introduction: Jewish Institutions and Sects/Parties",
      "The beginning: Birth, childhood and preparation of Jesus' ministry",
      "Jesus' public ministry in Galilee",
      "Jesus' ministry from Galilee to Jerusalem",
      "Jesus in Jerusalem",
      "The death and resurrection of Jesus",
      "New Testament: Acts of the Apostles",
      "Introduction to the Book of Acts",
      "The Community in Jerusalem",
      "Witnessing in Jerusalem",
      "Witnessing in Judea and Samaria",
      "Paul's Missionary Journeys",
    ],
  },

  // 015 ELIMU YA DINI YA KIISLAMU
  "015": {
    ftna: [
      "Mtazamo wa Uislamu juu ya elimu",
      "Mtazamo wa Uislamu juu ya dini",
      "Mtazamo wa Uislamu juu ya ibada",
      "Nguzo za Uislamu",
      "Mambo ya lazima kufanyiwa maiti wa Kiislamu",
      "Qur'an",
      "Sunnah na Hadithi",
      "Historia katika Uislamu",
      "Bara Arab zama za Jahiliyyah karne ya 6 A.D",
    ],
    csee: [
      "Imani ya Kiislamu na kumjua Mwenyezi Mungu",
      "Fiqh na chimbuko la Fiqh",
      "Dini sahihi anayostahiki mwanadamu",
      "Nguzo za Imani",
      "Familia ya Kiislamu",
      "Mfumo wa jamii ya Kiislamu",
      "Haki na uadilifu katika Uislamu",
      "Dola ya Kiislamu Madinah",
      "Historia ya Uislamu baada ya kutawafu Mtume (s.a.w) hadi hivi leo",
    ],
  },

  // 016 FINE ART
  "016": {
    ftna: ["Drawing", "Painting", "Designing"],
    csee: ["Theory of Art", "Fine Arts entrepreneurship"],
  },

  // 017 MUSIC
  "017": {
    ftna: ["Rudiments of music", "Harmony", "Applied music"],
  },

  // 018 PHYSICAL EDUCATION
  "018": {
    ftna: [
      "Principles of Physical Education",
      "First Aid",
      "Safety",
      "Health-related physical fitness",
      "Performance related physical fitness",
      "Gymnastics",
      "Swimming",
      "Recreation and outdoor activities",
    ],
    csee: [
      "Ball games",
      "Track and field events",
      "Racket games",
      "Management and administration of physical activities",
    ],
  },

  // 019 THEATRE ARTS
  "019": {
    ftna: [
      "Culture",
      "Art",
      "Theatre Arts",
      "Theatre Arts practices in Tanzania",
      "World Theatre practices",
      "Performing techniques in African Theatre",
    ],
    csee: [
      "Performing techniques in selecting non-African Theatre",
      "Theatre production",
      "Theatre for social change",
      "Creation of Theatre performance",
      "Contemporary Theatre Practices",
    ],
  },

  // 021 KISWAHILI
  "021": {
    ftna: ["Ufahamu", "Sarufi"],
    csee: [
      "Utumizi wa Lugha",
      "Uandishi",
      "Maendeleo ya Kiswahili",
      "Fasihi Tanbihi Orodha ya vitabu vya Fasihi vitakavyotumika katika somo la Kiswahili ni vilivyoidhinishwa na Wizara ya Elimu Sayansi na Teknolojia",
    ],
  },

  // 022 ENGLISH LANGUAGE
  "022": {
    ftna: [
      "Giving directions and locating places",
      "Expressing opinions and feelings",
      "Expressing on-going activities",
      "Talking about one's family, giving descriptions, and talking about cultural activities",
      "Talking about past events/activities, and expressing future plans/activities",
      "Asking for services",
    ],
    csee: [
      "Writing a variety of texts, cards and messages, personal and application letters, using appropriate language content and style",
      "Reading a variety of texts, comprehension, information from the media and dictionary use",
      "Expressing personal and group routines, and likes and dislikes",
      "Using appropriate language content and style in speaking",
      "Interpreting and analysing literary works. Note: The lists of readings in literary works for this subject are those approved by the Ministry of Education, Science and Technology",
    ],
  },

  // 023 FRENCH LANGUAGE
  "023": {
    ftna: ["Talking about past events", "Expressing comparisons"],
    csee: [
      "Greetings and Saying Goodbye, Introducing yourself and others",
      "Talking about things surrounding us",
      "Expressing quantity and telling time, dates, months and years",
      "Expressing habits/routines, likes and dislikes",
      "Characterising things and people",
      "Giving permission, and orders and refusing",
      "Expressing feelings and localising places, expressing wishes and opinions",
      "Expressing suggestions and future plans",
      "Talking about seasons and weather",
      "Talking about our journeys",
      "Reading for comprehension and understanding simple texts",
      "Debates, composition writing and writing letters",
    ],
  },

  // 024 LITERATURE IN ENGLISH
  "024": {
    csee: [
      "Introduction to Literature",
      "Oral Literature",
      "Written Literature",
      "Appreciating and analysing plays",
      "Appreciating and analysing novels and short stories",
      "Appreciating and analysing poetry The List of texts for `Plays' for reference will be: The Lion and the Jewel - Soyinka, W. The Trials of Brother Jero - Soyinka, W. The Dilemma of a Ghost - Aidoo, A.A. The Government Inspector - Gogol, N. The list of `Novels' and `Short Stories' under this section will be: A Walk in the Night and Other Stories - La Guma, A. Houseboy - Oyono, F. The Old Man and the Medal - Oyono, F. The Concubine - Amadi, E. The reference for Poetry will be Selected Poems compiled by the Tanzania Institute of Education (TIE) and Growing Up with Poetry: An Anthology for Secondary Schools edited by David Rubadiri. Note: Apart from the list of readings mentioned above, subsequently the texts approved by the Ministry of Education, Science and Technology will also be used",
    ],
  },

  // 026 CHINESE LANGUAGE
  "026": {
    ftna: ["Food/Nature", "Environment and health", "Transportation/Travel and custom"],
    csee: [
      "Introducing oneself and friends",
      "Greeting and self-introduction/ Family introduction",
      "School/School life",
      "Time/Jobs",
      "Colour and size/Hobby",
      "Housing/Shopping",
      "Fashion and entertainment",
      "Introduction and recommendation",
      "City and environment",
      "Media",
    ],
  },

  // 031 PHYSICS
  "031": {
    ftna: [
      "Introduction to Physics",
      "Introduction to laboratory practice",
      "Measurement",
      "Force",
      "Archimedes' Principle and the law of flotation",
      "Structure and properties of matter",
      "Pressure",
      "Work, energy and power",
      "Light",
      "Static electricity",
      "Current electricity",
      "Magnetism",
      "Forces in equilibrium",
      "Simple machines",
      "Motion in a straight line",
      "Newton's Laws of Motion",
      "Temperature",
      "Sustainable energy sources",
    ],
    csee: [
      "Application of vectors",
      "Friction",
      "Optical instruments",
      "Thermal expansion",
      "Transfer of thermal energy",
      "Measurement of thermal energy",
      "Vapour and humidity",
      "Waves",
      "Electromagnetism",
      "Radioactivity",
      "Thermionic emission",
      "Electronics",
      "Elementary astronomy",
      "Geophysics",
      "Mechanics",
      "Heat",
      "Electricity",
    ],
  },

  // 032 CHEMISTRY
  "032": {
    ftna: [
      "Introduction to Chemistry",
      "Laboratory techniques and safety",
      "Heat sources and flames",
      "Matter",
      "Air, combustion, rusting and fire fighting",
      "Water",
      "Fuels and energy",
      "Atomic structure",
      "Periodic classification",
      "Formula, bonding and nomenclature",
    ],
    csee: [
      "The scientific procedures",
      "Oxygen and hydrogen",
      "Chemical equations",
      "Hardness of water",
      "Acids, bases and salts",
      "The mole concept and related calculations",
      "Volumetric analysis",
      "Ionic theory and electrolysis",
      "Chemical kinetics, equilibrium and energetics",
      "Extraction of metals",
      "Compounds of metals",
      "Non-metals and their compounds",
      "Organic chemistry",
      "Soil chemistry",
      "Pollution",
      "Qualitative analysis",
    ],
  },

  // 033 BIOLOGY
  "033": {
    ftna: [
      "Introduction to Biology",
      "Safety in our environment",
      "Health and immunity",
      "Cell structure and organisation",
      "Classification of living things",
      "Nutrition",
      "Balance of nature",
      "Transport of materials in living things",
      "Gaseous exchange and respiration",
    ],
    csee: [
      "Movement",
      "Co-ordination",
      "Excretion",
      "Regulation",
      "Reproduction",
      "Growth",
      "Genetics",
      "Evolution",
      "Human Immunodeficiency Virus (HIV), Acquired Immune Deficiency Syndrome (AIDS) and Sexually Transmitted Infections (STIs)",
    ],
  },

  // 034 AGRICULTURE
  "034": {
    ftna: [
      "Introduction to Agriculture",
      "Introduction to crop production",
      "Principles of crop production",
      "Crop husbandry",
      "Introduction to livestock production",
      "Introduction to soil science",
      "Mechanisation in Agriculture",
      "Factors of production",
      "Basics of farm management",
    ],
    csee: [
      "Agricultural Development in Tanzania",
      "Agro-forestry",
      "Principles of livestock production",
      "Animal husbandry",
      "Soil productivity",
      "Farm structures",
      "Agricultural marketing",
      "Contemporary issues in Agriculture",
    ],
  },

  // 035 ENGINEERING SCIENCE
  "035": {
    ftna: [
      "Introduction to Engineering Science",
      "Measurements",
      "Measuring instruments",
      "Properties of matter",
      "Linear motion",
      "Work, energy and power",
      "Friction",
      "Turning forces",
      "Fluid mechanics",
    ],
    csee: [
      "Forces",
      "Simple machines",
      "Heat",
      "Angular motion",
      "Periodic motion",
      "Projectile motion",
      "Strength of materials",
      "Light (Optics)",
      "Sound waves",
      "Electricity and magnetism",
      "Basic electronics",
      "Solar energy",
    ],
  },

  // 036 INFORMATION AND COMPUTER STUDIES
  "036": {
    ftna: [
      "Information",
      "The computer",
      "Computer software",
      "Computer handling",
      "Computer evolution",
      "Word processing",
      "Spreadsheet",
      "The internet",
    ],
    csee: [
      "Computer networks and communication",
      "Impact of ICT on the society",
      "Web development",
      "Presentation",
      "Database as information systems",
      "Desktop publishing",
      "Multimedia",
      "Management of database information systems",
    ],
  },

  // 041 BASIC MATHEMATICS
  "041": {
    ftna: [
      "Numbers",
      "Fractions",
      "Decimals and percentages",
      "Approximations",
      "Exponents and radicals",
      "Logarithms",
      "Algebra",
      "Sets",
      "Co-ordinate geometry",
      "Geometry",
      "Perimeters and areas",
      "Congruence",
      "Similarity",
      "Units",
      "Trigonometry",
      "Pythagoras theorem",
      "Quadratic equations",
      "Statistics",
    ],
    csee: [
      "Vectors",
      "Rates and variations",
      "Ratios, profit and loss",
      "Sequences and series",
      "Linear programming",
      "Three dimensional figures",
      "Circles",
      "The Earth as a sphere",
      "Accounts",
      "Matrices and transformations",
      "Probability",
      "Relations",
      "Functions",
    ],
  },

  // 042 ADDITIONAL MATHEMATICS
  "042": {
    ftna: [
      "Numbers",
      "Sets",
      "Symmetry",
      "Geometrical constructions",
      "Variations",
      "Locus",
      "Co-ordinate geometry",
      "Logic",
    ],
    csee: [
      "Equations and remainder theorem",
      "Functions",
      "Algebra",
      "Differentiation",
      "Integration",
      "Trigonometry",
      "Plan and elevations",
      "Statistics",
      "Permutations and combinations",
      "Probability",
      "Vectors",
      "Matrices and linear transformations",
    ],
  },

  // 061 COMMERCE
  "061": {
    ftna: [
      "Commerce basics",
      "Production",
      "Entrepreneurship",
      "Domestic trade",
      "Warehousing management",
      "Transportation",
    ],
    csee: [
      "Economics basics",
      "Business communication",
      "Marketing",
      "Finance",
      "International trade",
      "Taxation",
      "Insurance",
      "Business units",
      "Business management",
    ],
  },

  // 062 BOOK KEEPING
  "062": {
    ftna: [
      "Introduction to Book Keeping",
      "Books of prime entry",
      "Principle of double entry",
      "Trial balance",
      "Elementary financial statements",
      "Columnar cash books",
      "Government accounting and budgeting",
    ],
    csee: [
      "Bank reconciliation",
      "Correction of errors",
      "Adjustments",
      "Control accounts",
      "Accounting for single entry and incomplete records",
      "Accounts of non-profit making organisations",
      "Accounts for manufacturing firms",
      "Consignments",
      "Accounting for joint businesses",
      "Accounting for department stores",
      "Elements of auditing",
    ],
  },

  // 111 GENERAL STUDIES
  "111": {
    acsee: [
      "Philosophy and religion",
      "Contemporary/cross - cutting issues",
      "International affairs",
      "Democratic process and practices",
      "Science and technology in development",
      "Life skills",
    ],
  },

  // 112 HISTORY
  "112": {
    acsee: [
      "Pre-colonial African societies",
      "Africa and Europe in the 15th century",
      "People of African origin in the new world",
      "From colonialism to the First World War (1880s-1914)",
      "Colonial economy and social services after the Second World War",
      "The influence of external forces and the rise of nationalism and the struggle for independence",
      "Political and economic development in Tanzania since independence",
      "The rise of capitalism in Europe",
      "The rise of democracy in Europe",
      "Imperialism and the territorial division of the world",
      "The rise of dictatorships in Germany, Italy and Japan",
      "The rise of socialism",
      "Emergence of USA as a new capitalist superpower",
      "Threats to world peace after the Second World War",
      "Neo-colonialism and the question of underdevelopment in Third World Countries",
    ],
  },

  // 113 GEOGRAPHY
  "113": {
    acsee: [
      "Application of statistics in Geography",
      "Field research strategies",
      "Position, behaviours and structure of the earth",
      "The dynamic earth and consequence",
      "Simple survey and map making",
      "Topographic map interpretation",
      "Photograph interpretation",
      "Water masses",
      "Study of soils",
      "Space dynamics",
      "Population and development",
      "Agricultural development",
      "Livestock keeping and management",
      "Sustainable use of fuel and power",
      "Sustainable mining",
      "Sustainable use of forestry",
      "Sustainable fishing",
      "Environmental friendly tourism",
      "Manufacturing industries",
      "Transport and communication",
    ],
  },

  // 114 DIVINITY
  "114": {
    acsee: [
      "Historical Books",
      "Faith and teachings",
      "The Book of Judges (Judges 1-21)",
      "Establishment of Monarchy in Israel",
      "The earlier prophets: The prophetic mission of Elijah and Elisha (The Book of Kings)",
      "Prophetic Literature",
      "The Book of Prophet Amos (Amos 1:1-9:15)",
      "The Book of Prophet Hosea (Hosea 1:1-14:9)",
      "The Book of Prophet Isaiah � The First Isaiah (Isaiah 1:1-12:6) and The Second Book of Isaiah (Isaiah 40:1 -45: 25)",
      "The Book of Prophet Jeremiah (Jeremiah 1:1- 45:5)",
      "The Book of Prophet Ezekiel (Ezekiel 1:1- 24:27)",
      "The Book of Prophet Haggai (Haggai 1:1-2:23)",
      "The Book of Prophet Zechariah (Zechariah 1:1- 8:23)",
      "The Four Gospels",
      "The Gospel of Mathew (1:1-28:20)",
      "The Gospel of Mark (1:1-16:20)",
      "The Gospel of Luke (1:1-24:53)",
      "The Gospel of John (1:1-21:25)",
      "The Apostolic Age",
      "The Book of the Acts of the Apostles (1:1- 28:31)",
      "The Letter of St. Paul to the Romans (1:1- 16:27)",
      "The First Letter to the Corinthians (1:1-16:24)",
      "The Letter to the Galatians (1:1-6:18)",
      "The First Letter to the Thessalonians (1:1-5:5- 28)",
    ],
  },

  // 115 ISLAMIC KNOWLEDGE
  "115": {
    acsee: [
      "Qur'anic concept of education",
      "Qur'anic concept of religion",
      "Authenticity of the Qur'an",
      "Nations mentioned in the Qur'an",
      "The teachings of selected verses of the Qur'an",
      "History of the universe and mankind",
      "Evolution of Islamic State in Meccan era",
      "The Islamic State in Madina",
      "The Islamic State in the Caliphate era",
      "The History of Islam after the Caliphate era",
      "Islam in East Africa",
      "Sunnah and Hadith",
      "Belief in Allah (s.w)",
      "The purpose of life and life after death",
      "Six pillars of faith",
      "Rationale of Islam and the concept of worship",
      "The five fundamentals of Islam",
      "Islamic way of life",
      "Islamic legal science and criminal law",
      "Islamic family law",
    ],
  },

  // 121 KISWAHILI
  "121": {
    acsee: [
      "Ufahamu",
      "Matumizi ya sarufi",
      "Utumizi wa lugha",
      "Uandishi",
      "Maendeleo ya Kiswahili",
      "Tafsiri",
      "Fasihi kwa ujumla",
      "Usanifu wa maandishi",
      "Ushairi",
      "Riwaya",
      "Tamthiliya",
    ],
  },

  // 122 ENGLISH LANGUAGE
  "122": {
    acsee: [
      "Introduction to Language 5.1.2",
      "Word Formation Language Skills: (a) Listening (i) Proofreading and editing a text (ii) Public               announcements/summarising information from public announcements (iii) Idiomatic expressions, Collocations and Register (iv) Facts and opinions (b) Speaking (i) Pronunciation, stress and intonation (ii) Narrate experiences (iii) Express views/experiences/awareness on crosscutting issues (iv) Organise points of a debate (v) Present speech on selected topics (c) Reading (i) Skimming and scanning (ii) Intensive and extensive reading (iii) Connotative and denotative meaning (iv) Using APA style (v) Cite sources using quoted and paraphrased texts (d) Writing (i) Essays (ii) Note taking (iii) Official, business and personal documents (iv) Minutes, Curriculum Vitae and reports",
      "Interpretation and Translation",
      "Appreciating Literary Works",
      "Basic concepts of Literature",
      "Novels and Short Stories",
      "Plays",
      "Poetry",
      "Writing - Literary Stylistics",
      "Newspaper Articles, Posters and Advertisements",
      "Creative and Factual Writing",
      "Writing Short Stories",
      "Writing Plays",
      "Writing Poems",
    ],
  },

  // 123 FRENCH LANGUAGE
  "123": {
    acsee: [
      "Talking about different experiences (e.g. past, present)",
      "Expressing wishes",
      "Reported speech",
      "Locating places",
      "Translation",
      "Phonology",
      "Writing for various contemporary topics",
      "Making the public aware of certain calamities (e.g. H.I.V)",
      "Giving an argument (debate)",
      "Talking about the causes and consequences of natural catastrophes",
      "Analysis of various Literary works in French Language",
    ],
  },

  // 131 PHYSICS
  "131": {
    acsee: [
      "Measurement",
      "Mechanics",
      "Heat",
      "Current electricity",
      "Electronics",
      "Environmental physics",
      "Fluid dynamics",
      "Properties of matter",
      "Vibrations and waves",
      "Electrostatics",
      "Electromagnetism",
      "Atomic physics",
    ],
  },

  // 132 CHEMISTRY
  "132": {
    acsee: [
      "The atom",
      "Chemical bonding",
      "Gases",
      "Relative molecular masses in solution",
      "Selected compounds of metals",
      "Energetics",
      "Chemical equilibrium",
      "Aliphatic hydrocarbons",
      "Aromatic hydrocarbons",
      "Halogen derivatives of hydrocarbons",
      "Environmental chemistry",
      "Soil chemistry",
      "Two component liquid systems",
      "Chemical kinetics",
      "Electrochemistry",
      "Acids, bases and salts",
      "Solubility, solubility products and ionic products",
      "Periodic classification",
      "Extraction of metals",
      "Transition elements",
      "Hydroxyl compounds",
      "Amines",
      "Polymers",
      "Carbonyl compounds",
      "Carboxylic acids and derivatives",
      "Chemical analysis",
    ],
  },

  // 133 BIOLOGY
  "133": {
    acsee: [
      "Cytology",
      "Principles of classification",
      "Gaseous exchange and respiration",
      "Reproduction",
      "Nutrition",
      "Transportation",
      "Coordination",
      "Genetics",
      "Regulation (Homeostasis)",
      "Comparative studies of natural groups of organisms",
      "Ecology",
      "Growth and development",
      "Evolution",
    ],
  },

  // 134 AGRICULTURE
  "134": {
    acsee: [
      "Agricultural Engineering and Land Planning",
      "Farm power",
      "Workshop technology",
      "Farm mechanization and machinery",
      "Farm structure",
      "Introduction to irrigation",
      "Soil Science",
      "Introduction to soil science",
      "Introduction to soil chemistry",
      "Agricultural Economics",
      "Agricultural production economics",
      "Farm planning",
      "Introduction to agricultural prices",
      "Fundamentals of international trade",
      "Livestock Science and Production",
      "Introduction to animal nutrition",
      "Pasture agronomy",
      "Livestock reproduction, breeding and improvement",
      "Introduction to animal health",
      "Environmental and technological challenges in agricultural development",
      "Crop Science and Production",
      "Plant diseases",
      "Introduction to weed science",
      "Crop pests",
      "Plant breeding",
    ],
  },

  // 136 COMPUTER SCIENCE
  "136": {
    acsee: [
      "Computer basics",
      "Data representation",
      "Problem solving",
      "C++ programming",
      "Website development",
      "System development",
      "Data structure and algorithms",
      "Information system",
      "Data communication and networking",
      "Visual programming",
      "Computer security and privacy",
      "I.T environment",
    ],
  },

  // 141 BASIC APPLIED MATHEMATICS
  "141": {
    acsee: [
      "Calculating devices",
      "Functions",
      "Algebra",
      "Differentiation",
      "Integration",
      "Statistics",
      "Probability",
      "Trigonometry",
      "Exponential and logarithmic functions",
      "Matrices",
      "Linear programming",
    ],
  },

  // 142 ADVANCED MATHEMATICS
  "142": {
    acsee: [
      "Calculating devices",
      "Hyperbolic functions",
      "Linear programming",
      "Statistics",
      "Sets",
      "Functions",
      "Numerical methods",
      "Coordinate geometry I",
      "Integration",
      "Differentiation",
      "Probability",
      "Logic",
      "Vectors",
      "Complex numbers",
      "Trigonometry",
      "Algebra",
      "Differential equations",
      "Coordinate geometry II",
    ],
  },

  // 151 ECONOMICS
  "151": {
    acsee: [
      "Subject matter of economics",
      "Production",
      "Theories of demand and supply",
      "Market",
      "Theory of the firm",
      "Theory of money",
      "Trade cycle",
      "Population",
      "Employment and unemployment",
      "Privatisation",
      "Environmental economics",
      "National income",
      "Public finance",
      "Financial institutions",
      "Marketing and distribution",
      "International trade",
      "Economic integration and cooperation",
      "Economic planning",
      "Structure of the Tanzanian economy",
      "Economic growth and development",
    ],
  },

  // 152 COMMERCE
  "152": {
    acsee: [
      "The scope of commerce",
      "Production",
      "Trade",
      "Wholesale trade",
      "Retail trade",
      "Warehousing",
      "Transport and communication",
      "Insurance",
      "Advertising",
      "Banking",
      "Stock exchange",
      "Foreign trade",
      "Import trade",
      "Export trade",
      "Marketing",
      "Business units",
      "Business capital",
      "Role of government in trade",
      "Organization and management of business",
      "The business office",
      "Taxation",
      "Contract of sales",
    ],
  },

  // 153 ACCOUNTANCY
  "153": {
    acsee: [
      "The nature and context of accountancy",
      "Correction of accounting errors",
      "Reserves and provisions",
      "Depreciation and disposal of fixed assets (non-current assets)",
      "Recognition of revenue and expenses",
      "Preparation of financial statements",
      "Financial statements analysis and interpretation",
      "Investment accounts",
      "Branch accounting",
      "Partnership accounting",
      "Payroll accounting",
      "Containers accounts",
      "Stock valuation",
      "Accounting for royalties",
      "Company accounts",
      "Hire purchase accounting",
      "Cost accounting",
      "Computerized accounting",
      "Auditing",
    ],
  },

  // 155 FOOD AND HUMAN NUTRITION
  "155": {
    acsee: [
      "Food composition",
      "Nutrient requirement",
      "Food production",
      "Food storage",
      "Food processing and preservation",
      "Technology of specific products",
      "Food quality and safety",
      "Food microbiology",
      "Catering and institutional feeding",
      "Malnutrition",
      "Nutrition programme planning and intervention",
    ],
  },

  // 051 FOOD AND HUMAN NUTRITION — Form I–II content taken from the FTNA 2022
  // 050 Home Economics list, which is what the two subjects were split out of.
  // The CSEE list is the content column of NECTA's own CSEE table of
  // specifications, which covers all four years; without it a Form IV paper was
  // being set on Form II topics.
  "051": {
    ftna: [
      "The kitchen",
      "Sanitation in the house",
      "Food and nutrition",
      "Cooking food",
      "Maternal and child health",
    ],
    csee: [
      "The kitchen",
      "Food and nutrition",
      "Cooking food",
      "Malnutrition",
      "Food contamination",
      "Cereals, pulses and nuts",
      "Raising agents",
      "Vegetables and fruits",
      "Meat and fish",
      "Eggs, milk and milk products",
      "Meal planning",
      "Catering",
    ],
  },

  // 052 TEXTILES AND GARMENT CONSTRUCTION — likewise from 050 Home Economics,
  // with the CSEE list from NECTA's CSEE table of specifications.
  "052": {
    ftna: [
      "Introduction to sewing",
      "Basic sewing stitches",
      "Laundry",
      "Good manners and good grooming",
      "An ideal house",
    ],
    csee: [
      "Introduction to sewing",
      "Basic sewing stitches",
      "Seams",
      "Methods of controlling fullness",
      "Openings and fastenings",
      "Edge finishing",
      "Collars",
      "Pockets",
      "Sleeves",
      "Choice of fabrics",
      "Making a garment",
      "Introduction to textiles",
      "Economics in textiles",
    ],
  },
};

/**
 * Subjects that revisit the same areas every year rather than adding new ones,
 * so a Form IV paper draws on the whole list rather than a senior slice of it.
 * The languages work this way, and so does Music: its FTNA and CSEE tables of
 * specifications name the same three areas — rudiments, harmony and applied
 * music — with only the weighting between them changing.
 */
const RECURRING = new Set([
  "017",
  "021",
  "022",
  "023",
  "024",
  "025",
  "026",
  "121",
  "122",
  "123",
  "125",
  "126",
]);

export const stagesFor = (code: string): SyllabusStages | undefined => SYLLABUS_STAGES[code];

export const isRecurring = (code: string): boolean => RECURRING.has(code);
