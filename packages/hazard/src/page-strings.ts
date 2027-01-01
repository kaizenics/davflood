import { FAQ } from "./faq";
import type { FaqItem } from "./faq";
import { landslideById } from "./landslide";
import type { Locale } from "./locale";
import { scenarioByYears } from "./scenarios";

/**
 * Copy for the long-form pages: Barangays, one barangay, Hazard levels, The data.
 *
 * Apart from strings.ts so the map does not download it. Same rules as there:
 * English is the source and the shape, and the Bisaya and Tagalog are DRAFTS
 * that no native speaker has checked.
 */
const EN = {
  list: {
    title: "Find your barangay",
    intro: "{n} barangays across Davao City. Pick one to fly the map there.",
    placeholder: "Search by name…",
    search: "Search barangays",
    clear: "Clear search",
    none: "No barangay matches “{q}”.",
    dry: "not flooded in any scenario",
    worst: "up to {depth} at the 100-year",
    note: "{surveyed} of these {mapped} barangays sit on a surveyed OpenStreetMap boundary; the rest are a single mapped point, so their position is approximate. Davao City officially has {official}. The hazard map is clipped to the city outline rather than built per barangay, so it covers the whole city either way.",
  },

  barangay: {
    back: "All barangays",
    howMuch: "How much floods, by storm size",
    chance: "{p} chance in any year",
    share: "{p} of the barangay",
    upTo: "up to {depth}",
    dry: "not flooded",
    measured: "Measured over this barangay's {km} km² by sampling a 50 m grid across its OpenStreetMap boundary, and counting which sample points the model floods. The share and the square kilometres come from the same count, so they agree.",
    near: "Square kilometres of modelled flood footprint near this barangay — not a share of it. {name} exists in OpenStreetMap as a point rather than a boundary, so there is no area to divide by and a percentage would be invented. Barangays that do have a mapped boundary show one.",
    hotlines: "Hotlines",
    footer: "Modelled flood hazard from UP NOAH, measured over the polygons this app draws. It describes a storm of a given severity, not water on the ground right now, and it says nothing about drainage failures or whether the roads out of {name} stay passable.",
    unsurveyed: "This barangay is mapped in OpenStreetMap as a point rather than a surveyed boundary, so its position on the map is approximate. The hazard figures above come from the model and are unaffected.",
  },

  learn: {
    kicker: "Reference",
    title: "What the colours mean",
    intro: "A colour is only useful if you know what it costs you. Here is each hazard level in metres, in furniture, and in decisions.",
    depthLow: "0.1 – 0.5 metres",
    depthMedium: "0.5 – 1.5 metres",
    depthHigh: "Over 1.5 metres",
    slopes: "The other hazard: slopes, not water",
    slopes1: "Most of Davao City by area is mountain — Marilog, Paquibato, Baguio, upper Tugbok. The flood model barely touches that ground, and a blank map there is not an all-clear; it is the wrong hazard for the terrain. What threatens those barangays is the slope itself. Switch on “Landslide susceptibility” in the map's layer controls to see it.",
    slopes2: "It works differently from the flood layer in one way worth understanding: there is no storm size and no return period. A slope is susceptible or it is not, on a dry day as much as a wet one. Heavy rain is what triggers failure, which is why this layer is worth reading next to the rainfall panel rather than instead of it.",
    noahSays: "What NOAH says about building here.",
    slideNameLow: landslideById.low.name,
    slideNameMedium: landslideById.medium.name,
    slideNameHigh: landslideById.high.name,
    slideLow: landslideById.low.human,
    slideMedium: landslideById.medium.human,
    slideHigh: landslideById.high.human,
    century: "A “100-year flood” is not a once-a-century flood",
    centuryBody: "It means a 1-in-100 chance in any given year. Two can land in consecutive years without the model being wrong — the same way rolling two sixes in a row doesn't break the dice. And the risk compounds:",
    year: "{n} year",
    years: "{n} years",
    atLeastOne: "Chance of at least one 100-year flood, assuming independent years.",
    blurb5: scenarioByYears[5].blurb,
    blurb25: scenarioByYears[25].blurb,
    blurb100: scenarioByYears[100].blurb,
    questions: "Common questions",
  },

  about: {
    kicker: "About",
    sources: "Where the data comes from",
    sourcesBody: "Every layer is public data produced by people who made it public on purpose. Crediting them is a licence obligation, not a courtesy.",
    free: "DavFlood is free, has no accounts, shows no ads and collects no analytics. A flood map does not need to know who you are.",
  },

  /** by source name; a source with no entry shows its English role */
  sourceRoles: {} as Record<string, string>,

  faq: FAQ as FaqItem[],
};

