// Question stems for subjects without a curated bank. Stems are chosen by the
// subject's family (see subject-families.ts) so a Physics question asks you to
// determine and explain, a History one to account for and assess, and a trade
// one to describe a procedure and name the tools — the way NECTA actually sets
// them. Kiswahili-medium subjects get their own stems rather than translations.

import { pick, shuffle, type Rand } from "@/lib/rand";
import { OPTION_SETS, OPTION_SETS_SW } from "@/data/option-sets";
import type { StemDeck } from "@/lib/stem-deck";
import type { Subject } from "@/data/curriculum";
import {
  FAMILY_STEMS,
  familyFor,
  type FamilyStems,
  type ObjectiveStem,
  type SubjectFamily,
} from "@/data/subject-families";
import type { QPart } from "./math-bank";

/* ------------------------------------------------------------------ */
/* Kiswahili-medium stems                                              */
/* ------------------------------------------------------------------ */

const SW_GENERIC: FamilyStems = {
  objective: [
    ["Ipi kati ya zifuatazo inaeleza vizuri zaidi {t}?", "definition"],
    ["Mojawapo ya yafuatayo HAIHUSIANI na {t}. Ni ipi?", "notTrue"],
    ["Sharti muhimu zaidi kwa {t} kutokea ni", "condition"],
    ["Mpangilio sahihi wa hatua katika {t} ni", "order"],
    ["Sababu kuu ya {t} kutokea ni", "cause"],
    ["Kipi kati ya vifuatavyo KIMEOANISHWA kwa usahihi na {t}?", "term"],
    ["Mtu au taasisi inayohusika na {t} ni", "institution"],
    ["Athari ya moja kwa moja ya {t} ni", "effect"],
    ["Hatua ya kwanza katika {t} ni", "order"],
    ["Kauli ipi kati ya zifuatazo inaungwa mkono na ushahidi kuhusu {t}?", "explanation"],
    ["Kipi kingetokea endapo sharti la {t} lingeondolewa?", "effect"],
    ["Kipimo au kigezo kinachotumika katika {t} ni", "explanation"],
  ],
  short: [
    "Fafanua maana ya {t} kisha utoe mifano miwili.",
    "Taja sifa nne za {t}.",
    "Eleza kwa ufupi umuhimu wa {t} katika jamii ya Kitanzania. Toa hoja nne.",
    "Taja mambo manne yanayoathiri {t} na ueleze athari ya kila moja.",
    "Onesha tofauti kati ya aina kuu mbili za {t}.",
    "Taja hatua nne zinazofuatwa katika {t}.",
    "Eleza sababu nne zinazofanya {t} kuwa muhimu nchini Tanzania.",
    "Onesha njia nne ambazo {t} inaweza kuboreshwa katika jamii yako.",
    "Taja changamoto nne zinazohusiana na {t}.",
  ],
  structuredA: [
    "Fafanua dhana ya {t}.",
    "Taja vipengele vinne vya {t}.",
    "Eleza kanuni tatu zinazoongoza {t}.",
    "Taja matumizi mawili ya {t} katika maisha ya kila siku.",
    "Andika hatua tatu za kwanza katika {t}.",
    "Taja watu au taasisi mbili zinazohusika na {t}.",
  ],
  structuredB: [
    "Kwa mifano minne halisi kutoka Tanzania, eleza jinsi {t} inavyoathiri maisha ya kila siku.",
    "Kwa kutumia mchoro uliowekwa lebo vizuri, eleza mchakato unaohusika katika {t}.",
    "Eleza matatizo manne yanayohusiana na {t} na upendekeze suluhisho la kila moja.",
    "Kwa hoja nne, linganisha hali ilivyokuwa kabla na baada ya {t}.",
    "Eleza majukumu manne ya serikali kuhusiana na {t}.",
    "Kwa mifano minne, onesha jinsi {t} inavyoathiri vijana nchini Tanzania.",
  ],
  essay: [
    "“{T} ina nafasi muhimu katika maendeleo ya Tanzania.” Thibitisha kauli hii kwa hoja sita.",
    "Tathmini umuhimu wa {t} kwa kuzingatia mtaala ulioboreshwa wa umahiri. Toa hoja sita.",
    "Chunguza changamoto sita zinazokabili {t} nchini Tanzania na upendekeze suluhisho la kila moja.",
    "Jadili njia sita ambazo {t} inachangia maendeleo ya taifa, ukitoa mfano kwa kila moja.",
    "Eleza mambo sita yanayozorotesha {t} nchini Tanzania na upendekeze suluhisho la kila moja.",
  ],
  practical: [
    "Umepewa vifaa vinavyohusiana na {t}. Fanya zoezi ulilopewa, andika uchunguzi wako na ueleze matokeo.",
    "Andaa taarifa fupi kuhusu {t}, ukitaja lengo, hatua ulizofuata na matokeo uliyoyapata.",
  ],
  matchingCues: [
    "Dhana ya kwanza anayokutana nayo mwanafunzi katika {t}",
    "Mchakato unaoelezwa chini ya {t}",
    "Athari kuu ya {t}",
    "Neno linalotumika kwa kipimo katika {t}",
    "Sharti linalohitajika kabla {t} haijatokea",
    "Mfano wa {t} unaopatikana Tanzania",
  ],
};

