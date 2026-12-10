export type GroupId = 'group1' | 'group2' | 'group3' | 'group4';

export type LandmarkId = 'school' | 'temple' | 'stonehouse' | 'lighthouse';

export type RoleType = 'repA' | 'repB' | 'viewer';

export type AnimalId =
  | 'green_turtle'
  | 'spinner_dolphin'
  | 'black_kite'
  | 'xenograpsus_crab'
  | 'kishinouye_skink'
  | 'purple_crow'
  | 'reef_octopus'
  | 'explorer';

export type StepNumber = 1 | 2 | 3 | 4;

export interface AnimalProfile {
  id: AnimalId;
  emoji: string;
  name: string;
  title: string;
  roleDesc: string;
  hintBubble: string;
  color: string;
  habitat: string;
}

export interface QuizQuestion {
  id: string;
  scenario: string;
  options: {
    label: string;
    weights: Partial<Record<AnimalId, number>>;
  }[];
}

export interface LandmarkInfo {
  id: LandmarkId;
  code: string;
  name: string;
  subName: string;
  islandSubLabel: string;
  envTraits: string;
  culturalContext: string;
  futureTask: string;
  designKeywords: string[];
  windRiskLevel: 'high' | 'medium';
  floodRiskLevel: 'high' | 'medium' | 'low';
  defaultOldPhoto: string;
  defaultOldPhotoLabel: string;
  default2026Photo: string;
  coords: { x: number; y: number };
}

export interface SixDimensionsConfig {
  dim1Env: LandmarkId;
  dim2Spatial: string;
  dim3Form: string;
  dim4OldNew: string;
  dim5Materials: string[];
  dim6Imagery: string;
}

export interface FutureLabConfig {
  structureType: 'traditional_stone' | 'elevated_wave' | 'modular_floating';
  antiSaltLouvers: boolean;
  rainwaterDesalination: boolean;
  waveWindMicrogrid: boolean;
  populationCapacity: number;
  windSpeedLevel: number; // 1 ~ 15 Beaufort scale
  tideHeightMeters: number; // 0.5 ~ 4.5 m
}

export interface ArChecklistState {
  downloadedWhiteBg: boolean;
  removedBgPng: boolean;
  importedTripo3D: boolean;
  exportedGlbToAr: boolean;
}

export interface GroupState {
  groupId: GroupId;
  groupName: string;
  selectedLandmark: LandmarkId;
  siteSelectionNote: string;
  aestheticNote: string;
  activeStep: StepNumber;
  // Step 2
  uploadedOldPhotoUrl: string | null;
  uploadedOldPhotoName: string | null;
  uploadedModernPhotoUrl: string | null;
  uploadedModernPhotoName: string | null;
  timeSliderPos: number;
  oldPhotoOpacity: number;
  landscapeNote: string;
  // Step 3
  dimensions: SixDimensionsConfig;
  futureLab: FutureLabConfig;
  tripoPromptMode: boolean;
  uploadedAiImageUrl: string | null;
  uploadedAiImageName: string | null;
  // Step 4
  arChecklist: ArChecklistState;
  uploadedGlbName: string | null;
  uploadedCutout2dUrl: string | null;
  uploadedCutout2dName: string | null;
  uploadedStructure3dUrl: string | null;
  uploadedStructure3dName: string | null;
  arProposalSummary: string;
  // Sync & Locking
  activeLocks: {
    repA?: { holderName: string; field: string | null; updatedAt: number };
    repB?: { holderName: string; field: string | null; updatedAt: number };
  };
  updatedAt: number;
}

export interface GovernanceVerdict {
  culturalScore: number;
  culturalWarnings: string[];
  ecologicalScore: number;
  ecologicalWarnings: string[];
  structuralScore: number;
  structuralWarnings: string[];
  energySelfSufficiency: number;
  overallPass: boolean;
}

export type AvatarOutfitId =
  | 'marine_sailor'
  | 'eco_ranger'
  | 'sunrise_hoodie'
  | 'architect_coat';

export type AvatarHatId =
  | 'none'
  | 'straw_hat'
  | 'sailor_cap'
  | 'hard_hat'
  | 'bunny_ears';

export type AvatarAccessoryId =
  | 'none'
  | 'backpack'
  | 'camera'
  | 'telescope'
  | 'blueprint';

export interface AvatarConfig {
  outfit: AvatarOutfitId;
  hat: AvatarHatId;
  accessory: AvatarAccessoryId;
}

export interface UserSession {
  animalId: AnimalId;
  groupId: GroupId;
  role: RoleType;
  displayName: string;
  passcodeVerified: boolean;
  avatar?: AvatarConfig;
}