type PageStrings = typeof EN;

const CEB: PageStrings = {
  list: {
    title: "Pangitaa ang imong barangay",
    intro: "{n} ka barangay sa tibuok Davao City. Pagpili og usa aron adtoon sa mapa.",
    placeholder: "Pangitaa pinaagi sa ngalan…",
    search: "Pangitaa ang mga barangay",
    clear: "Hawani ang pagpangita",
    none: "Walay barangay nga motakdo sa “{q}”.",
    dry: "dili mabahaan sa bisan unsang senaryo",
    worst: "hangtod {depth} sa 100 ka tuig",
    note: "{surveyed} niining {mapped} ka barangay ang adunay nasukod nga utlanan sa OpenStreetMap; ang uban usa ra ka punto sa mapa, busa banabana ra ang ilang posisyon. Opisyal nga {official} ang barangay sa Davao City. Ang mapa sa peligro giputol sumala sa utlanan sa siyudad, dili matag barangay, busa sakop gihapon ang tibuok siyudad.",
  },

  barangay: {
    back: "Tanang barangay",
    howMuch: "Unsa kadaghan ang mabahaan, sumala sa bagyo",
    chance: "{p} tsansa sa bisan unsang tuig",
    share: "{p} sa barangay",
    upTo: "hangtod {depth}",
    dry: "dili mabahaan",
    measured: "Gisukod sa {km} km² niini nga barangay pinaagi sa pagkuha og sample matag 50 m sulod sa utlanan niini sa OpenStreetMap, ug pag-ihap kung asa niini ang mabahaan sa modelo. Ang porsyento ug ang km² gikan sa samang ihap, busa magkatugma sila.",
    near: "Kilometro kwadrado sa gimodelong baha duol niini nga barangay — dili bahin niini. Punto ra ang {name} sa OpenStreetMap ug walay utlanan, busa walay gidak-on nga basehan ug tinag-an ra ang porsyento. Ang mga barangay nga naay utlanan adunay gipakita nga porsyento.",
    hotlines: "Mga hotline",
    footer: "Gimodelo nga peligro sa baha gikan sa UP NOAH, gisukod sa mga porma nga gidrowing niini nga app. Naghulagway kini sa bagyo nga adunay piho nga kakusog, dili sa tubig nga naa sa yuta karon, ug wala kini nag-ingon bahin sa baradong kanal o kung maagian pa ba ang mga dalan pagawas sa {name}.",
    unsurveyed: "Punto ra kini nga barangay sa OpenStreetMap ug walay nasukod nga utlanan, busa banabana ra ang posisyon niini sa mapa. Ang mga numero sa peligro sa ibabaw gikan sa modelo ug wala maapektohi.",
  },

  learn: {
    kicker: "Giya",
    title: "Unsay kahulogan sa mga kolor",
    intro: "Mapuslan lang ang kolor kung kahibalo ka kung unsay epekto niini kanimo. Ania ang matag lebel sa peligro sa metro, sa mga gamit sa balay, ug sa mga desisyon.",
    depthLow: "0.1 – 0.5 ka metro",
    depthMedium: "0.5 – 1.5 ka metro",
    depthHigh: "Lapas sa 1.5 ka metro",
    slopes: "Ang laing peligro: bakilid, dili tubig",
    slopes1: "Kadaghanan sa yuta sa Davao City bukid — Marilog, Paquibato, Baguio, ibabaw nga Tugbok. Halos dili maabot sa modelo sa baha kana nga yuta, ug ang blangko nga mapa didto wala magpasabot nga luwas; dili lang baha ang peligro didto. Ang naghulga niadto nga mga barangay mao ang bakilid mismo. I-on ang “Kadali madahili sa yuta” sa hitsura sa mapa aron makita kini.",
    slopes2: "Lahi kini sa layer sa baha sa usa ka butang nga angay sabton: walay gidak-on sa bagyo ug walay ihap sa tuig. Ang bakilid dali madahili o dili, uga man o basa ang adlaw. Ang kusog nga ulan ang hinungdan nga madahili kini, busa basaha kini nga layer uban sa ulan, dili puli niini.",
    noahSays: "Ang giingon sa NOAH bahin sa pagtukod dinhi.",
    slideNameLow: "Ubos nga kadali madahili",
    slideNameMedium: "Kasarangan nga kadali madahili",
    slideNameHigh: "Taas nga kadali madahili",
    slideLow: "Yuta nga wala gidahom sa modelo nga madahili, apan naa sa dapit diin mahitabo ang pagdahili. Ang mga timailhan nga angay hibaloan: mga liki sa yuta, nagkiling nga koral o kahoy, ug mga pultahan nga dili na masira.",
    slideMedium: "Gidahom sa modelo nga madahili kini nga bakilid gawas kung palig-onon. Mahitabo kana sa kusog o dugay nga ulan — busa basaha kini nga layer uban sa ulan, dili puli niini.",
    slideHigh: "Ang pinakabug-at nga lagda sa NOAH bahin sa yuta: matud sa nasudnong pagsusi, dili gyud angay nga naay balay dinhi. Apil niini ang agianan sa nagdagayday nga lapok ug bato, busa ang yuta nga murag patag ug luwas mahimong sakop tungod sa naa sa ibabaw niini.",
    century: "Ang “100 ka tuig nga baha” dili kausa ra sa usa ka siglo",
    centuryBody: "Nagpasabot kini og 1 sa 100 nga tsansa sa bisan unsang tuig. Mahimong duha ang moabot sa magsunod nga tuig nga dili sayop ang modelo — sama nga ang duha ka sunod nga sais dili pasabot nga guba ang dais. Ug magkadako ang risgo:",
    year: "{n} ka tuig",
    years: "{n} ka tuig",
    atLeastOne: "Tsansa nga moabot ang labing menos usa ka 100 ka tuig nga baha, kung managlahi ang matag tuig.",
    blurb5: "Ang baha nga madahom matag pipila ka tuig. Ang labing mapuslanon para sa adlaw-adlaw nga pagplano.",
    blurb25: "Seryoso nga bagyo. Mas lapad ang sakop, mas lawom ang tubig, mas daghang barangay ang maapektohan.",
    blurb100: "Ang pinakagrabe sa modelo. Gamita kini aron mahibaloan kung asa ka moadto, dili kung asa ka magpabilin.",
    questions: "Kasagarang pangutana",
  },

  about: {
    kicker: "Mahitungod",
    sources: "Asa gikan ang datos",
    sourcesBody: "Ang matag layer publiko nga datos nga tinuyo nga gipagawas sa mga naghimo niini. Obligasyon sa lisensya ang pag-ila kanila, dili lang pagtahod.",
    free: "Libre ang DavFlood, walay account, walay ads ug walay gikolekta nga analytics. Dili kinahanglan sa mapa sa baha nga mahibaloan kung kinsa ka.",
  },

  /** by source name; a source with no entry shows its English role */
  sourceRoles: {
      "UP NOAH": "Ang modelo mismo sa peligro sa baha — ang 5, 25 ug 100 ka tuig nga makita sa mapa.",
      "Phil-LiDAR 1 / LiPAD": "Detalyado nga elevation model nga gigamit sa 3D nga yuta.",
      OpenStreetMap: "Mga dalan, bilding ug ngalan sa lugar sa ilalom sa mga layer sa peligro.",
      OpenFreeMap: "Libre nga hosting sa mga tile sa mapa.",
      "Open-Meteo": "Panahon karon ug ang 3 ka adlaw nga forecast sa ulan.",
      "AWS Terrain Tiles": "Mga tile sa kahabogon sa tibuok kalibotan para sa 3D nga yuta samtang wala pa maproseso ang LiDAR.",
      "Esri World Imagery": "Mga hulagway gikan sa kahanginan para sa satellite nga mapa.",
    } as Record<string, string>,

  faq: [
    { question: "Unsa ka lawom ang baha sa Davao City?", answer: "Depende sa dapit ug sa gidak-on sa bagyo. Gibahin sa modelo sa UP NOAH ang yuta sa tulo: 0.1–0.5 ka metro (buolbuol hangtod tuhod), 0.5–1.5 ka metro (hawak hangtod dughan), ug lapas sa 1.5 ka metro, nga labaw sa ulo sa hamtong. Gipakita sa DavFlood kung asa niini nahisakop ang bisan unsang dapit sa siyudad." },
    { question: "Unsay kahulogan sa 5, 25 o 100 ka tuig nga baha?", answer: "Kini ang tsansa sa maong baha sa usa ka tuig, dili iskedyul. Ang 5 ka tuig nga bagyo adunay 20% nga tsansa matag tuig, ang 25 ka tuig 4%, ug ang 100 ka tuig 1%. Mahimong duha ka 100 ka tuig nga baha ang mahitabo sa magsunod nga tuig — tsansa ang gihulagway sa ngalan, dili gilay-on." },
    { question: "Unsaon nako pagsusi kung mobaha sa akong barangay?", answer: "Ablihi ang mapa ug i-tap ang imong dalan, o pangitaa ang imong barangay pinaagi sa ngalan. Ihatag sa DavFlood ang gidahom nga giladmon niana mismo nga punto para sa bagyo nga imong pilion, ang kahabogon sa yuta didto, ug ang labing duol nga publiko nga bilding nga dili mabahaan niana nga senaryo." },
    { question: "Gipakita ba sa DavFlood ang baha nga nahitabo karon?", answer: "Dili. Mapa sa peligro ang DavFlood, dili sensor sa baha. Gipakita niini ang gimodelong giladmon sa bagyo nga adunay piho nga kakusog, ug walay sukdanan, camera o live nga sukod sa likod niini. Para sa kasamtangang pasidaan, sunda ang PAGASA ug ang disaster risk reduction office sa inyong barangay." },
    { question: "Unsang numero ang tawagan kung mobaha sa Davao City?", answer: "I-dial ang 911. Ang Central 911 sa Davao City motubag 24 ka oras para sa sunog, medikal ug rescue. Ang City Disaster Risk Reduction and Management Office, nga nagdumala sa preemptive evacuation, matawagan sa oras sa opisina sa (082) 295-2387, (082) 224-2535 o (082) 285-8984." },
    { question: "Asa ang mga evacuation center sa Davao City?", answer: "Wala pa gipatik sa Davao City ang kompleto nga listahan. Sa tinuod nga bakwit, ang inyong barangay magbukas og mga eskwelahan, covered court ug hall nga wala sa bisan unsang publiko nga listahan, busa ang CDRRMO ug ang inyong barangay hall ang pangutan-on. Gipakita sa DavFlood ang mga publiko nga bilding nga dili mabahaan sa modelo, nga lahi ra." },
    { question: "Asa gikan ang datos sa baha sa DavFlood?", answer: "Iya sa UP NOAH ang modelo sa peligro — ang Nationwide Operational Assessment of Hazards sa Unibersidad sa Pilipinas. Ang ulan gikan sa Open-Meteo, ang agos sa suba gikan sa GloFAS, ang base nga mapa gikan sa OpenStreetMap, ug ang kahabogon gikan sa AWS Open Data. Walay bisan usa niini nga datos nga gihimo mismo sa DavFlood." },
  ],
};

