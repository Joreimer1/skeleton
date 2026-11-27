export type BoneRegion =
  | 'head'
  | 'thorax_spine'
  | 'upper_limb'
  | 'hand'
  | 'pelvis_lower'
  | 'foot';

export interface BoneEntry {
  id: string;
  latin: string;
  aliases: string[];
  swedish: string;
  region: BoneRegion;
  meshNames: string[];
  etymology: string;
  memoryHook: string;
}

export const REGION_LABELS: Record<BoneRegion | 'all', string> = {
  all: 'Hela skelettet',
  head: 'Kranium & Ansikte',
  thorax_spine: 'Ryggrad & Bröstkorg',
  upper_limb: 'Övre extremitet',
  hand: 'Hand & Handlov (Carpus)',
  pelvis_lower: 'Bäcken & Nedre extremitet',
  foot: 'Fot & Fotrot (Tarsus)',
};

export const BONES: BoneEntry[] = [
  // === HEAD / SKULL ===
  {
    id: 'os_frontale',
    latin: 'Os frontale',
    aliases: ['frontale', 'os frontale', 'frontal bone', 'pannben'],
    swedish: 'Pannbenet',
    region: 'head',
    meshNames: ['Frontal bone'],
    etymology: 'Av latinets "frons" = panna / framsida.',
    memoryHook: 'Tänk "fronten" – benet längst fram på pannan.',
  },
  {
    id: 'os_parietale',
    latin: 'Os parietale',
    aliases: ['parietale', 'os parietale', 'parietal bone', 'hjässben'],
    swedish: 'Hjässbenet',
    region: 'head',
    meshNames: ['Parietal bone', 'Parietal bone.001'],
    etymology: 'Av latinets "paries" = vägg. Bildar skallens sidoväggar och tak.',
    memoryHook: 'Två stora "väggar" som möts uppe på hjässan.',
  },
  {
    id: 'os_occipitale',
    latin: 'Os occipitale',
    aliases: ['occipitale', 'os occipitale', 'occipital bone', 'nackben'],
    swedish: 'Nackbenet',
    region: 'head',
    meshNames: ['Occipital bone'],
    etymology: 'Av "ob" (bakom) + "caput" (huvud) = bakhuvudet.',
    memoryHook: 'Här sitter stora nackhålet (foramen magnum) där ryggmärgen går ut.',
  },
  {
    id: 'os_temporale',
    latin: 'Os temporale',
    aliases: ['temporale', 'os temporale', 'temporal bone', 'tinningben'],
    swedish: 'Tinningbenet',
    region: 'head',
    meshNames: ['Temporal bone', 'Temporal bone.001'],
    etymology: 'Av "tempus" = tid. Håret vid tinningarna grånar först med tiden!',
    memoryHook: 'Innehåller hörselgången och de tre pyttesmå hörselbenen.',
  },
  {
    id: 'os_sphenoidale',
    latin: 'Os sphenoidale',
    aliases: ['sphenoidale', 'os sphenoidale', 'sphenoid bone', 'kilben'],
    swedish: 'Kilbenet',
    region: 'head',
    meshNames: ['Sphenoid bone'],
    etymology: 'Av grekiskans "sphen" = kil. Kilar in sig mellan skallbasens alla ben.',
    memoryHook: 'Ser ut som en fladdermus eller fjäril inne i skallbasen – slå på Röntgenläge för att se hela!',
  },
  {
    id: 'os_ethmoidale',
    latin: 'Os ethmoidale',
    aliases: ['ethmoidale', 'os ethmoidale', 'ethmoid bone', 'silben'],
    swedish: 'Silbenet',
    region: 'head',
    meshNames: ['Ethmoid bone'],
    etymology: 'Av grekiskans "ethmos" = sil. Dess tak är perforerat som en sil för luktnerverna.',
    memoryHook: 'Sitter mellan ögonhålorna bakom näsroten.',
  },
  {
    id: 'mandibula',
    latin: 'Mandibula',
    aliases: ['mandibula', 'mandible', 'underkäke', 'underkäksben'],
    swedish: 'Underkäksbenet',
    region: 'head',
    meshNames: ['Mandible'],
    etymology: 'Av latinets "mandere" = att tugga.',
    memoryHook: 'Kraniumets enda rörliga ben (bortsett från hörselbenen).',
  },
  {
    id: 'maxilla',
    latin: 'Maxilla',
    aliases: ['maxilla', 'överkäke', 'överkäksben'],
    swedish: 'Överkäksbenet',
    region: 'head',
    meshNames: ['Maxilla', 'Maxilla.001'],
    etymology: 'Från latinets "maxilla" = käke (diminutiv av mala, kind/käke).',
    memoryHook: 'Tänk "Max" – sitter fast i ansiktet över tänderna och bildar golvet i ögonhålan.',
  },
  {
    id: 'os_zygomaticum',
    latin: 'Os zygomaticum',
    aliases: ['zygomaticum', 'os zygomaticum', 'zygomatic bone', 'okben', 'kindben'],
    swedish: 'Okbenet (kindbenet)',
    region: 'head',
    meshNames: ['Zygomatic bone', 'Zygomatic bone.001'],
    etymology: 'Av grekiskans "zygon" = ok/brygga. Bildar en båge mellan kind och tinning.',
    memoryHook: 'Det som sticker ut på kinderna – "kindknotorna".',
  },
  {
    id: 'os_nasale',
    latin: 'Os nasale',
    aliases: ['nasale', 'os nasale', 'nasal bone', 'näsben'],
    swedish: 'Näsbenet',
    region: 'head',
    meshNames: ['Nasal bone', 'Nasal bone.001'],
    etymology: 'Av latinets "nasus" = näsa.',
    memoryHook: 'Två små ben som bildar övre delen av näsryggen (resten är brosk).',
  },
  {
    id: 'os_hyoideum',
    latin: 'Os hyoideum',
    aliases: ['hyoideum', 'os hyoideum', 'hyoid bone', 'tungben'],
    swedish: 'Tungbenet',
    region: 'head',
    meshNames: ['Hyoid bone'],
    etymology: 'Av grekiskans bokstav Y (hyoeides = U-formad).',
    memoryHook: 'Svävar fritt i halsen utan led till något annat ben!',
  },

  // === THORAX & SPINE ===
  {
    id: 'atlas',
    latin: 'Atlas (C1)',
    aliases: ['atlas', 'c1', 'vertebra c1'],
    swedish: 'Översta halskotan (Atlas)',
    region: 'thorax_spine',
    meshNames: ['Atlas (C1)'],
    etymology: 'Efter titanen Atlas som bar himlavalvet på sina axlar – C1 bär upp hela skallen.',
    memoryHook: 'Ingen kotkropp, bara en ring som skallen nickar ("ja") på.',
  },
  {
    id: 'axis',
    latin: 'Axis (C2)',
    aliases: ['axis', 'c2', 'vertebra c2', 'epistropheus'],
    swedish: 'Andra halskotan (Axis)',
    region: 'thorax_spine',
    meshNames: ['Axis (C2)'],
    etymology: 'Latin för "axel" (rotationsaxel).',
    memoryHook: 'Har en uppåtriktad tand (dens axis) som Atlas roterar kring när du skakar på huvudet ("nej").',
  },
  {
    id: 'manubrium_sterni',
    latin: 'Manubrium sterni',
    aliases: ['manubrium', 'manubrium sterni', 'manubrium of sternum'],
    swedish: 'Bröstbenets handtag',
    region: 'thorax_spine',
    meshNames: ['Manubrium of sternum'],
    etymology: 'Latin "manubrium" = handtag (på ett svärd). Sternum = bröstben.',
    memoryHook: 'Översta delen av bröstbenet – möter nyckelbenen.',
  },
  {
    id: 'corpus_sterni',
    latin: 'Corpus sterni',
    aliases: ['corpus sterni', 'sternum', 'body of sternum', 'bröstben'],
    swedish: 'Bröstbenets kropp',
    region: 'thorax_spine',
    meshNames: ['Body of sternum'],
    etymology: 'Corpus = kropp; sternum från grekiskans "sternon" = bröst.',
    memoryHook: 'Själva "svärdsklingan" mitt fram på bröstkorgen.',
  },
  {
    id: 'processus_xiphoideus',
    latin: 'Processus xiphoideus',
    aliases: ['xiphoideus', 'processus xiphoideus', 'xiphoid process', 'xiphoid'],
    swedish: 'Svärdsutskottet',
    region: 'thorax_spine',
    meshNames: ['Xiphoid process'],
    etymology: 'Av grekiskans "xiphos" = svärd. Spetsen längst ned på bröstbenet.',
    memoryHook: 'Liten spets längst ned på sternum – viktig markör vid HLR.',
  },
  {
    id: 'sacrum',
    latin: 'Os sacrum',
    aliases: ['sacrum', 'os sacrum', 'korsben'],
    swedish: 'Korsbenet',
    region: 'thorax_spine',
    meshNames: ['Sacrum'],
    etymology: 'Latin "os sacrum" = det heliga benet (troligen för att det skyddar könsorganen eller användes vid offer).',
    memoryHook: 'Fem sammanvuxna kotor som kilar in sig mellan höftbenen.',
  },
  {
    id: 'coccyx',
    latin: 'Os coccygis',
    aliases: ['coccyx', 'os coccygis', 'svansben'],
    swedish: 'Svansbenet',
    region: 'thorax_spine',
    meshNames: ['Coccyx'],
    etymology: 'Av grekiskans "kokkyx" = gök – benet liknar en göks böjda näbb.',
    memoryHook: 'Människans lilla kvarleva av en svans längst ned på ryggraden.',
  },

  // === UPPER LIMB ===
  {
    id: 'clavicula',
    latin: 'Clavicula',
    aliases: ['clavicula', 'clavicle', 'nyckelben'],
    swedish: 'Nyckelbenet',
    region: 'upper_limb',
    meshNames: ['Clavicle', 'Clavicle.001'],
    etymology: 'Latin "clavicula" = liten nyckel (romerska nycklar var S-formade som nyckelbenet).',
    memoryHook: 'Kroppens enda horisontella rörben – S-format som en gammaldags nyckel.',
  },
  {
    id: 'scapula',
    latin: 'Scapula',
    aliases: ['scapula', 'skulderblad'],
    swedish: 'Skulderbladet',
    region: 'upper_limb',
    meshNames: ['Scapula.002', 'Scapula.003'],
    etymology: 'Från latinets "scapulae" = skuldror / liten spade.',
    memoryHook: 'Platt trekantigt ben på ryggen som ser ut som en liten grävspade.',
  },
  {
    id: 'humerus',
    latin: 'Humerus',
    aliases: ['humerus', 'överarmsben'],
    swedish: 'Överarmsbenet',
    region: 'upper_limb',
    meshNames: ['Humerus.002', 'Humerus.003'],
    etymology: 'Latin för skuldra/överarm (ej besläktat med "humor", men kul ordvits med "funny bone"!).',
    memoryHook: 'Det långa benet mellan axel och armbåge.',
  },
  {
    id: 'radius',
    latin: 'Radius',
    aliases: ['radius', 'strålben'],
    swedish: 'Strålbenet',
    region: 'upper_limb',
    meshNames: ['Radius.002', 'Radius.003'],
    etymology: 'Latin "radius" = hjuleker / stråle. Roterar runt ulna när du vrider handen.',
    memoryHook: 'Sitter alltid på **tumsidan** ("Radius = tumme-upp/radioantenn").',
  },
  {
    id: 'ulna',
    latin: 'Ulna',
    aliases: ['ulna', 'armbågsben'],
    swedish: 'Armbågsbenet',
    region: 'upper_limb',
    meshNames: ['Ulna.002', 'Ulna.003'],
    etymology: 'Latin för underarm / aln (längdmått från armbåge till långfinger).',
    memoryHook: 'Sitter på **lillfingersidan** och bildar själva armbågsknölen (olecranon).',
  },

  // === HAND / CARPUS ===
  {
    id: 'os_scaphoideum',
    latin: 'Os scaphoideum',
    aliases: ['scaphoideum', 'os scaphoideum', 'scaphoid', 'scaphoid bone', 'båtben'],
    swedish: 'Båtbenet (hand)',
    region: 'hand',
    meshNames: ['Scaphoid bone', 'Scaphoid bone.001'],
    etymology: 'Grekiska "skaphe" = båt. Handlovens vanligaste ben att bryta vid fall.',
    memoryHook: 'Första benet i ramsan: "**Some** Lovers..." – ligger precis vid tummens bas.',
  },
  {
    id: 'os_lunatum',
    latin: 'Os lunatum',
    aliases: ['lunatum', 'os lunatum', 'lunate', 'lunate bone', 'månben'],
    swedish: 'Månbenet',
    region: 'hand',
    meshNames: ['Lunate bone', 'Lunate bone.001'],
    etymology: 'Latin "luna" = måne. Halvmåneformat ben i profil.',
    memoryHook: '"Some **Lovers**..." – tänk romantiskt månsken!',
  },
  {
    id: 'os_triquetrum',
    latin: 'Os triquetrum',
    aliases: ['triquetrum', 'os triquetrum', 'triquetral', 'triquetrum bone'],
    swedish: 'Trekantiga benet',
    region: 'hand',
    meshNames: ['Triquetrum bone', 'Triquetrum bone.001'],
    etymology: 'Latin "triquetrus" = trekantig / tresidig.',
    memoryHook: '"Some Lovers **Try**..." – Tri = tre!',
  },
  {
    id: 'os_pisiforme',
    latin: 'Os pisiforme',
    aliases: ['pisiforme', 'os pisiforme', 'pisiform', 'pisiform bone', 'ärtben'],
    swedish: 'Ärtbenet',
    region: 'hand',
    meshNames: ['Pisiform bone', 'Pisiform bone.001'],
    etymology: 'Latin "pisum" = ärta. Litet runt ben stort som en ärta.',
    memoryHook: '"Some Lovers Try **Positions**..." – känn den lilla ärtan på handlovens lillfingersida!',
  },
  {
    id: 'os_trapezium',
    latin: 'Os trapezium',
    aliases: ['trapezium', 'os trapezium', 'trapezium bone'],
    swedish: 'Stora månghörniga benet',
    region: 'hand',
    meshNames: ['Trapezium bone', 'Trapezium bone.001'],
    etymology: 'Grekiska "trapezion" = litet bord med fyra olika sidor.',
    memoryHook: '"...**That**..." – Trapezium rimmar med *Tumme* (ledar direkt mot tummens mellanhandsben!).',
  },
  {
    id: 'os_trapezoideum',
    latin: 'Os trapezoideum',
    aliases: ['trapezoideum', 'os trapezoideum', 'trapezoid', 'trapezoid bone'],
    swedish: 'Lilla månghörniga benet',
    region: 'hand',
    meshNames: ['Trapezoid bone', 'Trapezoid bone.001'],
    etymology: 'Liknar trapezium, men mindre (-oideum = liknande).',
    memoryHook: '"...**They**..." – sitter bredvid trapezium in mot pekfingret.',
  },
  {
    id: 'os_capitatum',
    latin: 'Os capitatum',
    aliases: ['capitatum', 'os capitatum', 'capitate', 'capitate bone', 'huvudben'],
    swedish: 'Huvudbenet',
    region: 'hand',
    meshNames: ['Capitate bone', 'Capitate bone.001'],
    etymology: 'Latin "caput" = huvud. Största handlovsbenet, med ett tydligt rundat huvud.',
    memoryHook: '"...**Can\'t**..." – Capitate = störst i mitten (kaptenen i handloven).',
  },
  {
    id: 'os_hamatum',
    latin: 'Os hamatum',
    aliases: ['hamatum', 'os hamatum', 'hamate', 'hamate bone', 'hakben'],
    swedish: 'Hakbenet',
    region: 'hand',
    meshNames: ['Hamate bone', 'Hamate bone.001'],
    etymology: 'Latin "hamus" = krok/hake. Har en tydlig benkrok (hamulus) mot handflatan.',
    memoryHook: '"...**Handle**!" – Hamate har en hake!',
  },

  // === PELVIS & LOWER LIMB ===
  {
    id: 'os_coxae',
    latin: 'Os coxae',
    aliases: ['os coxae', 'coxae', 'hip bone', 'höftben', 'pelvis'],
    swedish: 'Höftbenet',
    region: 'pelvis_lower',
    meshNames: ['Hip bone.002', 'Hip bone.003'],
    etymology: 'Latin "coxa" = höft. Består av tre sammanvuxna delar: ilium, ischium och pubis.',
    memoryHook: 'Bildar tillsammans med sacrum hela bäckenskålen.',
  },
  {
    id: 'os_femoris',
    latin: 'Os femoris (Femur)',
    aliases: ['femur', 'os femoris', 'femoris', 'lårben'],
    swedish: 'Lårbenet',
    region: 'pelvis_lower',
    meshNames: ['Femur.002', 'Femur.003'],
    etymology: 'Latin "femur" = lår.',
    memoryHook: 'Kroppens längsta, tyngsta och starkaste ben!',
  },
  {
    id: 'patella',
    latin: 'Patella',
    aliases: ['patella', 'knäskål'],
    swedish: 'Knäskålen',
    region: 'pelvis_lower',
    meshNames: ['Patella', 'Patella.001'],
    etymology: 'Latin "patella" = liten skål / tallrik (diminutiv av patera).',
    memoryHook: 'Kroppens största sesamben – ligger inbäddat i lårmuskelns sena.',
  },
  {
    id: 'tibia',
    latin: 'Tibia',
    aliases: ['tibia', 'skenben'],
    swedish: 'Skenbenet',
    region: 'pelvis_lower',
    meshNames: ['Tibia.002', 'Tibia.003'],
    etymology: 'Latin "tibia" = flöjt (romerska flöjter tillverkades ibland av smala djurben).',
    memoryHook: 'Det tjocka bärande benet på underbenets insida – "tibia = tjockt".',
  },
  {
    id: 'fibula',
    latin: 'Fibula',
    aliases: ['fibula', 'vadben'],
    swedish: 'Vadbenet',
    region: 'pelvis_lower',
    meshNames: ['Fibula.002', 'Fibula.003'],
    etymology: 'Latin "fibula" = spänne / säkerhetsnål.',
    memoryHook: 'Det smala benet på utsidan – tunt som en säkerhetsnål!',
  },

  // === FOOT / TARSUS ===
  {
    id: 'talus',
    latin: 'Talus',
    aliases: ['talus', 'språngben'],
    swedish: 'Språngbenet',
    region: 'foot',
    meshNames: ['Talus', 'Talus.001'],
    etymology: 'Latin "talus" = vrist / tärning (romerska soldater spelade tärning med häst-talus).',
    memoryHook: '**T**iger Cubs Need MILC – sitter högst upp i fotleden och tar emot hela kroppstyngden.',
  },
  {
    id: 'calcaneus',
    latin: 'Calcaneus',
    aliases: ['calcaneus', 'hälben'],
    swedish: 'Hälbenet',
    region: 'foot',
    meshNames: ['Calcaneus', 'Calcaneus.001'],
    etymology: 'Latin "calx" = häl.',
    memoryHook: 'Tiger **C**ubs Need MILC – fotens största ben, hälsenan fäster här.',
  },
  {
    id: 'os_naviculare',
    latin: 'Os naviculare',
    aliases: ['naviculare', 'os naviculare', 'navicular', 'navicular bone'],
    swedish: 'Båtbenet (fot)',
    region: 'foot',
    meshNames: ['Navicular bone', 'Navicular bone.001'],
    etymology: 'Latin "navicula" = liten båt (navis = skepp).',
    memoryHook: 'Tiger Cubs **N**eed MILC – båten på fotens insida framför talus.',
  },
  {
    id: 'os_cuneiforme_mediale',
    latin: 'Os cuneiforme mediale',
    aliases: ['cuneiforme mediale', 'os cuneiforme mediale', 'medial cuneiform', 'medial cuneiform bone'],
    swedish: 'Inre kilformiga benet',
    region: 'foot',
    meshNames: ['Medial cuneiform bone', 'Medial cuneiform bone.001'],
    etymology: 'Latin "cuneus" = kil. Det största av de tre kilbenen på stortåsidan.',
    memoryHook: 'Tiger Cubs Need **M**ILC – bakom stortån (medialt).',
  },
  {
    id: 'os_cuneiforme_intermedium',
    latin: 'Os cuneiforme intermedium',
    aliases: ['cuneiforme intermedium', 'os cuneiforme intermedium', 'intermediate cuneiform', 'intermediate cuneiform bone'],
    swedish: 'Mellersta kilformiga benet',
    region: 'foot',
    meshNames: ['Intermediate cuneiform bone', 'Intermediate cuneiform bone.001'],
    etymology: 'Cuneus = kil, intermedium = i mitten.',
    memoryHook: 'Tiger Cubs Need M**I**LC – klämt i mitten mellan de andra två kilbenen.',
  },
  {
    id: 'os_cuneiforme_laterale',
    latin: 'Os cuneiforme laterale',
    aliases: ['cuneiforme laterale', 'os cuneiforme laterale', 'lateral cuneiform', 'lateral cuneiform bone'],
    swedish: 'Yttre kilformiga benet',
    region: 'foot',
    meshNames: ['Lateral cuneiform bone', 'Lateral cuneiform bone.001'],
    etymology: 'Cuneus = kil, laterale = åt sidan (utåt).',
    memoryHook: 'Tiger Cubs Need MI**L**C – det yttre kilbenet, granne med cuboid.',
  },
  {
    id: 'os_cuboideum',
    latin: 'Os cuboideum',
    aliases: ['cuboideum', 'os cuboideum', 'cuboid', 'cuboid bone', 'tärningsben'],
    swedish: 'Tärningsbenet',
    region: 'foot',
    meshNames: ['Cuboid bone', 'Cuboid bone.001'],
    etymology: 'Grekiska "kybos" = kub / tärning.',
    memoryHook: 'Tiger Cubs Need MIL**C** – sitter på fotens utsida (lilltåsidan).',
  },
];

