import type { BoneRegion } from './bones';

export interface MnemonicStep {
  word: string;
  boneId: string;
  note: string;
}

export interface MnemonicSet {
  id: string;
  title: string;
  subtitle: string;
  region: BoneRegion;
  steps: MnemonicStep[];
}

export const MNEMONICS: MnemonicSet[] = [
  {
    id: 'carpus',
    title: 'Handlovens 8 ben (Carpus)',
    subtitle: '"Some Lovers Try Positions That They Can\'t Handle" – från tumsida till lillfingersida, rad för rad',
    region: 'hand',
    steps: [
      { word: 'Some', boneId: 'os_scaphoideum', note: 'Os scaphoideum (Båtbenet) – vid tummens bas' },
      { word: 'Lovers', boneId: 'os_lunatum', note: 'Os lunatum (Månbenet) – i mitten av första raden' },
      { word: 'Try', boneId: 'os_triquetrum', note: 'Os triquetrum (Trekantiga benet)' },
      { word: 'Positions', boneId: 'os_pisiforme', note: 'Os pisiforme (Ärtbenet) – lilla kulan på lillfingersidan' },
      { word: 'That', boneId: 'os_trapezium', note: 'Os trapezium – möter tummen!' },
      { word: 'They', boneId: 'os_trapezoideum', note: 'Os trapezoideum – bakom pekfingret' },
      { word: "Can't", boneId: 'os_capitatum', note: 'Os capitatum (Huvudbenet) – störst i mitten' },
      { word: 'Handle', boneId: 'os_hamatum', note: 'Os hamatum (Hakbenet) – med sin krok' },
    ],
  },
  {
    id: 'tarsus',
    title: 'Fotrotsbenen (Tarsus)',
    subtitle: '"Tiger Cubs Need MILC" – bakifrån och framåt i foten',
    region: 'foot',
    steps: [
      { word: 'Tiger', boneId: 'talus', note: 'Talus (Språngbenet) – högst upp i fotleden' },
      { word: 'Cubs', boneId: 'calcaneus', note: 'Calcaneus (Hälbenet) – fotens största ben' },
      { word: 'Need', boneId: 'os_naviculare', note: 'Os naviculare (Båtbenet) – på insidan' },
      { word: 'M', boneId: 'os_cuneiforme_mediale', note: 'Os cuneiforme mediale – bakom stortån' },
      { word: 'I', boneId: 'os_cuneiforme_intermedium', note: 'Os cuneiforme intermedium – i mitten' },
      { word: 'L', boneId: 'os_cuneiforme_laterale', note: 'Os cuneiforme laterale – yttre kilbenet' },
      { word: 'C', boneId: 'os_cuboideum', note: 'Os cuboideum (Tärningsbenet) – på utsidan' },
    ],
  },
  {
    id: 'neurocranium',
    title: 'Hjärnskålens 6 ben (PEST OF)',
    subtitle: 'Minnesordet "PEST OF" täcker hela hjärnskålen',
    region: 'head',
    steps: [
      { word: 'P', boneId: 'os_parietale', note: 'Os parietale (Hjässbenet) – sidoväggar/tak' },
      { word: 'E', boneId: 'os_ethmoidale', note: 'Os ethmoidale (Silbenet) – mellan ögonhålorna' },
      { word: 'S', boneId: 'os_sphenoidale', note: 'Os sphenoidale (Kilbenet) – fjärilen i skallbasen' },
      { word: 'T', boneId: 'os_temporale', note: 'Os temporale (Tinningbenet) – vid örat' },
      { word: 'O', boneId: 'os_occipitale', note: 'Os occipitale (Nackbenet) – baktill' },
      { word: 'F', boneId: 'os_frontale', note: 'Os frontale (Pannbenet) – framtill' },
    ],
  },
];