const FIL: PageStrings = {
  list: {
    title: "Hanapin ang iyong barangay",
    intro: "{n} barangay sa buong Davao City. Pumili ng isa para puntahan ito ng mapa.",
    placeholder: "Maghanap ayon sa pangalan…",
    search: "Maghanap ng barangay",
    clear: "Burahin ang hinahanap",
    none: "Walang barangay na tumutugma sa “{q}”.",
    dry: "hindi binabaha sa anumang senaryo",
    worst: "hanggang {depth} sa 100-taon",
    note: "{surveyed} sa {mapped} barangay na ito ang may nasukat na hangganan sa OpenStreetMap; ang iba ay iisang punto lang sa mapa, kaya tantiya lang ang posisyon nila. Opisyal na {official} ang barangay ng Davao City. Ginupit ang mapa ng panganib ayon sa hangganan ng lungsod, hindi bawat barangay, kaya sakop pa rin ang buong lungsod.",
  },

  barangay: {
    back: "Lahat ng barangay",
    howMuch: "Gaano kalaki ang binabaha, ayon sa bagyo",
    chance: "{p} tsansa sa alinmang taon",
    share: "{p} ng barangay",
    upTo: "hanggang {depth}",
    dry: "hindi binabaha",
    measured: "Sinukat sa {km} km² ng barangay na ito sa pamamagitan ng pagkuha ng sample bawat 50 m sa loob ng hangganan nito sa OpenStreetMap, at pagbilang kung alin ang binabaha ng modelo. Galing sa iisang bilang ang porsyento at ang km², kaya magkatugma sila.",
    near: "Kilometro kuwadrado ng namodelong baha malapit sa barangay na ito — hindi bahagi nito. Punto lang ang {name} sa OpenStreetMap at walang hangganan, kaya walang sukat na mapagbabatayan at imbento lang ang magiging porsyento. May porsyentong ipinapakita ang mga barangay na may hangganan.",
    hotlines: "Mga hotline",
    footer: "Modelong panganib ng baha mula sa UP NOAH, sinukat sa mga hugis na iginuguhit ng app na ito. Inilalarawan nito ang bagyong may tiyak na lakas, hindi ang tubig na nasa lupa ngayon, at wala itong sinasabi tungkol sa baradong kanal o kung madadaanan pa ang mga daan palabas ng {name}.",
    unsurveyed: "Punto lang ang barangay na ito sa OpenStreetMap at walang nasukat na hangganan, kaya tantiya lang ang posisyon nito sa mapa. Galing sa modelo ang mga numero ng panganib sa itaas at hindi naaapektuhan.",
  },

  learn: {
    kicker: "Gabay",
    title: "Ano ang ibig sabihin ng mga kulay",
    intro: "May silbi lang ang kulay kung alam mo ang epekto nito sa iyo. Narito ang bawat antas ng panganib sa metro, sa mga gamit sa bahay, at sa mga desisyon.",
    depthLow: "0.1 – 0.5 metro",
    depthMedium: "0.5 – 1.5 metro",
    depthHigh: "Lampas 1.5 metro",
    slopes: "Ang isa pang panganib: dalisdis, hindi tubig",
    slopes1: "Kabundukan ang karamihan ng lupain ng Davao City — Marilog, Paquibato, Baguio, itaas na Tugbok. Halos hindi abot ng modelo ng baha ang lupang iyon, at hindi ibig sabihin ng blangkong mapa doon na ligtas; hindi lang baha ang panganib sa ganoong lupain. Ang dalisdis mismo ang banta sa mga barangay na iyon. I-on ang “Panganib ng pagguho ng lupa” sa itsura ng mapa para makita ito.",
    slopes2: "Iba ito sa layer ng baha sa isang bagay na dapat maunawaan: walang laki ng bagyo at walang bilang ng taon. Madaling gumuho ang dalisdis o hindi, tuyo man o basa ang araw. Malakas na ulan ang nagpapaguho rito, kaya basahin ang layer na ito kasabay ng ulan, hindi kapalit nito.",
    noahSays: "Ang sinasabi ng NOAH tungkol sa pagtatayo rito.",
    slideNameLow: "Mababang panganib ng pagguho",
    slideNameMedium: "Katamtamang panganib ng pagguho",
    slideNameHigh: "Mataas na panganib ng pagguho",
    slideLow: "Lupang hindi inaasahan ng modelo na guguho, pero nasa lugar kung saan nangyayari ang pagguho. Mga palatandaang dapat malaman: mga bitak sa lupa, tumatagilid na bakod o puno, at mga pintong ayaw nang sumara.",
    slideMedium: "Inaasahan ng modelo na guguho ang dalisdis na ito maliban kung patitibayin. Nangyayari iyon sa malakas o matagal na ulan — kaya basahin ang layer na ito kasabay ng ulan, hindi kapalit nito.",
    slideHigh: "Ang pinakamabigat na pasya ng NOAH tungkol sa lupa: ayon sa pambansang pagsusuri, hindi talaga dapat magkaroon ng bahay dito. Kasama rito ang dinadaanan ng rumaragasang putik at bato, kaya maaaring sakop ang lupang mukhang patag at ligtas dahil sa nasa itaas nito.",
    century: "Ang “100-taong baha” ay hindi minsan lang sa isang siglo",
    centuryBody: "Ibig sabihin nito ay 1 sa 100 na tsansa sa alinmang taon. Maaaring dalawa ang dumating sa magkasunod na taon nang hindi mali ang modelo — gaya ng hindi sira ang dice kahit dalawang magkasunod na anim ang lumabas. At lumalaki ang panganib habang tumatagal:",
    year: "{n} taon",
    years: "{n} taon",
    atLeastOne: "Tsansa na magkaroon ng kahit isang 100-taong baha, kung magkakahiwalay ang bawat taon.",
    blurb5: "Ang bahang maaasahan bawat ilang taon. Ang pinakakapaki-pakinabang para sa pang-araw-araw na pagpaplano.",
    blurb25: "Seryosong bagyo. Mas malawak ang sakop, mas malalim ang tubig, mas maraming barangay ang apektado.",
    blurb100: "Ang pinakamalala sa modelo. Gamitin ito para malaman kung saan ka pupunta, hindi kung saan ka mananatili.",
    questions: "Mga karaniwang tanong",
  },

  about: {
    kicker: "Tungkol dito",
    sources: "Saan galing ang datos",
    sourcesBody: "Pampublikong datos ang bawat layer na sinadyang ilabas ng mga gumawa nito. Obligasyon sa lisensya ang pagkilala sa kanila, hindi lang paggalang.",
    free: "Libre ang DavFlood, walang account, walang ads at walang kinokolektang analytics. Hindi kailangang malaman ng mapa ng baha kung sino ka.",
  },

  /** by source name; a source with no entry shows its English role */
  sourceRoles: {
      "UP NOAH": "Ang mismong modelo ng panganib ng baha — ang 5, 25 at 100 taon na nasa mapa.",
      "Phil-LiDAR 1 / LiPAD": "Detalyadong elevation model na ginamit sa 3D na lupain.",
      OpenStreetMap: "Mga daan, gusali at pangalan ng lugar sa ilalim ng mga layer ng panganib.",
      OpenFreeMap: "Libreng hosting ng mga tile ng mapa.",
      "Open-Meteo": "Panahon ngayon at ang 3-araw na forecast ng ulan.",
      "AWS Terrain Tiles": "Mga tile ng taas ng lupa sa buong mundo para sa 3D na lupain habang hindi pa napoproseso ang LiDAR.",
      "Esri World Imagery": "Mga kuhang-himpapawid para sa satellite na mapa.",
    } as Record<string, string>,

  faq: [
    { question: "Gaano kalalim ang baha sa Davao City?", answer: "Depende sa lugar at sa laki ng bagyo. Hinahati ng modelo ng UP NOAH ang lupa sa tatlo: 0.1–0.5 metro (bukung-bukong hanggang tuhod), 0.5–1.5 metro (baywang hanggang dibdib), at lampas 1.5 metro, na lampas sa ulo ng matanda. Ipinapakita ng DavFlood kung saan kabilang ang alinmang lugar sa lungsod." },
    { question: "Ano ang ibig sabihin ng 5, 25 o 100-taong baha?", answer: "Ito ang tsansa ng bahang iyon sa isang taon, hindi iskedyul. May 20% tsansa bawat taon ang 5-taong bagyo, 4% ang 25-taon, at 1% ang 100-taon. Maaaring mangyari ang dalawang 100-taong baha sa magkasunod na taon — tsansa ang inilalarawan ng pangalan, hindi pagitan." },
    { question: "Paano ko malalaman kung binabaha ang barangay ko?", answer: "Buksan ang mapa at i-tap ang kalye mo, o hanapin ang barangay mo ayon sa pangalan. Ibibigay ng DavFlood ang inaasahang lalim sa mismong puntong iyon para sa bagyong pipiliin mo, ang taas ng lupa roon, at ang pinakamalapit na pampublikong gusaling hindi binabaha sa senaryong iyon." },
    { question: "Ipinapakita ba ng DavFlood ang bahang nangyayari ngayon?", answer: "Hindi. Mapa ng panganib ang DavFlood, hindi sensor ng baha. Ipinapakita nito ang namodelong lalim sa bagyong may tiyak na lakas, at walang panukat, camera o live na sukat sa likod nito. Para sa kasalukuyang babala, sundan ang PAGASA at ang disaster risk reduction office ng inyong barangay." },
    { question: "Anong numero ang tatawagan kapag bumaha sa Davao City?", answer: "I-dial ang 911. Sumasagot ang Central 911 ng Davao City nang 24 oras para sa sunog, medikal at rescue. Ang City Disaster Risk Reduction and Management Office, na nagpapatakbo ng preemptive evacuation, ay matatawagan sa oras ng opisina sa (082) 295-2387, (082) 224-2535 o (082) 285-8984." },
    { question: "Nasaan ang mga evacuation center sa Davao City?", answer: "Hindi pa naglalathala ang Davao City ng kumpletong pampublikong listahan. Sa totoong paglikas, nagbubukas ang inyong barangay ng mga paaralan, covered court at bulwagan na wala sa anumang pampublikong listahan, kaya ang CDRRMO at ang inyong barangay hall ang dapat tanungin. Ipinapakita ng DavFlood ang mga pampublikong gusaling hindi binabaha ng modelo, na hindi pareho niyon." },
    { question: "Saan galing ang datos ng baha ng DavFlood?", answer: "Sa UP NOAH ang modelo ng panganib — ang Nationwide Operational Assessment of Hazards ng Unibersidad ng Pilipinas. Galing ang ulan sa Open-Meteo, ang agos ng ilog sa GloFAS, ang base na mapa sa OpenStreetMap, at ang taas ng lupa sa AWS Open Data. Walang alinman sa datos na ito ang gawa mismo ng DavFlood." },
  ],
};

export const PAGE_STRINGS: Record<Locale, PageStrings> = {
  en: EN,
  ceb: CEB,
  fil: FIL,
};
