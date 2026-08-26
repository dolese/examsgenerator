// Answer choices for generated multiple-choice items.
//
// Options used to be drawn from a per-family pool independently of the stem,
// which produced items that did not hang together at all: "The people most
// affected by map making were — (A) The definition given in the syllabus". A
// candidate could not answer it and a teacher could not print it.
//
// Every stem is now tagged with what it *asks for* — a period, a person, an
// instrument, a cause — and the choices come from the set for that kind. The
// generator cannot know the syllabus content behind a topic, so the choices are
// still written at one remove; but they are of the right kind, so the item reads
// as an examination question and a teacher can substitute real content into a
// shape that already works. The AI writer replaces them outright.
//
// In every set the FIRST entry is the correct one. The generator shuffles.

export type OptionKind =
  | "explanation"
  | "definition"
  | "cause"
  | "effect"
  | "period"
  | "people"
  | "place"
  | "institution"
  | "instrument"
  | "unit"
  | "order"
  | "value"
  | "notTrue"
  | "term"
  | "material"
  | "tool"
  | "procedure"
  | "precaution"
  | "document"
  | "condition"
  | "quality"
  | "action";

export const OPTION_SETS: Record<OptionKind, string[][]> = {
  explanation: [
    [
      "The explanation given in the syllabus for this topic",
      "An explanation that reverses cause and effect",
      "An explanation that applies only in special cases",
      "An explanation belonging to a different topic",
    ],
    [
      "The account supported by the evidence studied",
      "An account based on one source only",
      "An account that confuses this topic with a related one",
      "An account that has since been shown to be wrong",
    ],
  ],
  definition: [
    [
      "The definition used in this subject",
      "The everyday, non-technical meaning of the word",
      "The definition of a closely related term",
      "A description of an example rather than the term itself",
    ],
    [
      "The full meaning, including the condition attached to it",
      "The meaning without the condition attached to it",
      "The meaning of the opposite term",
      "None of the above",
    ],
  ],
  cause: [
    [
      "The factor that brought it about directly",
      "A factor present at the time but not responsible",
      "A result of it, mistaken for a cause",
      "A factor that only became important much later",
    ],
    [
      "The condition without which it could not have happened",
      "A condition that made it easier but was not necessary",
      "A condition that came after it",
      "An unrelated condition",
    ],
  ],
  effect: [
    [
      "The change that followed directly from it",
      "A change that was already under way before it",
      "A change expected but which did not occur",
      "A change belonging to a different topic",
    ],
    [
      "An effect felt immediately",
      "An effect felt only after a generation",
      "An effect on an unrelated group",
      "No effect at all",
    ],
  ],
  period: [
    [
      "The period given in the syllabus for this topic",
      "The period immediately before it",
      "The period immediately after it",
      "A period from a different part of the syllabus",
    ],
    [
      "Before independence",
      "Immediately after independence",
      "During the 1990s",
      "After the year 2010",
    ],
  ],
  people: [
    [
      "The group named in the syllabus for this topic",
      "A neighbouring group affected only indirectly",
      "A group affected in a different period",
      "Government officers alone",
    ],
    [
      "Ordinary households in the affected districts",
      "Traders in the nearest town only",
      "Officials working in Dodoma",
      "School children only",
    ],
  ],
  place: [
    [
      "The area named in the syllabus for this topic",
      "A neighbouring area with similar conditions",
      "An area where the opposite conditions apply",
      "An area outside Tanzania",
    ],
    [
      "The coastal belt",
      "The central plateau",
      "The southern highlands",
      "The Lake Victoria basin",
    ],
  ],
  institution: [
    [
      "The body established by law to handle it",
      "A body that advises but has no authority over it",
      "A body responsible for a related but different matter",
      "A private organisation with no legal mandate",
    ],
    [
      "The relevant ministry",
      "The local government authority",
      "A registered non-governmental organisation",
      "A community committee with no legal standing",
    ],
  ],
  instrument: [
    [
      "The instrument named in the syllabus for this measurement",
      "An instrument that measures a related quantity",
      "An instrument used at a different stage of the procedure",
      "An instrument that cannot measure this quantity at all",
    ],
    [
      "The instrument giving a direct reading",
      "The instrument giving a reading that must be converted",
      "The instrument used only for comparison",
      "None of the above",
    ],
  ],
  unit: [
    [
      "The SI unit for this quantity",
      "The SI unit for a related quantity",
      "A unit still in common use but not SI",
      "A unit with no dimensions",
    ],
    [
      "The base unit",
      "The derived unit",
      "A multiple one thousand times too large",
      "A multiple one thousand times too small",
    ],
  ],
  order: [
    [
      "The order given in the syllabus",
      "The same steps with the first two exchanged",
      "The same steps in reverse",
      "An order that omits one necessary step",
    ],
    [
      "Preparation, action, checking, recording",
      "Action, preparation, recording, checking",
      "Recording, action, preparation, checking",
      "Checking, recording, action, preparation",
    ],
  ],
  value: [
    [
      "The correct value",
      "The correct value with the sign reversed",
      "The value obtained before the final step",
      "The value obtained by a method that does not apply here",
    ],
    [
      "The exact value",
      "The value rounded at the wrong stage",
      "Twice the correct value",
      "Half the correct value",
    ],
  ],
  notTrue: [
    [
      "A statement that belongs to a different topic",
      "A statement given in the syllabus for this topic",
      "A statement that follows from the definition",
      "A statement supported by the example studied",
    ],
    [
      "A property this topic does not have",
      "A property stated in the syllabus",
      "A property shown by the standard example",
      "A property that follows from the others",
    ],
  ],
  term: [
    [
      "The term used in this subject",
      "A term used for the opposite idea",
      "A term used in a different subject for something similar",
      "An everyday word with no technical meaning here",
    ],
    [
      "The technical term",
      "The everyday equivalent",
      "The term for a related but distinct idea",
      "None of the above",
    ],
  ],
  material: [
    [
      "The material named in the syllabus for this purpose",
      "A material that is cheaper but unsuitable",
      "A material used at a different stage",
      "A material that would be damaged by the process",
    ],
    [
      "The material with the required property",
      "The material with the opposite property",
      "A material used only for finishing",
      "None of the above",
    ],
  ],
  tool: [
    [
      "The tool made for this operation",
      "A tool that could be used but would damage the work",
      "A tool used at a later stage",
      "A tool used for measuring rather than working",
    ],
    [
      "The correct tool, correctly sized",
      "The correct tool, wrongly sized",
      "A tool for the opposite operation",
      "None of the above",
    ],
  ],
  procedure: [
    [
      "The procedure laid down for this work",
      "A procedure that skips the preparation stage",
      "A procedure used for a different material",
      "A procedure that reverses two of the steps",
    ],
    [
      "The method that gives a repeatable result",
      "The method that is quicker but less accurate",
      "The method used only when equipment is unavailable",
      "A method that would give no result at all",
    ],
  ],
  precaution: [
    [
      "The precaution that prevents the main hazard here",
      "A precaution that belongs to a different operation",
      "A precaution that is useful but not essential",
      "A step that would make the hazard worse",
    ],
    [
      "Protect yourself before starting",
      "Protect yourself only if something goes wrong",
      "Work faster so the exposure is shorter",
      "No precaution is needed",
    ],
  ],
  document: [
    [
      "The document issued for this transaction",
      "A document issued for the opposite transaction",
      "A document issued at a later stage",
      "An internal note with no legal standing",
    ],
    [
      "The original given to the customer",
      "The copy retained by the seller",
      "The entry made in the ledger",
      "None of the above",
    ],
  ],
  condition: [
    [
      "The condition that must be present",
      "A condition that helps but is not required",
      "A condition that prevents it",
      "A condition belonging to a different process",
    ],
    [
      "It must be present throughout",
      "It must be present only at the start",
      "It must be absent throughout",
      "It makes no difference",
    ],
  ],
  quality: [
    [
      "The quality the syllabus expects to be shown",
      "A quality that looks similar but is not required",
      "A quality expected in a different context",
      "A quality that would be a fault here",
    ],
    [
      "Consistent and accurate work",
      "Quick work with minor faults",
      "Careful work that is left unfinished",
      "Work copied from another example",
    ],
  ],
  action: [
    [
      "The action that follows the rule",
      "An action that is lawful but unhelpful",
      "An action that breaks the rule",
      "An action that has nothing to do with the matter",
    ],
    [
      "Report it through the proper channel",
      "Deal with it privately and say nothing",
      "Wait until someone else raises it",
      "Ignore it as none of your concern",
    ],
  ],
};

