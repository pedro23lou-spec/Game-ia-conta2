export type FurnitureType =
  | 'fridge'
  | 'mat'
  | 'bed'
  | 'easel'
  | 'computer'
  | 'diary'
  | 'ball'
  | 'sofa'
  | 'table'
  | 'bookshelf'
  | 'kitchen_sink'
  | 'kitchen_counter'
  | 'kitchen_stove'
  | 'rug_living'
  | 'rug_bathroom'
  | 'shower_basic'
  | 'shower_electric'
  | 'bathtub'
  | 'ofuro'
  | 'grass_tuft'
  | 'pebble_stone'
  | 'wildflower'
  | 'bush'
  | 'fishing_rod'
  | 'basketball_hoop'
  | 'arcade_cabinet'
  | 'acoustic_guitar'
  | 'bed_comfy'
  | 'nightstand_lamp';

export type TimeOfDay = 'day' | 'dusk' | 'night';

export type WeatherType = 'sunny' | 'cloudy' | 'rainy';

export type PetStatusState =
  | 'WANDERING'
  | 'WALKING_TO_OBJECT'
  | 'EATING'
  | 'HUNGRY_COMPLAINT'
  | 'SLEEPING'
  | 'INSPIRING'
  | 'PAINTING'
  | 'BROWSING'
  | 'WRITING_DIARY'
  | 'PLAYING_BALL'
  | 'HARVESTING_GARDEN'
  | 'BATHING'
  | 'WORKING'
  | 'CALLING_PLAYER';

export type ComputerActivity = 'gaming' | 'videos' | 'research' | 'sus';

export type SeedType = 'carrot' | 'tomato' | 'sunflower' | 'golden';

export interface GardenPlot {
  id: string;
  x: number;
  y: number;
  seed: SeedType | null;
  stage: 0 | 1 | 2 | 3;
  watered: boolean;
  growthProgress: number;
  /** Real-time timestamp (ms) when the watered plant finishes growing to stage 3 */
  growthEndTime?: number;
}

export type TraitKey =
  | 'curioso'
  | 'nerd'
  | 'filosofo'
  | 'artistico'
  | 'carinhoso'
  | 'trabalhador'
  | 'preguicoso';

export interface PetTraits {
  curioso: number;
  nerd: number;
  filosofo: number;
  artistico: number;
  carinhoso: number;
  trabalhador: number;
  preguicoso: number;
}

export type PetGender = 'masculino' | 'feminino';

export type InitialTemperament =
  | 'fofinho'
  | 'rabugento'
  | 'descolado'
  | 'intelectual';

export type EvolutionStage = 'baixa' | 'media' | 'parceirao';

export type BodyShape = 'round' | 'boxy_robot' | 'ghost_tail' | 'chubby';
export type EarType = 'cat' | 'bat_pointed' | 'bear_round' | 'antennas' | 'horns' | 'none';
export type BackFeature = 'bat_wings' | 'angel_wings' | 'tail' | 'jetpack' | 'none';
export type FaceFeature = 'cute_eyes' | 'robot_visor' | 'fangs' | 'beak';
export type AccessoryStyle =
  | 'scarf'
  | 'crown'
  | 'bow'
  | 'glasses'
  | 'cap'
  | 'sunglasses'
  | 'headphones'
  | 'none';

export interface PetAppearance {
  primaryColor: string;
  secondaryColor: string;
  eyeColor: string;
  accentColor?: string;
  bodyShape: BodyShape;
  earType: EarType;
  backFeature: BackFeature;
  faceFeature: FaceFeature;
  accessory: AccessoryStyle;
  descriptionPrompt?: string;
}

export interface Vec2 {
  x: number;
  y: number;
}

export type LeisureActivityKey = 'easel' | 'computer' | 'ball' | 'diary' | 'garden';

export interface PlacedFurniture {
  id: string;
  type: FurnitureType;
  x: number;
  y: number;
  foodStock: number;
  maxFoodStock: number;
  /** Optional orientation in degrees for future rotation system (default 0) */
  rotation?: 0 | 90 | 180 | 270;
  /** Optional custom tint color for future painting system */
  color?: string;
  /** 0..1 temporary novelty boost when newly placed on the map */
  noveltyBoost?: number;
  /** True for initial free house furniture */
  isStarter?: boolean;
}