// Sanitize mesh name the same way Three.js GLTFLoader does (PropertyBinding.sanitizeNodeName)
export function sanitizeMeshName(name: string): string {
  return name.replace(/\s/g, '_').replace(/[.\[\]:\/]/g, '');
}

// Helper: find which BoneEntry owns a given Three.js mesh name
const meshToBoneMap = new Map<string, BoneEntry>();
for (const bone of BONES) {
  for (const m of bone.meshNames) {
    meshToBoneMap.set(m, bone);
    meshToBoneMap.set(sanitizeMeshName(m), bone);
  }
}

export function getBoneByMeshName(meshName: string): BoneEntry | undefined {
  return meshToBoneMap.get(meshName) ?? meshToBoneMap.get(sanitizeMeshName(meshName));
}

// Helper: decide whether a node in Z-Anatomy body.glb is an actual bone (whitelist)
const BONE_WHITELIST_RE =
  /\b(bone|bones|cranium|mandible|maxilla|vomer|hyoid|malleus|incus|stapes|atlas|axis|vertebra|sacrum|coccyx|sternum|xiphoid|rib|clavicle|scapula|humerus|radius|ulna|femur|patella|tibia|fibula|talus|calcaneus|phalanx|metacarpal|metatarsal)\b/i;

const NON_SKELETAL_RE =
  /muscle|bursa|sheath|ligament|tendon|artery|vein|nerve|cartilage|gland|node|fascia|retinaculum|aponeurosis|capsule|meniscus|labrum|disc|pad|membrane|fold|duct|septum|incisor|canine|premolar|molar|tooth/i;

export function isSkeletalMeshName(name: string): boolean {
  if (!name) return false;
  // Normalize Three.js sanitized names (e.g. "Scaphoid_bone001" -> "Scaphoid bone")
  const normalized = name.replace(/_/g, ' ').replace(/\d+$/g, '').trim();
  return BONE_WHITELIST_RE.test(normalized) && !NON_SKELETAL_RE.test(normalized);
}