/** Swahili renderings, keyed the same way. */
export const OPTION_SETS_SW: Record<OptionKind, string[][]> = {
  explanation: [
    [
      "Maelezo yaliyotolewa katika muhtasari kuhusu mada hii",
      "Maelezo yanayobadilisha chanzo na matokeo",
      "Maelezo yanayotumika katika mazingira maalum tu",
      "Maelezo yanayohusu mada nyingine",
    ],
    [
      "Maelezo yanayoungwa mkono na ushahidi uliosomwa",
      "Maelezo yanayotegemea chanzo kimoja tu",
      "Maelezo yanayochanganya mada hii na nyingine",
      "Maelezo ambayo yamethibitika kuwa si sahihi",
    ],
  ],
  definition: [
    [
      "Fasili inayotumika katika somo hili",
      "Maana ya kawaida isiyo ya kitaaluma",
      "Fasili ya istilahi nyingine inayokaribiana",
      "Maelezo ya mfano badala ya istilahi yenyewe",
    ],
    [
      "Maana kamili pamoja na sharti lake",
      "Maana bila sharti lake",
      "Maana ya istilahi kinyume",
      "Hakuna jibu sahihi",
    ],
  ],
  cause: [
    [
      "Kigezo kilichosababisha moja kwa moja",
      "Kigezo kilichokuwepo lakini hakikuhusika",
      "Matokeo yaliyodhaniwa kuwa chanzo",
      "Kigezo kilichoibuka baadaye sana",
    ],
    [
      "Sharti ambalo bila hilo isingetokea",
      "Sharti lililorahisisha lakini si la lazima",
      "Sharti lililokuja baada yake",
      "Sharti lisilohusiana",
    ],
  ],
  effect: [
    [
      "Mabadiliko yaliyofuatia moja kwa moja",
      "Mabadiliko yaliyokuwa yameanza kabla",
      "Mabadiliko yaliyotarajiwa lakini hayakutokea",
      "Mabadiliko yanayohusu mada nyingine",
    ],
    [
      "Athari iliyoonekana mara moja",
      "Athari iliyoonekana baada ya kizazi kimoja",
      "Athari kwa kundi lisilohusika",
      "Hakuna athari yoyote",
    ],
  ],
  period: [
    [
      "Kipindi kilichotajwa katika muhtasari kwa mada hii",
      "Kipindi kilichotangulia mara moja",
      "Kipindi kilichofuata mara moja",
      "Kipindi kutoka sehemu nyingine ya muhtasari",
    ],
    ["Kabla ya uhuru", "Mara baada ya uhuru", "Katika miaka ya 1990", "Baada ya mwaka 2010"],
  ],
  people: [
    [
      "Kundi lililotajwa katika muhtasari kwa mada hii",
      "Kundi jirani lililoathirika kwa njia isiyo ya moja kwa moja",
      "Kundi lililoathirika katika kipindi kingine",
      "Watumishi wa serikali pekee",
    ],
    [
      "Kaya za kawaida katika wilaya zilizoathirika",
      "Wafanyabiashara wa mjini pekee",
      "Maafisa walioko Dodoma",
      "Wanafunzi pekee",
    ],
  ],
  place: [
    [
      "Eneo lililotajwa katika muhtasari kwa mada hii",
      "Eneo jirani lenye hali kama hiyo",
      "Eneo lenye hali kinyume",
      "Eneo lililo nje ya Tanzania",
    ],
    ["Ukanda wa pwani", "Uwanda wa kati", "Nyanda za juu kusini", "Bonde la Ziwa Victoria"],
  ],
  institution: [
    [
      "Chombo kilichoanzishwa kisheria kushughulikia jambo hili",
      "Chombo kinachoshauri lakini hakina mamlaka",
      "Chombo kinachoshughulikia jambo lingine linalokaribiana",
      "Shirika binafsi lisilo na mamlaka ya kisheria",
    ],
    [
      "Wizara husika",
      "Mamlaka ya serikali za mitaa",
      "Shirika lisilo la kiserikali lililosajiliwa",
      "Kamati ya kijiji isiyo na hadhi ya kisheria",
    ],
  ],
  instrument: [
    [
      "Kifaa kilichotajwa katika muhtasari kwa kipimo hiki",
      "Kifaa kinachopima kiasi kinachokaribiana",
      "Kifaa kinachotumika katika hatua nyingine",
      "Kifaa kisichoweza kupima kiasi hiki",
    ],
    [
      "Kifaa kinachotoa kipimo cha moja kwa moja",
      "Kifaa kinachotoa kipimo kinachohitaji kubadilishwa",
      "Kifaa kinachotumika kulinganisha tu",
      "Hakuna jibu sahihi",
    ],
  ],
  unit: [
    [
      "Kipimo cha SI cha kiasi hiki",
      "Kipimo cha SI cha kiasi kinachokaribiana",
      "Kipimo kinachotumika sana lakini si cha SI",
      "Kipimo kisicho na vipimo",
    ],
    [
      "Kipimo cha msingi",
      "Kipimo kinachotokana na vingine",
      "Kipimo kikubwa mara elfu moja",
      "Kipimo kidogo mara elfu moja",
    ],
  ],
  order: [
    [
      "Mpangilio uliotolewa katika muhtasari",
      "Hatua zilezile na mbili za kwanza zimebadilishwa",
      "Hatua zilezile kinyumenyume",
      "Mpangilio unaoacha hatua moja ya lazima",
    ],
    [
      "Maandalizi, utekelezaji, ukaguzi, kuandika",
      "Utekelezaji, maandalizi, kuandika, ukaguzi",
      "Kuandika, utekelezaji, maandalizi, ukaguzi",
      "Ukaguzi, kuandika, utekelezaji, maandalizi",
    ],
  ],
  value: [
    [
      "Thamani sahihi",
      "Thamani sahihi yenye alama iliyobadilishwa",
      "Thamani iliyopatikana kabla ya hatua ya mwisho",
      "Thamani iliyopatikana kwa njia isiyohusika hapa",
    ],
    [
      "Thamani kamili",
      "Thamani iliyokadiriwa katika hatua isiyo sahihi",
      "Mara mbili ya thamani sahihi",
      "Nusu ya thamani sahihi",
    ],
  ],
  notTrue: [
    [
      "Kauli inayohusu mada nyingine",
      "Kauli iliyotolewa katika muhtasari kwa mada hii",
      "Kauli inayotokana na fasili",
      "Kauli inayoungwa mkono na mfano uliosomwa",
    ],
    [
      "Sifa ambayo mada hii haina",
      "Sifa iliyotajwa katika muhtasari",
      "Sifa inayooneshwa na mfano wa kawaida",
      "Sifa inayotokana na nyingine",
    ],
  ],
  term: [
    [
      "Istilahi inayotumika katika somo hili",
      "Istilahi inayotumika kwa dhana kinyume",
      "Istilahi inayotumika katika somo lingine kwa jambo linalofanana",
      "Neno la kawaida lisilo na maana ya kitaaluma hapa",
    ],
    [
      "Istilahi ya kitaaluma",
      "Neno la kawaida linalolingana nayo",
      "Istilahi ya dhana inayokaribiana lakini tofauti",
      "Hakuna jibu sahihi",
    ],
  ],
  material: [
    [
      "Malighafi iliyotajwa katika muhtasari kwa kazi hii",
      "Malighafi ya bei nafuu lakini isiyofaa",
      "Malighafi inayotumika katika hatua nyingine",
      "Malighafi ambayo ingeharibiwa na mchakato huu",
    ],
    [
      "Malighafi yenye sifa inayohitajika",
      "Malighafi yenye sifa kinyume",
      "Malighafi inayotumika kumalizia tu",
      "Hakuna jibu sahihi",
    ],
  ],
  tool: [
    [
      "Kifaa kilichotengenezwa kwa kazi hii",
      "Kifaa kinachoweza kutumika lakini kingeharibu kazi",
      "Kifaa kinachotumika katika hatua ya baadaye",
      "Kifaa cha kupimia badala ya kufanyia kazi",
    ],
    [
      "Kifaa sahihi chenye ukubwa sahihi",
      "Kifaa sahihi chenye ukubwa usio sahihi",
      "Kifaa cha kazi kinyume",
      "Hakuna jibu sahihi",
    ],
  ],
  procedure: [
    [
      "Utaratibu uliowekwa kwa kazi hii",
      "Utaratibu unaoruka hatua ya maandalizi",
      "Utaratibu unaotumika kwa malighafi nyingine",
      "Utaratibu unaobadilisha hatua mbili",
    ],
    [
      "Njia inayotoa matokeo yanayorudiwa",
      "Njia ya haraka lakini isiyo sahihi sana",
      "Njia inayotumika pale vifaa vinapokosekana",
      "Njia isingetoa matokeo yoyote",
    ],
  ],
  precaution: [
    [
      "Tahadhari inayozuia hatari kuu hapa",
      "Tahadhari inayohusu kazi nyingine",
      "Tahadhari yenye manufaa lakini si ya lazima",
      "Hatua ingeongeza hatari",
    ],
    [
      "Jikinge kabla ya kuanza",
      "Jikinge pale tu tatizo linapotokea",
      "Fanya haraka ili muda wa hatari upungue",
      "Hakuna tahadhari inayohitajika",
    ],
  ],
  document: [
    [
      "Hati inayotolewa kwa muamala huu",
      "Hati inayotolewa kwa muamala kinyume",
      "Hati inayotolewa katika hatua ya baadaye",
      "Kumbukumbu ya ndani isiyo na hadhi ya kisheria",
    ],
    [
      "Nakala halisi anayopewa mteja",
      "Nakala inayobaki kwa muuzaji",
      "Kumbukumbu iliyoandikwa katika daftari",
      "Hakuna jibu sahihi",
    ],
  ],
  condition: [
    [
      "Sharti ambalo lazima liwepo",
      "Sharti linalosaidia lakini si la lazima",
      "Sharti linalozuia",
      "Sharti linalohusu mchakato mwingine",
    ],
    [
      "Lazima liwepo muda wote",
      "Lazima liwepo mwanzoni tu",
      "Lazima lisiwepo kabisa",
      "Halina tofauti yoyote",
    ],
  ],
  quality: [
    [
      "Sifa ambayo muhtasari unatarajia ioneshwe",
      "Sifa inayofanana lakini haihitajiki",
      "Sifa inayotarajiwa katika mazingira mengine",
      "Sifa ambayo ingekuwa kasoro hapa",
    ],
    [
      "Kazi sahihi na inayolingana",
      "Kazi ya haraka yenye kasoro ndogo",
      "Kazi makini iliyoachwa bila kukamilika",
      "Kazi iliyonakiliwa kutoka mfano mwingine",
    ],
  ],
  action: [
    [
      "Kitendo kinachofuata kanuni",
      "Kitendo halali lakini kisichosaidia",
      "Kitendo kinachovunja kanuni",
      "Kitendo kisichohusiana na jambo hilo",
    ],
    [
      "Toa taarifa kupitia njia sahihi",
      "Shughulikia kwa siri bila kusema",
      "Subiri hadi mtu mwingine alizungumzie",
      "Puuza kwa kuwa halikuhusu",
    ],
  ],
};