export interface PetState {
  name: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  appearance: PetAppearance;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lookX: number;
  lookY: number;
  /** 0..100 where 100 is full and < 35 triggers hunger seeking */
  hunger: number;
  /** 0..100 where 100 is rested and < 30 triggers sleep seeking */
  energy: number;
  /** 0..100 mental energy consumed by painting, browsing, and writing diary */
  mentalEnergy: number;
  /** 0..100 physical hygiene (drops over time, restored by pond bath) */
  hygiene: number;
  /** 0..100 physical health affected by sedentary habits vs exercise/natural food */
  health: number;
  /** 0..100 creative inspiration / happiness gauge */
  inspiration: number;
  /** 0..100 internal boredom */
  boredom: number;
  /** 0..100 player-pet affinity */
  affinity: number;
  traits: PetTraits;
  workCount: number;
  /** Cumulative count of severe neglect incidents (0% hunger or filthy hygiene) */
  neglectCount: number;
  activeComputerActivity: ComputerActivity | null;
  activeWorkReward: number;
  activeWorkLabel: string | null;
  /** Real-time timestamp (ms) when active work finishes */
  workEndTime?: number;
  /** Real-time timestamp (ms) when active sleep finishes */
  sleepEndTime?: number;
  targetPlotId: string | null;
  /** Seconds remaining while grumpy after being caught or neglected */
  grumpyTimer: number;
  /** Seconds remaining with happy closed eyes during petting/praise */
  happyEyesTimer: number;
  /** Seconds remaining where pet movement is paused for direct interaction */
  interactionPauseTimer: number;
  /** Cooldown before pet proactively walks up to seek affection again */
  affectionSeekCooldown: number;
  /** Short rolling memory log of recent events for chat & diary */
  recentEvents: string[];
  /** Compact evolutionary long-term memory summary (up to 400 chars) */
  longTermMemory: string;
  /** Timestamp (ms) of last persisted activity */
  lastActiveAt?: number;
  state: PetStatusState;
  stateTimer: number;
  targetFurnitureId: string | null;
  path: Vec2[];
  bubbleText: string | null;
  bubbleKind: 'speech' | 'thought' | 'icon';
  bubbleTimer: number;
  isLookingAtScreen: boolean;
  blinkTimer: number;
  isBlinking: boolean;
  walkCycle: number;
  paintCooldown: number;
  computerCooldown: number;
  diaryCooldown: number;
  ballCooldown: number;
  workCooldown: number;
  pendingDiaryEntry: boolean;
  secondsWithoutAttention: number;
  lastUsedActivityType: LeisureActivityKey | null;
  consecutiveUseCount: number;
  satiationMap: Partial<Record<LeisureActivityKey, number>>;
}

export interface ArtworkEntry {
  id: string;
  title: string;
  explanation: string;
  svg: string;
  mood: string;
  timeOfDay: TimeOfDay;
  createdAt: number;
  isCollaborative?: boolean;
}

export interface DiscoveryEntry {
  id: string;
  topic: string;
  learned: string;
  traitKey: TraitKey;
  traitDelta: number;
  mood: string;
  createdAt: number;
}

export interface DiaryEntry {
  id: string;
  title: string;
  content: string;
  mood: string;
  affinityAtTime: number;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'pet';
  text: string;
  createdAt: number;
}

export interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ZoneArea {
  id: string;
  label: string;
  floor: 'wood-warm' | 'wood-cozy' | 'tile-kitchen' | 'tile-bathroom' | 'grass';
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FurnitureCatalogItem {
  type: FurnitureType;
  name: string;
  shortName: string;
  description: string;
  radius: number;
  price: number;
  sellPrice?: number;
}

export interface WorkGig {
  id: string;
  title: string;
  durationSec: number;
  rewardCoins: number;
  energyCost: number;
  mentalCost: number;
  healthDelta: number;
  traitBoost: TraitKey;
}
