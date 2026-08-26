// NECTA's own tables of specifications, transcribed from the format booklets.
//
// Every subject format ends with a table giving the number of items each topic
// carries in the paper. Weighting the generator by these numbers is what makes
// a generated paper emphasise what the national paper emphasises — in CSEE
// Civics, Culture carries four of the twenty items while Work and Poverty carry
// one each.
//
// Extracted with `pdftotext -table`, which preserves the column alignment the
// default layout mode scrambles. Two things make the rows harder to read than
// they look, and both caused silent errors before they were understood:
//
//   * The percentage column is sometimes "5.0" and sometimes "5", so it cannot
//     be told from the item count by format. What is stable is the order — when
//     two numbers trail a row, the item count is the first of them.
//   * Subjects with a practical paper print a second table under a `/2` code.
//     Merging it into the theory table inflated every science subject.
//
// Only tables whose item counts reconcile with the total printed at the foot of
// the table are kept: a partially read table would silently under-weight
// whatever it lost, which is worse than weighting evenly. Subjects absent here
// are weighted evenly.
//
//   ftna  — FTNA Formats 2022, Form I–II papers
//   csee  — CSEE Formats 2022, Form I–IV papers
//   acsee — ACSEE Formats 2019, Form V–VI papers (counts questions, not items,
//           which serves equally well as a relative weight)
//
// A row's wording follows the specification table, which sometimes merges
// several syllabus topics into one assessed grouping ("Friction, Force and
// Pressure"). `weightsFor` in the generator spreads such a row's items across
// whichever syllabus topics it matches.

export type SpecRow = readonly [topic: string, items: number];

export interface SpecTable {
  ftna?: SpecRow[];
  csee?: SpecRow[];
  acsee?: SpecRow[];
}