const SW_STEMS: Partial<Record<SubjectFamily, FamilyStems>> = {
  language: {
    objective: [
      ["Chagua neno linalokamilisha sentensi hapo juu kwa usahihi kwa kuzingatia {t}.", "term"],
      ["Ni sentensi ipi kati ya zifuatazo iliyotumia {t} kwa usahihi?", "explanation"],
      [
        "Sehemu iliyopigiwa mstari katika sentensi hapo juu ni mfano wa {t}. Dhima yake ni",
        "explanation",
      ],
      ["Mojawapo ya yafuatayo HAIHUSIANI na {t}. Ni ipi?", "notTrue"],
      [
        "Neno lililopigiwa mstari katika sentensi hapo juu limetumika kama {t}. Maana yake ni",
        "term",
      ],
      ["Ni sentensi ipi kati ya zifuatazo ILIYOKOSEA katika matumizi ya {t}?", "explanation"],
      ["Umbo sahihi la neno lililo kwenye mabano, kwa mujibu wa {t}, ni", "term"],
      ["Katika kifungu hapo juu, mwandishi ametumia {t} kwa lengo la", "explanation"],
      [
        "Ni ipi kati ya zifuatazo ina maana inayokaribiana zaidi na usemi uliotumika katika {t}?",
        "definition",
      ],
      [
        "Alama ya uakifishaji inayohitajika katika sentensi hapo juu, kwa mujibu wa {t}, ni",
        "value",
      ],
      ["Aina ya neno iliyotumika katika {t} hapo juu ni", "term"],
    ],
    short: [
      "Soma kifungu cha habari hapo juu kisha ujibu maswali yanayofuata kuhusu {t}.",
      "Andika upya sentensi zifuatazo kwa kufuata kanuni za {t}.",
      "Eleza maana ya vifungu vinne vifuatavyo kama vilivyotumika katika {t}.",
      "Tunga sentensi nne ukitumia {t} kuonesha maana yake.",
      "Eleza kanuni nne zinazoongoza {t} ukitoa mfano kwa kila moja.",
      "Badilisha sentensi zifuatazo ziwe katika usemi wa taarifa ukizingatia {t}.",
      "Andika visawe vya maneno manne yafuatayo kama yalivyotumika katika {t}.",
      "Nyambua vitenzi vifuatavyo kwa kufuata kanuni za {t}.",
      "Taja aina nne za {t} ukitoa mfano wa kila moja.",
    ],
    structuredA: [
      "Fafanua dhana ya {t} katika taaluma ya lugha.",
      "Toa mifano minne ya {t}.",
      "Eleza kanuni tatu zinazoongoza {t}.",
      "Taja kanuni mbili zinazoongoza matumizi ya {t}.",
      "Andika mifano mitatu ya {t}.",
      "Eleza tofauti kati ya {t} na dhana inayokaribiana nayo.",
    ],
    structuredB: [
      "Andika upya aya hapo juu ukirekebisha makosa yote ya {t}.",
      "Kwa mifano minne, eleza jinsi {t} inavyobadilisha maana ya sentensi.",
      "Andika aya ya maneno themanini ukitumia {t} kwa usahihi angalau mara nne.",
      "Andika kifungu cha maneno themanini ukitumia {t} angalau mara nne.",
      "Kwa mifano minne, onesha jinsi {t} inavyoleta mkanganyiko wa maana.",
      "Sahihisha makosa yote ya {t} katika aya iliyotolewa hapo juu.",
    ],
    essay: [
      "Andika insha isiyopungua maneno 300 ukionesha matumizi sahihi ya {t}.",
      "Andika barua rasmi ya maneno 250 kuhusu jambo unalolichagua, ukizingatia {t}.",
      "“Umahiri wa {t} ni msingi wa mawasiliano bora.” Jadili kwa hoja sita.",
      "Andika insha ya maneno 300 kuhusu suala unalolichagua, ukitumia {t} kwa usahihi.",
      "Andika hotuba fupi ya maneno 250 utakayoitoa shuleni, ukizingatia kanuni za {t}.",
    ],
    practical: [
      "Sikiliza kwa makini kifungu kitakachosomwa kuhusu {t} kisha ujibu maswali yanayofuata.",
      "Soma kwa sauti kifungu ulichopewa kuhusu {t}, kisha ujibu maswali utakayoulizwa.",
    ],
    matchingCues: [
      "Istilahi inayotumika katika {t}",
      "Mfano unaobainisha {t}",
      "Kanuni inayoongoza {t}",
      "Dhima ya {t} katika sentensi",
      "Kosa linalofanyika mara kwa mara katika {t}",
      "Aina ya neno inayohusika katika {t}",
    ],
  },

  civics: {
    objective: [
      ["Ipi kati ya zifuatazo inaeleza vizuri zaidi {t}?", "definition"],
      ["Mojawapo ya yafuatayo SI wajibu unaohusiana na {t}. Ni ipi?", "value"],
      ["Sababu muhimu zaidi ya kukuza {t} katika jamii ni", "cause"],
      ["Taasisi inayohusika na masuala ya {t} ni", "institution"],
      ["Ibara ya Katiba inayohusu {t} inaeleza kuwa", "explanation"],
      ["Kitendo kipi kati ya vifuatavyo kinaonesha uelewa mzuri wa {t}?", "action"],
      ["Jamii inayopuuza {t} inaelekea kupata", "explanation"],
      ["Kipi kati ya vifuatavyo ni wajibu, na si haki, kuhusiana na {t}?", "value"],
      ["Njia bora zaidi kwa shule kukuza {t} ni", "procedure"],
      ["Ni chombo kipi ambacho ungekifuata kwanza kuhusu suala la {t}?", "institution"],
      ["Tunu ya taifa inayohusiana zaidi na {t} ni", "explanation"],
    ],
    short: [
      "Fafanua maana ya {t} na ueleze umuhimu wake miwili kwa taifa.",
      "Taja tunu nne zinazohusiana na {t}.",
      "Toa sababu nne zinazofanya {t} kukuzwa shuleni kwako.",
      "Eleza athari nne za kupuuza {t} katika jamii.",
      "Taja wajibu nne wa raia kuhusiana na {t}.",
      "Taja njia nne ambazo serikali hulinda {t}.",
      "Eleza sifa nne za raia anayezingatia {t}.",
      "Taja chanzo nne cha uvunjifu wa {t} katika jamii.",
      "Eleza majukumu manne ya familia katika kukuza {t}.",
    ],
    structuredA: [
      "Fafanua dhana ya {t}.",
      "Taja tunu tatu za taifa zinazohusiana na {t}.",
      "Taja taasisi nne zinazoshughulikia {t}.",
      "Taja haki mbili zinazohusiana na {t}.",
      "Eleza njia tatu za kukuza {t} shuleni.",
      "Taja sheria au sera mbili zinazohusu {t}.",
    ],
    structuredB: [
      "Eleza njia nne ambazo vijana wanaweza kukuza {t} katika jamii yao.",
      "Eleza changamoto nne zinazokabili {t} nchini Tanzania na upendekeze namna ya kuzitatua.",
      "Eleza faida nne ambazo taifa hupata pale raia wanapozingatia {t}.",
      "Eleza athari nne kwa umoja wa taifa pale {t} inapopuuzwa.",
      "Eleza majukumu manne ya serikali za mitaa kuhusiana na {t}.",
      "Eleza njia nne ambazo vyombo vya habari vinaweza kuimarisha {t}.",
    ],
    essay: [
      "“{T} ni msingi wa amani na umoja nchini Tanzania.” Thibitisha kauli hii kwa hoja sita.",
      "Jadili njia sita ambazo {t} huchangia utawala bora, ukitoa mfano kwa kila moja.",
      "Chunguza changamoto sita zinazokabili {t} nchini Tanzania na upendekeze suluhisho la kila moja.",
      "Jadili njia sita ambazo {t} huchangia amani na utulivu nchini Tanzania.",
      "Chunguza vikwazo sita vya {t} katika jamii yako na upendekeze suluhisho la kila kimoja.",
    ],
    practical: [
      "Andaa mpango mfupi wa jamii kuhusu {t}. Taja lengo, shughuli, wahusika na namna ya kupima mafanikio.",
      "Andaa mpango wa kampeni fupi shuleni kuhusu {t}, ukitaja lengo, hadhira na namna ya kupima mafanikio.",
    ],
    matchingCues: [
      "Taasisi inayohusika na {t}",
      "Tunu ya taifa inayohusiana na {t}",
      "Haki inayohusiana na {t}",
      "Wajibu unaotokana na {t}",
      "Athari ya kupuuza {t}",
      "Mfano wa {t} nchini Tanzania",
    ],
  },

  humanities: {
    objective: [
      ["Ipi kati ya zifuatazo inaeleza vizuri zaidi {t}?", "definition"],
      ["Mojawapo ya yafuatayo HAIKUWA sifa ya {t}. Ni ipi?", "notTrue"],
      ["Sababu kuu ya mabadiliko yaliyoelezwa chini ya {t} ilikuwa", "cause"],
      ["Chanzo cha taarifa kinachotumika kuchunguza {t} ni", "cause"],
      ["Kipindi ambacho {t} kilitokea ni", "period"],
      ["Kipi kati ya vifuatavyo kilikuwa matokeo ya moja kwa moja ya {t}?", "effect"],
      ["Picha au kifungu hapo juu kinaonesha {t}. Kinadhihirisha kuwa", "explanation"],
      ["Watu walioathirika zaidi na {t} walikuwa", "people"],
      ["Kauli ipi kati ya zifuatazo inaungwa mkono na ushahidi kuhusu {t}?", "explanation"],
      ["Mpangilio sahihi wa matukio ya {t} kwa kufuata wakati ni", "order"],
      ["Shughuli kuu ya jamii iliyoelezwa chini ya {t} ilikuwa", "explanation"],
      ["Eneo ambalo {t} inajitokeza zaidi ni", "place"],
    ],
    short: [
      "Fafanua maana ya {t} na utoe mifano miwili kutoka Tanzania.",
      "Taja sifa nne za {t}.",
      "Toa sababu nne za kuibuka kwa {t}.",
      "Eleza athari nne za {t} kwa wananchi wa Tanzania.",
      "Taja vyanzo vinne vya taarifa vinavyotumika kuchunguza {t}.",
      "Taja hatua nne zilizochukuliwa na serikali kuhusiana na {t}.",
      "Eleza njia nne ambazo {t} bado inaonekana Tanzania leo.",
      "Taja tofauti nne kati ya mitazamo miwili kuhusu {t}.",
      "Eleza changamoto nne zinazowakabili watafiti wanaochunguza {t}.",
    ],
    structuredA: [
      "Fafanua dhana ya {t}.",
      "Taja sifa nne zinazohusiana na {t}.",
      "Taja vyanzo vitatu vya ushahidi kuhusu {t}.",
      "Taja kipindi ambacho {t} kilitokea.",
      "Taja watu au makundi matatu yanayohusiana na {t}.",
      "Toa sababu mbili zinazofanya {t} kusomwa leo.",
    ],
    structuredB: [
      "Eleza njia nne ambazo {t} iliathiri maisha ya kijamii na kiuchumi ya watu.",
      "Kwa kutumia ramani au mchoro hapo juu, eleza mtawanyiko wa {t} na utoe sababu zake.",
      "Eleza mabadiliko yaliyotokea katika {t} kwa hoja nne.",
      "Linganisha hali ilivyokuwa kabla na baada ya {t}, ukitoa hoja nne.",
      "Eleza mambo manne yaliyowezesha {t} kutokea.",
      "Tathmini athari nne za kudumu za {t} kwa Tanzania ya leo.",
    ],
    essay: [
      "“{T} iliathiri historia ya Tanzania kuliko jambo lingine lolote.” Thibitisha kwa hoja sita.",
      "Tathmini mchango wa {t} katika maendeleo ya Tanzania kwa hoja sita.",
      "Chunguza sababu sita zilizosababisha {t} na uoneshe athari ya kila moja.",
      "Eleza njia sita ambazo {t} iliathiri maendeleo ya Afrika Mashariki.",
      "“{T} ilileta matatizo zaidi kuliko faida.” Jadili kauli hii kwa hoja sita.",
    ],
    practical: [
      "Chunguza ramani uliyopewa inayohusu {t} kisha ujibu maswali kuhusu kipimo, mwelekeo, muinuko na shughuli za binadamu.",
      "Kwa kutumia takwimu ulizopewa kuhusu {t}, chora mchoro unaohitajika kisha ufafanue kinachooneshwa.",
    ],
    matchingCues: [
      "Kipindi kinachohusiana na {t}",
      "Eneo ambalo {t} inaonekana zaidi",
      "Chanzo kikuu cha {t}",
      "Athari ya papo kwa papo ya {t}",
      "Chanzo cha ushahidi kuhusu {t}",
      "Mfano wa {t} nchini Tanzania",
    ],
  },

  science: {
    objective: [
      [
        "Ipi kati ya zifuatazo inaeleza vizuri zaidi uchunguzi uliofanyika katika {t}?",
        "definition",
      ],
      ["Mojawapo ya yafuatayo SI sifa ya {t}. Ni ipi?", "quality"],
      ["Sharti linalohitajika ili mchakato wa {t} utokee ni", "condition"],
      ["Kifaa kinachotumika kupima kiasi katika {t} ni", "instrument"],
      ["Kifaa kilichoonyeshwa hapo juu kinatumika katika {t}. Hutumika", "instrument"],
      ["Mabadiliko yanayoonekana wakati wa {t} huainishwa vizuri zaidi kama", "explanation"],
      ["Tahadhari muhimu zaidi unaposhughulika na {t} ni", "precaution"],
      ["Kipi kingetokea endapo sharti linalohitajika kwa {t} lingeondolewa?", "effect"],
      ["Mpangilio sahihi wa hatua katika {t} ni", "order"],
      ["Kipimo cha SI cha kiasi kinachopimwa katika {t} ni", "unit"],
      ["Ni jozi ipi kati ya zifuatazo IMEOANISHWA kwa usahihi na {t}?", "term"],
    ],
    short: [
      "Fafanua maana ya {t} na utaje matumizi yake mawili katika maisha ya kila siku.",
      "Taja sifa nne za {t}.",
      "Eleza kwa ufupi jinsi {t} inavyotokea, ukitaja masharti yanayohitajika.",
      "Taja mambo manne yanayoathiri {t} na ueleze athari ya kila moja.",
      "Onesha tofauti kati ya aina kuu mbili za {t}, ukitoa mfano wa kila moja.",
      "Taja kanuni inayoongoza {t} kisha utoe matumizi yake mmoja.",
      "Taja tofauti nne kati ya michakato miwili inayosomwa chini ya {t}.",
      "Chora na uweke lebo mchoro wa vifaa vinavyotumika kuchunguza {t}.",
      "Taja tahadhari nne zinazozingatiwa unaposhughulika na {t}.",
    ],
    structuredA: [
      "Fafanua dhana ya {t}.",
      "Taja masharti matatu yanayohitajika ili {t} itokee.",
      "Taja sehemu nne zinazohusika katika {t}.",
      "Taja kipimo cha SI cha kiasi kinachopimwa katika {t}.",
      "Orodhesha vitu vitatu vinavyoathiri {t}.",
      "Taja vifaa viwili vinavyotumika kuchunguza {t}.",
    ],
    structuredB: [
      "Kwa kutumia mchoro uliowekwa lebo vizuri, eleza mchakato unaohusika katika {t}.",
      "Eleza jinsi maarifa ya {t} yanavyotumika katika kilimo au viwanda nchini Tanzania. Toa hoja nne.",
      "Kokotoa kiasi kinachohitajika kutokana na takwimu zilizotolewa kuhusu {t}, ukionesha kazi zako zote.",
      "Matokeo ya jaribio kuhusu {t} yametolewa hapo juu. Yachore kwenye grafu kisha uitumie kupata kiasi kinachohitajika.",
      "Eleza njia nne ambazo {t} inatumika katika viwanda au kilimo nchini Tanzania.",
      "Eleza jaribio ungelifanya kuchunguza {t}, ukitaja vifaa, utaratibu na matokeo unayotarajia.",
    ],
    essay: [
      "Eleza umuhimu wa {t} kwa maisha ya binadamu na mazingira kwa hoja sita.",
      "“Maarifa ya {t} ni muhimu kwa maendeleo ya taifa.” Thibitisha kauli hii kwa hoja sita.",
      "Eleza tahadhari sita zinazopaswa kuzingatiwa unaposhughulika na {t}, ukitoa sababu ya kila moja.",
      "Eleza athari sita za {t} kwa afya ya binadamu na mazingira, ukipendekeza namna ya kudhibiti kila moja.",
      "Eleza matumizi sita ya {t} katika viwanda vya Tanzania, ukitaja kanuni ya kisayansi ya kila moja.",
    ],
    practical: [
      "Umepewa vifaa vinavyohusiana na {t}. Fanya zoezi hilo, andika uchunguzi wako katika jedwali na utoe hitimisho.",
      "Fanya jaribio kuhusu {t} kwa kutumia vifaa ulivyopewa. Andika vipimo vyako katika jedwali, chora grafu na utoe hitimisho.",
    ],
    matchingCues: [
      "Kifaa kinachotumika katika {t}",
      "Kipimo cha SI kinachohusiana na {t}",
      "Mchakato unaoelezwa chini ya {t}",
      "Athari kuu ya {t}",
      "Sharti linalohitajika kabla ya {t}",
      "Mfano wa {t} unaopatikana Tanzania",
    ],
  },

  religious: {
    objective: [
      ["Ipi kati ya zifuatazo inaeleza vizuri zaidi mafundisho kuhusu {t}?", "definition"],
      ["Mojawapo ya yafuatayo HAIHUSIANI na {t}. Ni ipi?", "notTrue"],
      ["Ujumbe mkuu wa fungu lililotajwa hapo juu kuhusu {t} ni", "explanation"],
      ["Mtu anayehusishwa na {t} ni", "people"],
      ["Mahali ambapo matukio ya {t} yalitokea ni", "place"],
      ["Kitendo kipi kati ya vifuatavyo kinakubaliana na mafundisho kuhusu {t}?", "action"],
      ["Kipi kati ya vifuatavyo HAKIFUNDISHWI kuhusiana na {t}?", "notTrue"],
      ["Funzo analolipata muumini kutoka {t} linaelezwa vizuri zaidi kama", "explanation"],
      ["Tukio linalokumbukwa kuhusiana na {t} ni", "explanation"],
      ["Kitabu au sura inayoeleza {t} ni", "explanation"],
      ["Sababu kuu ya {t} kufundishwa ni", "cause"],
    ],
    short: [
      "Eleza mafundisho kuhusu {t} na utaje mafunzo mawili anayoweza kupata muumini.",
      "Taja matukio manne yanayohusiana na {t}.",
      "Toa sababu nne zinazofanya {t} kuwa muhimu kwa waumini leo.",
      "Eleza mafundisho manne yanayotokana na {t}.",
      "Taja njia nne za kutumia mafundisho ya {t} katika maisha ya kila siku.",
      "Taja mafundisho manne yanayotokana na {t}.",
      "Eleza njia nne ambazo kijana anaweza kutumia {t} leo.",
      "Taja watu wanne wanaohusiana na {t} na ueleze nafasi ya kila mmoja.",
      "Eleza matukio manne yaliyotokea kuhusiana na {t}.",
    ],
    structuredA: [
      "Eleza maana ya {t}.",
      "Taja watu wanne wanaohusiana na {t}.",
      "Taja mafundisho matatu yanayotokana na {t}.",
      "Taja mafunzo mawili yanayopatikana katika {t}.",
      "Andika sura au fungu linalohusu {t}.",
      "Eleza umuhimu mmoja wa {t} kwa jamii.",
    ],
    structuredB: [
      "Eleza mafunzo manne ambayo kijana wa leo anaweza kuyapata kutoka {t}.",
      "Eleza matukio yanayohusu {t} na umuhimu wake kwa hoja nne.",
      "Onesha njia nne ambazo mafundisho ya {t} yanaongoza tabia katika jamii.",
      "Eleza njia nne ambazo mafundisho ya {t} yanaongoza maadili katika jamii.",
      "Kwa mifano minne, onesha jinsi {t} inavyotekelezwa na waumini nchini Tanzania leo.",
    ],
    essay: [
      "Jadili mafundisho sita kuhusu {t} na uoneshe jinsi kila moja linavyotumika nchini Tanzania leo.",
      "“{T} bado ina umuhimu katika jamii ya kisasa.” Thibitisha kauli hii kwa hoja sita.",
      "Chunguza mafunzo sita yanayotokana na {t} na ueleze umuhimu wa kila moja kwa muumini.",
      "Jadili mafunzo sita yanayotokana na {t} na ueleze umuhimu wa kila moja kwa muumini.",
      "Chunguza changamoto sita zinazowakabili waumini katika kutekeleza {t} na upendekeze suluhisho.",
    ],
    practical: [
      "Andaa wasilisho fupi kuhusu {t} kwa darasa lako, ukitaja fungu, fundisho na matumizi yake.",
      "Andaa wasilisho fupi kuhusu {t}, ukitaja fungu, fundisho kuu na matumizi yake katika maisha.",
    ],
    matchingCues: [
      "Mtu anayehusishwa na {t}",
      "Kitabu au sura inayohusu {t}",
      "Fundisho linalotokana na {t}",
      "Tukio linalohusiana na {t}",
      "Funzo linalopatikana katika {t}",
      "Mahali ambapo {t} ilitokea",
    ],
  },

  maths: {
    objective: [
      ["Ni jibu lipi sahihi katika swali lifuatalo la {t}?", "value"],
      ["Katika {t}, thamani inayokidhi sharti hapo juu ni", "value"],
      ["Mojawapo ya kauli zifuatazo kuhusu {t} SI sahihi. Ni ipi?", "notTrue"],
      ["Mpangilio sahihi wa hatua katika kutatua swali la {t} ni", "order"],
      [
        "Mwanafunzi aliyekokotoa swali la {t} alipata jibu lisilo sahihi. Kosa lililo wazi zaidi ni",
        "value",
      ],
      ["Ni kiasi kipi lazima kijulikane kabla {t} haijatumika?", "explanation"],
      ["Kipimo ambacho jibu la swali la {t} huelezwa nacho ni", "value"],
      ["Mchoro hapo juu unatumika katika {t}. Kiasi kinachotafutwa ni", "unit"],
      ["Ni kipi kati ya vifuatavyo ni matumizi sahihi ya {t} katika biashara?", "explanation"],
      ["Endapo thamani iliyo hapo juu itaongezwa mara mbili, jibu la {t}", "value"],
      ["Kanuni inayotumika katika {t} ni", "explanation"],
    ],
    short: [
      "Kokotoa swali lifuatalo la {t}, ukionesha hatua zote kwa uwazi.",
      "Kutokana na taarifa hapo juu kuhusu {t}, tafuta thamani inayohitajika.",
      "Tumia {t} kutafuta kiasi kisichojulikana, ukionesha kazi zako zote.",
      "Taja masharti yanayohitajika ili {t} itumike, ukitoa mfano mmoja.",
      "Nakili na ukamilishe jedwali lifuatalo ukitumia {t}.",
      "Badilisha vipimo vilivyotolewa hapo juu ukitumia {t}, kisha uandike jibu kwa tarakimu mbili za desimali.",
      "Eleza kwa ufupi kwa nini njia ya {t} hutoa jibu sawa na njia nyingine.",
    ],
    structuredA: [
      "Andika kanuni inayotumika katika {t} na ufafanue kila kiwakilishi.",
      "Rahisisha usemi uliotolewa chini ya {t}.",
      "Taja kiasi kinachowakilishwa na kila kiwakilishi katika {t}.",
      "Taja hali mbili ambazo {t} haiwezi kutumika.",
      "Tafuta thamani ya kisichojulikana katika usemi uliotolewa chini ya {t}.",
    ],
    structuredB: [
      "Mfanyabiashara wa Mwanza yuko katika hali iliyoelezwa hapo juu. Tumia {t} kumshauri, ukionesha kazi zote.",
      "Tumia {t} katika hali halisi iliyotolewa, kisha ufafanue jibu lako.",
      "Mkulima wa Dodoma ana vipimo vilivyotolewa hapo juu. Tumia {t} kukokotoa kiasi kinachohitajika.",
      "Chora grafu iliyoelezwa hapo juu kisha uitumie kujibu maswali yanayofuata kuhusu {t}.",
      "Kokotoa swali lifuatalo la {t} kwa njia mbili tofauti kisha utoe maoni kuhusu majibu yako.",
    ],
    essay: [
      "Eleza, kwa mifano iliyokokotolewa, jinsi {t} inavyotumika kutatua matatizo ya kila siku nchini Tanzania.",
      "Eleza jinsi {t} inavyotumika katika biashara, ukitoa mifano sita iliyokokotolewa.",
      "Eleza hatua sita anazopaswa kufuata mwanafunzi anapotatua swali la {t}, ukitoa mfano wa kila moja.",
    ],
    practical: [
      "Kwa kutumia vifaa ulivyopewa, fanya uchoraji unaohusu {t} kisha upime kiasi kinachohitajika.",
      "Kwa kutumia rula, bikari na protracta, fanya uchoraji ulioelezwa chini ya {t} kisha utaje vipimo ulivyopata.",
    ],
    matchingCues: [
      "Kanuni inayotumika katika {t}",
      "Kipimo kinachotumika katika {t}",
      "Hatua ya kwanza katika kutatua swali la {t}",
      "Alama inayotumika katika {t}",
      "Sifa inayobainisha {t}",
      "Grafu inayohusiana na {t}",
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Selection                                                           */
/* ------------------------------------------------------------------ */

/** List B is lettered A, B, C… on the printed paper. */
const RESPONSE_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

const MATCHING_INSTRUCTION =
  "Match the descriptions in List A with the corresponding responses in List B by writing the letter of the correct response beside the item number.";

const MATCHING_INSTRUCTION_SW =
  "Oanisha maelezo yaliyo katika Orodha A na majibu yake yaliyo katika Orodha B kwa kuandika herufi ya jibu sahihi kando ya namba ya kipengele.";

const sentenceCase = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function stemsFor(subject: Subject): FamilyStems {
  const family = familyFor(subject.code);
  if (subject.medium === "sw") return SW_STEMS[family] ?? SW_GENERIC;
  return FAMILY_STEMS[family];
}

export function generalParts(
  subject: Subject,
  kind: string,
  topic: string,
  r: Rand,
  deck: StemDeck,
  prompt?: string,
): QPart[] {
  const sw = subject.medium === "sw";
  const stems = stemsFor(subject);
  const family = familyFor(subject.code);
  const t = sw ? topic : topic.toLowerCase();
  const fill = (s: string) => s.replace("{T}", sentenceCase(topic)).replace("{t}", t);
  // One pile per family and question kind, so the stems for a Physics essay are
  // dealt independently of those for its multiple choice.
  const pile = (kindKey: string) => `${family}:${subject.medium ?? "en"}:${kindKey}`;
  const deal = (kindKey: string, list: string[]) => fill(deck.deal(pile(kindKey), list, r, fill));

  /** Same deck, but the stem and its option kind travel together. */
  const dealObjective = (list: ObjectiveStem[]): ObjectiveStem => {
    const chosen = deck.deal(
      pile("objective"),
      list.map(([text]) => text),
      r,
      fill,
    );
    return list.find(([text]) => text === chosen) ?? list[0]!;
  };

  // Some papers carry their own printed prompt for a question — SFNA dictation,
  // gap filling, jumbled sentences and so on. Naming the topic tells the teacher
  // what the items should be drawn from.
  if (prompt) {
    return [
      {
        text: sw
          ? `${prompt} Vipengele vitatokana na ${t}.`
          : `${prompt} The items are drawn from ${t}.`,
      },
    ];
  }

  switch (kind) {
    case "objective": {
      // The stem carries the kind of answer it asks for, so a question about
      // an instrument is offered instruments and one about a period is offered
      // periods. Every set is written with the correct choice first; shuffling
      // here is what stops the answer always being A.
      const [stem, kind] = dealObjective(stems.objective);
      const sets = (sw ? OPTION_SETS_SW : OPTION_SETS)[kind];
      const [correct, ...distractors] = pick(r, sets);
      const options = shuffle(r, [correct!, ...distractors]);
      return [
        {
          text: fill(stem),
          options,
          answerIndex: options.indexOf(correct!),
        },
      ];
    }
    case "short":
      return [{ text: deal("short", stems.short), markingGuide: guide(sw, "short") }];
    case "essay":
      return [{ text: deal("essay", stems.essay), markingGuide: guide(sw, "essay") }];
    case "practical":
      return [{ text: deal("practical", stems.practical), markingGuide: guide(sw, "practical") }];
    default:
      return [
        {
          label: "(a)",
          text: deal("structuredA", stems.structuredA),
          markingGuide: guide(sw, "structuredA"),
        },
        {
          label: "(b)",
          text: deal("structuredB", stems.structuredB),
          markingGuide: guide(sw, "structuredB"),
        },
      ];
  }
}

/**
 * How the marks are earned. A written question has no single answer, so the
 * scheme states what the marker awards for rather than pretending otherwise.
 */
function guide(sw: boolean, kind: "short" | "essay" | "practical" | "structuredA" | "structuredB") {
  const en = {
    short: "One mark per correct point, up to the mark allocation. Accept any valid wording.",
    essay:
      "Introduction 2, each developed point 2 (up to six points), conclusion 1. Deduct for points that are listed but not explained.",
    practical:
      "Procedure and safety 40%, recorded observations 40%, interpretation and sources of error 20%.",
    structuredA: "One mark per correct term or step stated.",
    structuredB:
      "One mark for each correct point plus one for the supporting example or working. A labelled diagram earns the labelling marks separately.",
  };
  const swahili = {
    short:
      "Alama moja kwa kila hoja sahihi hadi kufikia alama za swali. Kubali maneno yoyote sahihi.",
    essay:
      "Utangulizi alama 2, kila hoja iliyofafanuliwa alama 2 (hadi hoja sita), hitimisho alama 1. Punguza alama kwa hoja zilizotajwa bila kufafanuliwa.",
    practical:
      "Utaratibu na usalama 40%, uchunguzi ulioandikwa 40%, tafsiri na vyanzo vya makosa 20%.",
    structuredA: "Alama moja kwa kila istilahi au hatua sahihi iliyotajwa.",
    structuredB:
      "Alama moja kwa kila hoja sahihi na moja kwa mfano au ukokotoaji unaounga mkono. Mchoro wenye lebo hupata alama za lebo peke yake.",
  };
  return (sw ? swahili : en)[kind];
}

/**
 * A NECTA matching-items question: List A of cues drawn from the syllabus
 * topics, List B of responses with two extra distractors, as the real papers do.
 */
export function matchingParts(
  subject: Subject,
  topic: string,
  itemCount: number,
  r: Rand,
  classTopics: string[],
): QPart[] | null {
  const sw = subject.medium === "sw";
  const cues = stemsFor(subject).matchingCues;

  // Responses come from what the class has actually been taught, so a Form II
  // paper never offers a Form IV topic as a distractor.
  //
  // Every response must be distinct. A repeated one has no unique answer, and
  // the key — which finds a topic by its first position in List B — would
  // silently point at the wrong letter. Padding a short list by repeating the
  // topic, and drawing distractors without excluding what was already chosen,
  // both used to produce exactly that.
  const pool = [...new Set(classTopics.length ? classTopics : subject.topics)];

  // Two cues and one spare response is the least that makes a question worth
  // asking. Kiswahili and French in Form I have two topics between them, so
  // there is nothing to build from and the caller sets something else instead.
  if (pool.length < 3) return null;

  const others = pool.filter((t) => t !== topic);

  // List B must offer more than List A needs, or the last cue is answerable by
  // elimination alone. Where the class has too few topics to spare any — Fine
  // Art and Music in Form I have three — the question sets fewer cues rather
  // than exhausting the list, keeping at least two cues to match.
  const cueCount = Math.max(2, Math.min(itemCount, pool.length - 1));
  const chosen = [topic, ...shuffle(r, others)].slice(0, cueCount);

  // Two spare responses, as NECTA sets them, drawn only from topics that are
  // not already the answer to something.
  const spare = others.filter((t) => !chosen.includes(t));
  const distractors = shuffle(r, spare).slice(0, 2);

  const listA = chosen.map((t, i) =>
    cues[i % cues.length]!.replace("{t}", sw ? t : t.toLowerCase()),
  );
  const listB = shuffle(r, [...chosen, ...distractors]);

  // Each List A cue was built from a topic, so its answer is the letter that
  // topic ended up at in the shuffled List B.
  const answerKey = chosen.map((t) => RESPONSE_LETTERS[listB.indexOf(t)] ?? "?");

  return [{ text: sw ? MATCHING_INSTRUCTION_SW : MATCHING_INSTRUCTION, listA, listB, answerKey }];
}