/**
 * Guesses what a stem asks for from how it is worded. Used once, to tag the
 * stem banks; a stem may always be tagged by hand instead.
 */
export function inferOptionKind(stem: string): OptionKind {
  const s = stem.toLowerCase();
  const has = (...words: string[]) => words.some((w) => s.includes(w));

  if (has("not ", "haihusiani", "hakifundishwi", "si sahihi", "haikuwa", "sio")) return "notTrue";
  if (has("si unit", "kipimo cha si", "unit of", "unit in which", "kipimo cha")) return "unit";
  if (has("order", "sequence", "mpangilio", "hatua ya kwanza")) return "order";
  if (has("instrument", "apparatus", "kifaa", "vifaa")) return "instrument";
  if (has("tool", "zana")) return "tool";
  if (has("material", "medium", "malighafi", "nyenzo")) return "material";
  if (has("document", "hati", "debit side")) return "document";
  if (has("precaution", "safety", "first-aid", "tahadhari", "usalama")) return "precaution";
  if (has("procedure", "method", "utaratibu", "njia bora")) return "procedure";
  if (has("institution", "body", "ministry", "taasisi", "chombo", "constitution", "katiba"))
    return "institution";
  if (has("period", "kipindi", "chronological", "occasion", "remembered", "kukumbukwa"))
    return "period";
  if (has("people", "group", "community", "person", "watu", "kundi", "mtu", "official", "afisa"))
    return "people";
  if (has("place", "region", "where", "mahali", "eneo")) return "place";
  if (has("cause", "reason", "sababu", "chanzo", "led to", "responsible")) return "cause";
  if (has("result", "effect", "consequence", "athari", "matokeo", "would happen", "kingetokea"))
    return "effect";
  if (has("value", "answer", "result when", "thamani", "jibu", "calculate", "kokotoa"))
    return "value";
  if (has("term", "called", "istilahi", "neno", "word")) return "term";
  if (has("define", "best describes", "meaning", "inaeleza vizuri", "fasili", "maana"))
    return "definition";
  if (has("condition", "sharti", "necessary", "before")) return "condition";
  if (has("quality", "fault", "defect", "sifa", "kasoro")) return "quality";
  if (has("action", "shows", "practises", "kitendo", "agrees with")) return "action";
  return "explanation";
}