export const SPEC_TABLES: Record<string, SpecTable> = {
  "012": {
    ftna: [
      ["Sources and importance of History", 2],
      ["Evolution of man, technology and environment", 3],
      ["Development of economic activities and their impact", 2],
      ["Development of social and political systems", 2],
      ["Interactions among the people of Africa Social-economic development", 1],
      ["and production in pre-colonial Africa", 2],
      ["Africa and the external world", 4],
      ["Industrial capitalism", 3],
    ],
    csee: [
      ["Sources and importance of History", 1],
      ["Evolution of man, technology, and the environment", 1],
      ["Development of economic activities and their impact", 1],
      ["Development of social and political systems", 1],
      ["Interactions among the people of Africa", 1],
      ["Socio-economic development and production in pre-colonial Africa", 1],
      ["Africa and the external world", 1],
      ["Industrial capitalism", 1],
      ["Establishment of colonialism", 1],
      ["Colonial administrative systems", 1],
      ["Colonial economy", 1],
      ["Colonial social services", 1],
      ["Crises in the capitalist system", 1],
      ["Nationalism and decolonisation", 3],
      ["Changes in political, social and economic policies in Africa after independence", 3],
      ["Africa in international affairs", 1],
    ],
  },

  "013": {
    ftna: [
      ["Concept of Geography and the solar system", 4],
      ["Major features of the earth's surface", 2],
      ["Weather and climate", 2],
      ["Map work Human activities, agriculture", 2],
      ["and water management for economic development Sustainable use of forest", 3],
      ["resources and sustainable mining", 2],
      ["Tourism industry and manufacturing industry Sustainable use of power and", 2],
      ["energy resources and transportation", 2],
    ],
    csee: [
      ["The concepts of Geography and the solar system", 2],
      ["Major features of the Earth's surface and its structure", 1],
      ["Weather, climate and natural regions", 2],
      ["Map reading and interpretation", 1],
      ["Photograph reading and interpretation", 1],
      ["Elementary surveying and map making", 1],
      ["Introduction to research and application of statistics", 1],
      ["Human activities, agriculture and water management for economic development", 1],
      ["Sustainable use of forest resources and sustainable mining", 1],
      ["Tourism industry and transport", 1],
      ["Manufacturing industry/ Sustainable use of power and energy resources", 2],
      ["Forces that affect the Earth's crust", 2],
      ["Soil", 1],
      ["Human population and settlements", 1],
      ["Environmental issues and management", 2],
    ],
  },

  "014": {
    ftna: [
      ["Creation", 2],
      ["The fall of mankind and its outcome", 3],
      ["Life of Abraham", 2],
      ["The sons of Isaac", 2],
      ["The Hebrews in Egypt", 2],
      ["Israelites' journey through the desert", 3],
      ["Israel under the leadership of Joshua", 3],
      ["Israel under the leadership of Judges", 2],
    ],
    csee: [
      ["Creation", 1],
      ["The fall and its outcome", 2],
      ["Life of Abraham", 1],
      ["The sons of Isaac", 2],
      ["The Hebrews in Egypt", 2],
      ["Israelites' journey through the desert", 3],
      ["Israel under the leadership of Joshua", 2],
      ["Israel under the leadership of Judges", 2],
      ["General introduction: Jewish institutions and sects/parties", 1],
      ["The beginning: Birth, childhood, and preparation of Jesus' ministry", 1],
      ["Jesus' public ministry in Galilee", 2],
      ["Jesus' ministry from Galilee to Jerusalem/ Introduction to the Book of Acts", 1],
      ["Jesus in Jerusalem", 2],
      ["The death and resurrection of Jesus", 1],
      ["The community in Jerusalem", 1],
      ["Witnessing in Jerusalem", 2],
      ["Witnessing in Judea and Samaria", 3],
      ["Paul's missionary journeys", 3],
    ],
  },

  "015": {
    ftna: [
      ["Mtazamo wa Uislamu juu ya elimu", 1],
      ["Mtazamo wa Uislamu juu ya dini", 1],
      ["Imani ya Kiislamu na kumjua Mwenyezi- Mungu", 1],
      ["Fiqh na mtazamo wa uislamu juu ya ibada", 1],
      ["Mambo ya lazima kufanyiwa maiti wa Kiislamu", 1],
      ["Nguzo za Uislamu", 5],
      ["Qur'an", 3],
      ["Sunnah na hadithi", 3],
      ["Historia katika uislamu", 1],
      ["Bara Arab zama za Jahiliyyah karne ya A.D", 2],
    ],
    csee: [
      ["Mtazamo wa Uislamu juu ya elimu", 1],
      ["Mtazamo wa Uislamu juu ya dini na dini sahihi anayostahiki mwanadamu", 1],
      ["Imani ya Kiislamu na kumjua Mwenyezi Mungu", 1],
      ["Fiqh, Chimbuko la Fiqh na mtazamo wa Uislamu juu ya ibada", 1],
      ["Mambo ya lazima kufanyiwa maiti wa Kiislamu", 1],
      ["Nguzo za Uislamu", 3],
      ["Qur'an", 2],
      ["Sunnah na Hadithi", 2],
      ["Historia katika Uislamu", 1],
      ["Bara Arab zama za Jahiliyyah karne ya 6 A.D", 1],
      ["Nguzo za imani", 1],
      ["Haki na uadilifu katika Uislamu", 1],
      ["Dola ya Kiislamu Madinah", 1],
      ["Familia ya Kiislamu", 1],
      ["Mfumo wa Jamii ya Kiislamu", 1],
      ["Historia ya Uislamu baada ya Kutawafu Mtume (s.a.w) hadi hivi leo", 1],
    ],
  },

  "016": {
    ftna: [
      ["Drawing", 2],
      ["Painting", 1],
      ["Designing", 1],
    ],
    csee: [
      ["Theory of Art", 1],
      ["Drawing", 7],
      ["Painting", 5],
      ["Designing", 6],
      ["Fine Art Entrepreneurship", 1],
    ],
  },

  "017": {
    ftna: [
      ["Rudiments of music", 5],
      ["Harmony", 5],
      ["Applied music", 9],
    ],
    csee: [
      ["Rudiment of music", 10],
      ["Harmony", 3],
      ["Applied music", 7],
    ],
  },

  "018": {
    ftna: [
      ["Principles of Physical Education", 1],
      ["Safety", 1],
      ["First Aid", 1],
      ["Health-related physical fitness", 1],
      ["Performance-related physical fitness", 1],
      ["Gymnastics", 1],
      ["Swimming", 2],
      ["Recreation and outdoor activities", 2],
      ["Ball games", 5],
      ["Track and field events", 4],
    ],
    csee: [
      ["Principles of physical education/ Safety/ First aid", 1],
      ["Health-related physical fitness/ Performance related physical fitness", 1],
      ["Gymnastics", 2],
      ["Swimming", 1],
      ["Recreation and outdoor activities", 2],
      ["Ball games", 5],
      ["Track and field events", 3],
      ["Racket games", 4],
      ["Management and administration of physical activities", 1],
    ],
  },

  "025": {
    ftna: [
      ["Dialogue", 1],
      ["Verbs its types and the five verbs", 3],
      ["Nouns/its types/the five nouns/Definite and indefinite/Al- mamnu'minassarf", 3],
      ["Preposition and interrogative particles", 1],
      ["Object", 1],
      ["Meaningful sentences (nominal sentences and verbal sentences)", 2],
      ["Pronouns", 1],
      ["Reading for comprehension", 1],
      ["Composition", 1],
      [
        "Inflection and uninflected words, The signs of inflection and the states of uninflected and inflection",
        3,
      ],
      ["Invalidating nouns and defective verbs", 2],
    ],
  },

  "031": {
    ftna: [
      ["Introduction to Physics and Introduction to laboratory practice", 1],
      ["Measurement", 2],
      ["Force", 1],
      ["Archimedes' Principle and Law of Flotation", 1],
      ["Structure and properties of matter", 1],
      ["Pressure", 1],
      ["Work, energy and power", 1],
      ["Light", 1],
      ["Static electricity", 1],
      ["Current electricity", 1],
      ["Magnetism", 1],
      ["Forces in equilibrium", 1],
      ["Simple machines", 2],
      ["Motion in a straight line", 1],
      ["Newton's laws of motion", 1],
      ["Temperature", 1],
      ["Sustainable energy sources", 1],
    ],
    csee: [
      ["Introduction to Physics and Introduction to laboratory practice", 1],
      ["Measurement", 1],
      ["Friction, Force and Pressure", 1],
      ["Archimedes' Principle and Law of Floatation", 1],
      ["Structure and properties of matter", 1],
      ["Work, Energy and Power", 1],
      ["Light and optical instruments", 1],
      ["Static electricity, current electricity and magnetism", 1],
      ["Forces in equilibrium", 1],
      ["Simple Machines", 1],
      ["Motion in a straight line and Newton's Laws of Motion", 1],
      ["Temperature and sustainable energy sources", 1],
      ["Application of vectors and vapour and humidity", 1],
      ["Thermal expansion", 1],
      ["Transfer of Thermal Energy and Measurement of Thermal Energy", 1],
      ["Waves", 1],
      ["Thermionic emission and radioactivity", 1],
      ["Electronics", 1],
      ["Electromagnetism", 1],
      ["Elementary Astronomy and Geophysics", 1],
    ],
  },

  "033": {
    ftna: [
      ["Introduction to Biology", 3],
      ["Safety in our environment", 1],
      ["Health and immunity", 3],
      ["Cell structure and organisation", 1],
      ["Classification of living things", 2],
      ["Nutrition", 3],
      ["Balance of nature", 1],
      ["Transport of materials in living things", 3],
      ["Gaseous exchange and respiration", 2],
    ],
    csee: [
      ["Introduction to Biology", 1],
      ["Safety in our environment", 1],
      [
        "Health and immunity/Human Immunodeficiency Virus (HIV), Acquired Immune Deficiency Syndrome (AIDS), and Sexually Transmitted Infections (STIs).",
        2,
      ],
      ["Cell structure and organisation/Balance of nature", 1],
      ["Classification of living things", 1],
      ["Nutrition", 1],
      ["Transport of materials in living things", 1],
      ["Gaseous exchange and respiration", 1],
      ["Movement", 1],
      ["Co-ordination", 2],
      ["Excretion", 1],
      ["Regulation", 1],
      ["Reproduction", 2],
      ["Growth", 1],
      ["Genetics", 2],
      ["Evolution", 1],
    ],
  },

  "034": {
    ftna: [
      ["Introduction to Agriculture", 1],
      ["Introduction to crop production", 2],
      ["Principles of crop production", 5],
      ["Crop husbandry", 1],
      ["Introduction to livestock production", 2],
      ["Introduction to soil science", 2],
      ["Mechanisation in agriculture", 3],
      ["Factors of production", 1],
      ["Basics of farm management", 2],
    ],
    csee: [
      ["Introduction to Agriculture", 1],
      ["Introduction to crop production", 1],
      ["Introduction to livestock production", 1],
      ["Mechanisation in agriculture", 1],
      ["Introduction to soil science", 1],
      ["Factors of production", 1],
      ["Basics of farm management", 1],
      ["Principles of crop production", 3],
      ["Crop husbandry", 2],
      ["Soil productivity", 1],
      ["Principles of livestock production", 1],
      ["Animal husbandry", 1],
      ["Agricultural development in Tanzania", 1],
      ["Agricultural marketing", 1],
      ["Agro-forestry", 1],
      ["Farm structures", 1],
      ["Contemporary issues in agriculture", 1],
    ],
  },

  "036": {
    ftna: [
      ["Information", 2],
      ["The computer", 3],
      ["Computer software", 1],
      ["Computer handling", 2],
      ["Computer evolution", 1],
      ["Word processing", 3],
      ["Spreadsheet", 4],
      ["Computer networks and communications", 1],
      ["The internet", 2],
    ],
  },

  "041": {
    ftna: [
      ["Numbers/fractions/decimals and percentages", 1],
      ["Units/approximations", 1],
      ["Geometry/perimeters and areas", 1],
      ["Algebra/quadratic equations", 1],
      ["Ratio, profit and loss", 1],
      ["Coordinate geometry/geometrical transformations", 1],
      ["Exponents and radicals/logarithms", 1],
      ["Congruence/similarity", 1],
      ["Pythagoras theorem/trigonometry", 1],
      ["Sets/statistics", 1],
    ],
    csee: [
      ["Numbers/Fractions, Decimals and percentages/ Approximations", 1],
      ["Exponents/Radicals/Logarithms", 1],
      ["Sets/Probability", 1],
      ["Co-ordinate geometry/Vectors", 1],
      ["Geometry/Perimeters and areas/Congruence and similarity", 1],
      ["Units/Rates and variation", 1],
      ["Ratios, profit and loss/Accounts", 1],
      ["Sequences and series", 1],
      ["Trigonometry and Pythagoras theorem", 1],
      ["Algebra/Quadratic equations", 1],
      ["Statistics/Circles", 1],
      ["Three dimensional figures/The Earth as a sphere", 1],
      ["Matrices and transformations", 1],
      ["Linear Programming /Functions/Relations", 1],
    ],
  },

  "042": {
    ftna: [
      ["Numbers", 1],
      ["Symmetry", 1],
      ["Algebra I", 1],
      ["Algebra II", 1],
      ["Geometrical constructions", 1],
      ["Coordinate geometry", 1],
      ["Variations", 1],
      ["Logic", 1],
      ["Locus", 1],
      ["Sets", 1],
    ],
    csee: [
      ["Variations", 1],
      ["Statistics", 1],
      ["Co-ordinate geometry", 1],
      ["Locus", 1],
      ["Algebra", 1],
      ["Symmetry/Plan and elevations/Geometrical construction", 1],
      ["Trigonometry", 1],
      ["Numbers", 1],
      ["Logic", 1],
      ["Sets", 1],
      ["Functions/Equations and remainder theorem", 1],
      ["Differentiation/Integration", 1],
      ["Probability/Permutations and combinations", 1],
      ["Vectors/Matrices and linear transformations", 1],
    ],
  },

  "061": {
    ftna: [
      ["Commerce basics", 2],
      ["Production", 3],
      ["Entrepreneurship", 4],
      ["Domestic trade", 3],
      ["Economic basics", 3],
      ["Warehousing management", 2],
      ["Transportation", 2],
    ],
    csee: [
      ["Commerce basics", 1],
      ["Production", 2],
      ["Entrepreneurship", 4],
      ["Domestic trade", 1],
      ["Warehousing management", 1],
      ["Economic basics", 1],
      ["Transportation", 1],
      ["Business communication", 1],
      ["Marketing", 1],
      ["Finance", 1],
      ["International trade", 1],
      ["Taxation", 2],
      ["Insurance", 1],
      ["Business units", 1],
      ["Business management", 1],
    ],
  },

  "071": {
    ftna: [
      ["Workshop orientation", 1],
      ["Building construction, science and technology and Construction workshop practice", 2],
      ["Introduction to building construction", 1],
      ["Building construction, site analysis", 1],
      ["Building materials and Workshop practice", 5],
      ["Masonry works and Workshop practice", 1],
      ["Foundation setting out and Workshop practice", 3],
      ["Wall and Workshop practice", 4],
      ["Temporary support", 1],
    ],
    csee: [
      ["Workshop orientation Introduction to building construction,", 1],
      ["Building construction, science and technology and construction practice", 1],
      ["Building construction, site analysis", 1],
      ["Building materials and Workshop practice", 1],
      ["Masonry works and Workshop practice", 1],
      ["Foundation setting out and Workshop practice", 1],
      ["Wall, Temporary support and Workshop practice", 1],
      ["Floors", 1],
      ["Roofs", 1],
      ["Stair and staircase", 1],
      ["Piping system and water supply", 1],
      ["Fireplace", 1],
      ["Beams and columns", 1],
      ["Drainage and rainwater harvesting systems", 1],
      ["Plumbing science and pumps", 1],
      ["Sanitary appliances", 1],
      ["Metal joining", 1],
      ["Cost estimate", 1],
      ["The progress chart and schedules of material", 1],
      ["Irrigation system", 1],
    ],
  },

  "072": {
    ftna: [
      ["Architectural draughting and occupational information", 1],
      ["Instruments/Equipment and materials", 2],
      ["Lettering, dimensions and scales", 3],
      ["Layout of the drawing paper or paper formatting", 1],
      ["Geometrical figures, blending of straight lines and curves", 2],
      ["Orthographic projection", 2],
      ["Points, lines and planes in space", 1],
      ["Auxiliary views", 1],
      ["Pictorial drawing", 2],
      ["Perspective drawing", 1],
    ],
    csee: [
      ["Architectural draughting and occupational information", 1],
      ["Instruments/equipment and materials", 1],
      ["Lettering, Layout of the drawing paper or paper formatting, dimensions and scales", 1],
      ["Blending of straight lines and curves and geometrical figures", 1],
      ["Orthographic projection", 1],
      ["Points, lines, and planes in space and auxiliary views", 1],
      ["Pictorial drawing and perspective drawing", 1],
      ["Residential (dwelling) house development", 1],
      ["Development of floor and foundation plan", 1],
      ["Roofs, sections, and elevations", 1],
      ["Doors and windows", 1],
      ["Stairs and staircases", 1],
      ["Electrical supply and distribution, fireplaces and flues", 1],
      ["Water supply and drainage system", 1],
      ["Building specifications, reproduction, and storage of drawings", 1],
      ["Computer Aided Draughting (CAD)", 1],
      ["Passive regulated house development", 1],
    ],
  },

  "074": {
    ftna: [
      ["Introduction to painting", 2],
      ["Workshop orientation", 2],
      ["Safety rules and management", 2],
      ["Painting materials", 3],
      ["Colour", 1],
      ["Water paints", 3],
      ["Tie and dying", 1],
      ["Spraying and spraying equipment, signwriting and stencilling", 1],
      ["Oil paint", 1],
      ["Functional requirement of paints", 1],
      ["Painting techniques", 1],
      ["Varnishes and finishes", 1],
    ],
    csee: [
      ["Introduction to Painting", 1],
      ["Safety Rules and Management", 1],
      ["Water Paints", 1],
      ["Tie and Dying", 1],
      ["Sign Writing and Stencilling", 2],
      ["Oil Paint", 1],
      ["Functional Requirement of Paints", 1],
      ["Timber", 1],
      ["Adhesives", 1],
      ["Temporary Support", 1],
      ["Doors and Windows", 1],
      ["Ceiling", 1],
      ["Painting Materials", 2],
      ["Spraying and spray equipment", 1],
      ["Furniture", 1],
      ["Truing up Wood", 1],
      ["Roofs", 1],
      ["Wooden Floors", 1],
    ],
  },

  "081": {
    ftna: [
      ["Electronics engineering occupational information", 1],
      ["Safety management and rules", 1],
      ["Drawing techniques", 2],
      ["Electronics drawing", 2],
      ["Electronics workshop/laboratory practice I & II", 2],
      ["Introduction on electricity", 1],
      ["Introduction to measurements and instrumentation", 2],
      ["Electronic components", 3],
      ["Semiconductors", 2],
      ["Semiconductor devices", 3],
    ],
  },

  "090": {
    ftna: [
      ["Introduction to science, engineering and technology", 2],
      ["Mechanical engineering jobs and occupations", 3],
      ["Workshop management and safety rules", 3],
      ["Workshop tools and equipment", 3],
      ["Engineering materials", 4],
      ["Metalwork technology", 4],
    ],
  },

  "091": {
    ftna: [
      ["Construction of geometric figures, scale and dimensioning and symbols", 2],
      ["Similar figures and drawing office tools", 1],
      ["Pictorial drawing (oblique, isometric)", 2],
      [
        "Freehand sketching and International Standard Organization (ISO) sheet layout and sketching",
        1,
      ],
      ["Intersections of cylinders", 1],
    ],
    csee: [
      ["Engineering Drawing I", 3],
      ["Engineering Drawing II", 4],
      ["Engineering Drawing III", 3],
      ["Introduction to CAD I", 2],
      ["Engineering Drawing IV", 1],
      ["Computer Aided Drafting (CAD II)", 2],
    ],
  },

  "011": {
    csee: [
      ["Our nation", 1],
      ["Promotion of life skills", 2],
      ["Human rights", 1],
      ["Responsible citizenship", 1],
      ["Work", 1],
      ["Family life", 1],
      ["Proper behaviour and responsible decision- making", 1],
      ["Road safety education", 1],
      ["Government of Tanzania", 2],
      ["Democracy", 1],
      ["Gender", 1],
      ["Economic and social development", 1],
      ["Poverty", 1],
      ["Culture", 4],
      ["Globalisation", 1],
    ],
  },

  "019": {
    csee: [
      ["Culture/Art", 1],
      ["Theatre Arts", 2],
      ["Theatre Arts in Tanzania", 2],
      ["World theatre practice", 2],
      ["Performing techniques in African theatre", 1],
      ["Performing techniques in selected Non-African theatre", 2],
      ["Theatre production", 4],
      ["Theatre for social change", 2],
      ["Creation of theatre performance", 2],
      ["Contemporary theatre practices", 2],
    ],
  },

  "021": {
    csee: [
      ["Ufahamu", 3],
      ["Sarufi", 4],
      ["Utumizi wa lugha", 1],
      ["Uandishi", 4],
      ["Maendeleo ya Kiswahili", 2],
      ["Fasihi", 6],
    ],
  },

  "022": {
    csee: [
      ["Giving directions and locating places", 1],
      ["Expressing opinions and feelings", 1],
      [
        "Writing a variety of texts, cards and messages, personal and application letters, using appropriate language, content, and style",
        4,
      ],
      [
        "Reading a variety of texts, comprehension, information from the media and Dictionary use",
        2,
      ],
      ["Expressing personal and group routines and likes and dislikes", 1],
      ["Expressing on-going activities", 2],
      ["Talking about one's family, giving descriptions and talking about cultural activities", 2],
      ["Interpreting and analysing literary works", 3],
      ["Talking about past events/activities and expressing future plans/activities", 2],
      ["Asking for services", 1],
      ["Using appropriate language content and style in speaking", 1],
    ],
  },

  "024": {
    csee: [
      ["Introduction to literature", 4],
      ["Oral literature", 4],
      ["Written literature", 4],
      ["Appreciating and analysing plays", 3],
      ["Appreciating and analysing novels and short stories", 2],
      ["Appreciating and analysing poetry", 3],
    ],
  },

  "032": {
    csee: [
      ["Introduction to Chemistry and Laboratory techniques and safety", 1],
      ["The scientific procedures and Periodic classification", 1],
      ["Matter", 2],
      ["Air, combustion, rusting, and fire fighting/Heat sources and flames", 1],
      ["Oxygen and hydrogen, water and hardness of water", 1],
      ["Fuels and energy", 1],
      ["Atomic structure", 1],
      ["Formula, bonding and nomenclature", 1],
      ["Acids, bases and salts", 1],
      ["Volumetric analysis, the mole concept and related calculations", 1],
      ["Ionic theory and electrolysis", 1],
      ["Chemical kinetics, equilibrium and energetics", 1],
      ["Chemical equations and extraction of metals", 1],
      ["Compounds of metals", 1],
      ["Non-metals and their compounds", 2],
      ["Organic chemistry", 1],
      ["Soil chemistry", 1],
      ["Pollution", 1],
    ],
  },

  "035": {
    csee: [
      ["Introduction to Engineering Science, Measurements and Measuring Instruments", 1],
      ["Forces and friction force", 1],
      ["Properties of matter", 1],
      ["Linear motion", 1],
      ["Work, energy and power", 1],
      ["Turning forces", 1],
      ["Simple machines", 1],
      ["Heat", 1],
      ["Fluid mechanics", 1],
      ["Angular motion", 1],
      ["Periodic motion", 1],
      ["Projectile motion", 1],
      ["Strength of materials", 1],
      ["Light (Optics)", 2],
      ["Sound waves", 1],
      ["Electricity and magnetism", 2],
      ["Basic electronics", 1],
      ["Solar energy", 1],
    ],
  },

  "051": {
    csee: [
      ["The Kitchen", 1],
      ["Food and Nutrition", 1],
      ["Cooking Food", 1],
      ["Malnutrition", 2],
      ["Food contamination", 1],
      ["Cereals, pulses and nuts", 2],
      ["Raising agents", 2],
      ["Vegetables and fruits", 2],
      ["Meat and Fish", 2],
      ["Eggs, milk and milk products", 2],
      ["Meal planning", 2],
      ["Catering", 2],
    ],
  },

  "052": {
    csee: [
      ["Introduction to sewing", 1],
      ["Basic sewing stitches", 2],
      ["Seams", 2],
      ["Methods of controlling fullness", 2],
      ["Opening and fastenings", 2],
      ["Edge finishing", 1],
      ["Collars", 1],
      ["Pockets", 1],
      ["Sleeves", 1],
      ["Choice of fabrics", 1],
      ["Making a garment", 2],
      ["Introduction to Textiles", 3],
      ["Economics in Textiles", 1],
    ],
  },

  "062": {
    csee: [
      ["Introduction to Book Keeping", 1],
      ["Books of prime entry", 1],
      ["Principle of double entry", 1],
      ["Trial balance", 1],
      ["Elementary financial statements", 1],
      ["Columnar cash books", 1],
      ["Bank reconciliation statements", 1],
      ["Government accounting and budgeting", 1],
      ["Correction of Book- keeping errors", 1],
      ["Adjustments", 1],
      ["Control accounts", 1],
      ["Accounting for single entry and incomplete records", 1],
      ["Accounts of non-profit making organisations", 1],
      ["Accounts for manufacturing firms", 1],
      ["Consignments", 1],
      ["Accounting for joint businesses", 1],
      ["Accounting for department stores", 1],
      ["Elements of auditing", 1],
    ],
  },

  "082": {
    csee: [
      ["Introduction to Electrical Draughting", 1],
      ["International Organisation for Standardisation (ISO) Sheet Layout and Sketching", 2],
      ["Lighting Scheme", 2],
      ["Domestic Wiring System", 2],
      ["Electrical Diagrams", 2],
      ["Simple Domestic Electrical Installation", 3],
      ["Single-phase starter", 1],
      ["Three-phase starter", 2],
      ["Wiring circuits of DOL starter motor", 2],
    ],
  },

  "083": {
    csee: [
      ["Drawing Office and International Standards Organisation (ISO)", 2],
      ["Construction of Geometric Figures", 3],
      ["Similar Figures", 3],
      ["Pictorial Drawing (Oblique and Isometric)", 3],
      ["Block and Basic Diagrams in a Circuit Development", 1],
      ["Logic Diagrams", 1],
      ["Electronic components schematic symbols", 1],
      ["Electronic Diagrams and Schematic Drawings", 3],
    ],
  },

  "087": {
    csee: [
      ["Mechanical engineering jobs and occupations", 1],
      ["Workshop management and safety rules", 1],
      ["Workshop tools and equipment", 1],
      ["Automotive engineering", 1],
      ["Automobile engine technology", 2],
      ["Automotive systems I", 2],
      ["Pneumatic and hydraulic principles", 1],
      ["Refrigeration and air conditioning", 1],
      ["Engine systems", 2],
      ["Automotive systems II", 3],
      ["Power and energy", 1],
      ["Automotive electric system", 2],
      ["Automotive auxiliary system", 1],
      ["Maintenance practice and Auto workshop practice", 1],
    ],
  },

  "088": {
    csee: [
      [
        "Introduction to science, technology and engineering/Mechanical engineering jobs and occupations,",
        1,
      ],
      ["Workshop management and safety rules", 1],
      ["Workshop tools and equipment", 1],
      ["Introduction to manufacturing and Engineering materials", 2],
      ["Metal forming and heat treatment, Introduction to manufacturing", 2],
      ["Metal forming and heat treatment", 1],
      ["Machine tools I", 2],
      ["Welding technology", 2],
      ["Foundry technology", 3],
      ["Maintenance practice", 2],
      ["Machine tools II", 3],
    ],
  },

  "111": {
    acsee: [
      ["Philosophy and religion", 1],
      ["Contemporary/Cross cutting issues", 1],
      ["Science and technology in development", 1],
      ["Democratic process and practices", 1],
      ["International affairs", 2],
      ["Life skills", 1],
    ],
  },

  "114": {
    acsee: [
      ["Faith and teachings", 1],
      ["The Book of Judges (Judges 1-21)", 1],
      ["Establishment of Monarchy in Israel", 1],
      ["The earlier prophets: The prophetic mission of Elijah and Elisha (The Book of Kings)", 1],
      [
        "The Book of Prophet Amos (Amos 1:1-9:15) and the Book of Prophet Hosea (Hosea 1:1-14:9)",
        1,
      ],
      [
        "The Book of Prophet Isaiah � The First Isaiah (Isaiah 1:1-12:6) and The Second Isaiah (Isaiah 40:1- 45:25)",
        1,
      ],
      ["The Book of Prophet Jeremiah (Jeremiah 1:1-45:5)", 1],
      ["The Book of Prophet Ezekiel (Ezekiel 1:1-24:27)", 1],
      [
        "The Book of Prophet Haggai (Haggai 1:1-2:23) and the Book of Prophet Zechariah (Zechariah 1:1- 8:23).",
        1,
      ],
    ],
  },

  "115": {
    acsee: [
      ["Qur'anic concept of education", 1],
      ["Qur'anic concept of religion", 1],
      ["Authenticity of the Qur'an", 1],
      ["Nations mentioned in the Qur'an/ Teachings of selected verses of the Qur'an", 1],
      ["Sunnah and Hadith/ The Islamic State in Caliphate era", 1],
      ["History of the universe and mankind", 1],
      ["Evolution of Islamic State - The Meccan era/ The Islamic State in Madina", 2],
      ["The history of Islam after Caliphate era/ Islam in East Africa", 1],
    ],
  },

  "122": {
    acsee: [
      ["Introduction to language", 2],
      ["Word formation", 1],
      ["Language skills", 4],
      ["Interpretation and translation", 1],
    ],
  },

  "123": {
    acsee: [
      ["Talking about different experiences (e.g. past, present)", 2],
      ["Expressing wishes", 1],
      ["Reported speech", 1],
      ["Locating places", 1],
      ["Translation", 2],
      ["Phonology", 3],
    ],
  },

  "125": {
    acsee: [
      ["Inflection and uninflected", 1],
      ["Nouns and verbs in the nominative case and in the accusative case", 1],
      ["First stem of a verb and derivative stem of a verb", 1],
      ["Nouns in the preposition and verbs in the imperative case", 1],
      ["Transitive and intransitive verbs", 1],
      ["Gerund and indeclinable", 1],
      ["Appositions", 1],
      ["Reading a variety of texts and written expressions", 1],
    ],
  },

  "131": {
    acsee: [
      ["Measurement", 1],
      ["Mechanics", 3],
      ["Heat", 2],
      ["Current electricity", 1],
      ["Electronics", 2],
      ["Environmental physics", 1],
    ],
  },

  "132": {
    acsee: [
      ["The atom", 1],
      ["Chemical bonding", 1],
      ["Gases Relative molecular masses in", 1],
      ["solution", 1],
      ["Selected compounds of metals", 1],
      ["Energetics", 1],
      ["Chemical equilibrium", 1],
      ["Aliphatic hydrocarbons Aromatic hydrocarbons/ Halogen derivatives of", 1],
      ["hydrocarbons Soil chemistry /Environmental", 1],
      ["chemistry", 1],
    ],
  },

  "133": {
    acsee: [
      ["Cytology", 2],
      ["Principles of classification", 1],
      ["Nutrition", 1],
      ["Coordination", 1],
      ["Transportation", 1],
      ["Reproduction", 2],
      ["Gaseous exchange and respiration", 2],
    ],
  },

  "134": {
    acsee: [
      ["Farm power", 1],
      ["Farm workshop/Farm structure", 1],
      ["Farm mechanization and machinery/ Introduction to irrigation", 1],
      ["Introduction to soil science", 2],
      ["Introduction to soil chemistry", 2],
      ["Agricultural production economics", 1],
      ["Introduction to agricultural prices", 1],
      ["Farm planning/Fundamentals of international trade", 1],
    ],
  },

  "136": {
    acsee: [
      ["Computer basics", 1],
      ["Data representation", 1],
      ["Problem solving/Data structure and algorithm", 1],
      ["C++ programming", 1],
      ["Web development", 1],
      ["System development/ Information systems", 1],
      ["Data communication and networking", 1],
      ["Visual programming", 1],
      ["Computer security and privacy", 1],
      ["IT environment", 1],
    ],
  },

  "141": {
    acsee: [
      ["Calculating devices", 1],
      ["Functions", 1],
      ["Algebra", 1],
      ["Differentiation", 1],
      ["Integration", 1],
      ["Statistics", 1],
      ["Probability", 1],
      ["Trigonometry", 1],
      ["Exponential and logarithmic functions", 1],
      ["Matrices/linear programming", 1],
    ],
  },

  "142": {
    acsee: [
      ["Calculating devices", 1],
      ["Hyperbolic functions", 1],
      ["Linear programming", 1],
      ["Statistics", 1],
      ["Sets", 1],
      ["Functions", 1],
      ["Numerical methods", 1],
      ["Coordinate geometry I", 1],
      ["Integration", 1],
      ["Differentiation", 1],
    ],
  },

  "151": {
    acsee: [
      ["Subject matter of economics", 1],
      ["Production", 1],
      ["Theories of demand and supply", 1],
      ["Market/Privatisation/Trade cycle", 1],
      ["Theory of the firm", 1],
      ["Theory of money", 1],
      ["Population", 1],
      ["Employment and Unemployment/Environment al economics", 1],
    ],
  },

  "152": {
    acsee: [
      ["The scope of commerce/ Trade", 1],
      ["Production", 1],
      ["Warehousing/Wholesale trade/Retail trade", 1],
      ["Transportation and Communication", 1],
      ["Insurance/Stock exchange", 1],
      ["Advertising", 1],
      ["Banking", 1],
    ],
  },

  "155": {
    acsee: [
      ["Food composition", 1],
      ["Nutrient requirement", 2],
      ["Food production", 1],
      ["Food storage", 2],
      ["Food processing and preservation", 1],
      ["Technology of specific products", 1],
      ["Food quality and safety", 1],
    ],
  },
};

export const specTableFor = (code: string): SpecTable | undefined => SPEC_TABLES[code];
