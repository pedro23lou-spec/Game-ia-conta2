import type {
  AccessoryStyle,
  FurnitureCatalogItem,
  FurnitureType,
  GardenPlot,
  PetAppearance,
  PlacedFurniture,
  SeedType,
  TimeOfDay,
  Vec2,
  WallRect,
  WorkGig,
  ZoneArea,
} from '../types/game';

export const WORLD_WIDTH = 1400;
export const WORLD_HEIGHT = 1000;
export const NAV_CELL_SIZE = 40;
export const NAV_COLS = WORLD_WIDTH / NAV_CELL_SIZE; // 35
export const NAV_ROWS = WORLD_HEIGHT / NAV_CELL_SIZE; // 25

export const WORK_GATE = {
  x: 1356,
  y: 520,
  approachX: 1300,
  approachY: 520,
  radius: 40,
};

export const DEFAULT_APPEARANCE: PetAppearance = {
  primaryColor: '#FFE3BF',
  secondaryColor: '#F6C08E',
  eyeColor: '#2B1B12',
  accentColor: '#E07A5F',
  bodyShape: 'round',
  earType: 'bear_round',
  backFeature: 'tail',
  faceFeature: 'cute_eyes',
  accessory: 'none',
  descriptionPrompt: 'Bichinho clássico aconchegante cor de caramelo',
};

export const FURNITURE_CATALOG: Record<FurnitureType, FurnitureCatalogItem> = {
  fridge: {
    type: 'fridge',
    name: 'Geladeira Básica',
    shortName: 'Geladeira',
    description: 'Armazena comida para o pet comer quando sentir fome.',
    radius: 26,
    price: 80,
  },
  mat: {
    type: 'mat',
    name: 'Cama Simples',
    shortName: 'Cama Simples',
    description: 'Um colchonete básico e aconchegante para descansar.',
    radius: 28,
    price: 60,
  },
  bed: {
    type: 'bed',
    name: 'Cama Macia',
    shortName: 'Cama Macia',
    description: 'Super confortável! Recupera Energia e Energia Mental muito mais rápido.',
    radius: 32,
    price: 85,
  },
  easel: {
    type: 'easel',
    name: 'Cavalete de Pintura',
    shortName: 'Cavalete',
    description: 'Desbloqueia desenhos autônomos e sessões em parceria.',
    radius: 28,
    price: 65,
  },
  computer: {
    type: 'computer',
    name: 'Computador Básico',
    shortName: 'Computador',
    description: 'Jogos, vídeos, pesquisas reais e curiosidades na internet.',
    radius: 28,
    price: 90,
  },
  diary: {
    type: 'diary',
    name: 'Diário Secreto',
    shortName: 'Diário',
    description: 'O pet escreve segredos sinceros sobre você. Cuidado ao ler escondido!',
    radius: 24,
    price: 50,
  },
  ball: {
    type: 'ball',
    name: 'Bola de Futebol',
    shortName: 'Bola',
    description: 'Melhora a Saúde do pet e libera o minigame de pênaltis!',
    radius: 22,
    price: 50,
  },
  sofa: {
    type: 'sofa',
    name: 'Sofá Confortável',
    shortName: 'Sofá',
    description: 'Sofá macio de sala para deixar o ambiente super acolhedor.',
    radius: 30,
    price: 80,
  },
  table: {
    type: 'table',
    name: 'Mesinha de Centro',
    shortName: 'Mesinha',
    description: 'Mesinha de madeira com xícara de café e livro decorativo.',
    radius: 22,
    price: 50,
  },
  bookshelf: {
    type: 'bookshelf',
    name: 'Estante de Livros',
    shortName: 'Estante',
    description: 'Estante cheia de livros coloridos para decorar o cômodo.',
    radius: 26,
    price: 70,
  },
  kitchen_sink: {
    type: 'kitchen_sink',
    name: 'Módulo Pia de Cozinha',
    shortName: 'Pia',
    description: 'Módulo 1x1 com cuba de inox e torneira para lavar as mãos e a louça.',
    radius: 18,
    price: 50,
    sellPrice: 25,
  },
  kitchen_counter: {
    type: 'kitchen_counter',
    name: 'Balcão de Preparo',
    shortName: 'Balcão',
    description: 'Bancada lisa 1x1 de madeira e mármore para montar sua cozinha modular.',
    radius: 18,
    price: 35,
    sellPrice: 18,
  },
  kitchen_stove: {
    type: 'kitchen_stove',
    name: 'Módulo Fogão / Cooktop',
    shortName: 'Fogão',
    description: 'Módulo 1x1 com bocas de fogão para completar sua cozinha.',
    radius: 18,
    price: 60,
    sellPrice: 30,
  },
  rug_living: {
    type: 'rug_living',
    name: 'Tapete da Sala',
    shortName: 'Tapete Sala',
    description: 'Tapete macio e aconchegante para decorar a sala ou outros cômodos.',
    radius: 26,
    price: 25,
    sellPrice: 12,
  },
  rug_bathroom: {
    type: 'rug_bathroom',
    name: 'Tapete de Banheiro',
    shortName: 'Tapete Banheiro',
    description: 'Tapetinho azul macio e absorvente para o piso do banheiro.',
    radius: 20,
    price: 20,
    sellPrice: 10,
  },
  shower_basic: {
    type: 'shower_basic',
    name: 'Chuveiro Simples',
    shortName: 'Chuveiro',
    description: 'Banho prático no Banheiro. Restaura 100% da Higiene do pet.',
    radius: 24,
    price: 60,
  },
  shower_electric: {
    type: 'shower_electric',
    name: 'Chuveiro Elétrico',
    shortName: 'Chuveiro Elét.',
    description: 'Água quentinha! Restaura 100% da Higiene, +10 Mental e +8 Felicidade.',
    radius: 24,
    price: 80,
  },
  bathtub: {
    type: 'bathtub',
    name: 'Banheira de Espuma',
    shortName: 'Banheira',
    description: 'Banho relaxante com espuma! 100% Higiene, +15 Mental e +12 Felicidade.',
    radius: 30,
    price: 115,
  },
  ofuro: {
    type: 'ofuro',
    name: 'Ofurô',
    shortName: 'Ofurô',
    description: 'Ofurô terapêutico de madeira! 100% Higiene, +22 Mental, +16 Felicidade e +6 Saúde.',
    radius: 28,
    price: 160,
  },
  grass_tuft: {
    type: 'grass_tuft',
    name: 'Tufo de Mato',
    shortName: 'Matinho',
    description: 'Tufo verdinho de grama natural para deixar o quintal mais vivo.',
    radius: 14,
    price: 5,
  },
  pebble_stone: {
    type: 'pebble_stone',
    name: 'Pedrinha de Caminho',
    shortName: 'Pedrinha',
    description: 'Pedra lisa de jardim para montar trilhas pelo gramado.',
    radius: 14,
    price: 8,
  },
  wildflower: {
    type: 'wildflower',
    name: 'Florzinha Silvestre',
    shortName: 'Florzinha',
    description: 'Florzinha colorida que balança ao vento no quintal.',
    radius: 14,
    price: 10,
  },
  bush: {
    type: 'bush',
    name: 'Arbusto Decorativo',
    shortName: 'Arbusto',
    description: 'Arbusto fofinho com folhas e micro flores para o jardim.',
    radius: 18,
    price: 15,
  },
  fishing_rod: {
    type: 'fishing_rod',
    name: 'Vara de Pesca',
    shortName: 'Vara de Pesca',
    description: 'Item de quintal! Libera Pescaria no lago (+3 Afinidade e Peixe Fresco ou +25 moedas).',
    radius: 20,
    price: 180,
    sellPrice: 90,
  },
  basketball_hoop: {
    type: 'basketball_hoop',
    name: 'Tabela de Basquete',
    shortName: 'Basquete',
    description: 'Item de quintal! Libera 5 arremessos de Basquete (+3 Afinidade e +5% Saúde).',
    radius: 26,
    price: 300,
    sellPrice: 150,
  },
  arcade_cabinet: {
    type: 'arcade_cabinet',
    name: 'Mini Fliperama Retrô',
    shortName: 'Fliperama',
    description: 'Item de interior! Libera o minigame Flappy Pet (+3 Afinidade, +10% Mental e até +20 moedas).',
    radius: 24,
    price: 450,
    sellPrice: 225,
  },
  acoustic_guitar: {
    type: 'acoustic_guitar',
    name: 'Violão Acústico',
    shortName: 'Violão',
    description: 'Item de interior! Libera Memória Musical (+3 Afinidade e +10% Inspiração).',
    radius: 22,
    price: 280,
    sellPrice: 140,
  },
  bed_comfy: {
    type: 'bed_comfy',
    name: 'Cama Confortável',
    shortName: 'Cama Luxo',
    description: 'Colchão premium super macio! Recarrega a Energia 2x mais rápido ao dormir.',
    radius: 32,
    price: 320,
    sellPrice: 160,
  },
  nightstand_lamp: {
    type: 'nightstand_lamp',
    name: 'Luminária & Criado-Mudo',
    shortName: 'Luminária',
    description: 'Ilumina a casa à noite e dá bônus passivo contínuo de Energia Mental e Inspiração.',
    radius: 20,
    price: 220,
    sellPrice: 110,
  },
};

export interface AccessoryCatalogItem {
  id: Exclude<AccessoryStyle, 'none'>;
  name: string;
  price?: number;
  description: string;
}

export const ACCESSORY_SHOP_ITEMS: AccessoryCatalogItem[] = [
  {
    id: 'cap',
    name: 'Boné Estiloso',
    price: 120,
    description: 'Boné aba curva estiloso para o seu pet usar pelo cenário.',
  },
  {
    id: 'sunglasses',
    name: 'Óculos de Sol',
    price: 150,
    description: 'Óculos escuros cheios de atitude para os dias ensolarados.',
  },
  {
    id: 'headphones',
    name: 'Fone de Ouvido',
    price: 200,
    description: 'Headphone aconchegante para curtir música o dia inteiro.',
  },
];

export const ACCESSORY_LABELS: Record<AccessoryStyle, string> = {
  none: 'Sem Acessório',
  scarf: 'Cachecol',
  crown: 'Coroa',
  bow: 'Lacinho',
  glasses: 'Óculos',
  cap: 'Boné',
  sunglasses: 'Óculos de Sol',
  headphones: 'Fone de Ouvido',
};

export function isNaturalYardDecor(type: FurnitureType): boolean {
  return (
    type === 'grass_tuft' ||
    type === 'pebble_stone' ||
    type === 'wildflower' ||
    type === 'bush'
  );
}

export function isYardOnlyMinigame(type: FurnitureType): boolean {
  return type === 'fishing_rod' || type === 'basketball_hoop';
}

export function isYardOnlyFurniture(type: FurnitureType): boolean {
  return isNaturalYardDecor(type) || isYardOnlyMinigame(type);
}

export function isIndoorOnlyFurniture(type: FurnitureType): boolean {
  return (
    type === 'arcade_cabinet' ||
    type === 'acoustic_guitar' ||
    type === 'nightstand_lamp'
  );
}

export function isModularKitchenFurniture(type: FurnitureType): boolean {
  return (
    type === 'kitchen_sink' ||
    type === 'kitchen_counter' ||
    type === 'kitchen_stove'
  );
}

export function isRugFurniture(type: FurnitureType): boolean {
  return type === 'rug_living' || type === 'rug_bathroom';
}

export function getFurnitureSellPrice(type: FurnitureType): number {
  if (isNaturalYardDecor(type)) return 0;
  const info = FURNITURE_CATALOG[type];
  if (typeof info.sellPrice === 'number') return info.sellPrice;
  return Math.floor(info.price * 0.5);
}

export function isBathFurniture(type: FurnitureType): boolean {
  return (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'ofuro'
  );
}

export const BATHROOM_BOUNDS = {
  x: 620,
  y: 700,
  w: 232,
  h: 212,
};

export interface SeedInfo {
  type: SeedType;
  name: string;
  price: number;
  growthSeconds: number;
  harvestCoins?: number;
  description: string;
}

export const SEED_CATALOG: Record<SeedType, SeedInfo> = {
  carrot: {
    type: 'carrot',
    name: 'Semente de Cenoura',
    price: 12,
    growthSeconds: 22,
    description: 'Alimento natural: +30 Fome e +15 Saúde quando o pet colher.',
  },
  tomato: {
    type: 'tomato',
    name: 'Semente de Tomate',
    price: 15,
    growthSeconds: 26,
    description: 'Alimento suculento: +35 Fome e +18 Saúde.',
  },
  sunflower: {
    type: 'sunflower',
    name: 'Semente de Girassol',
    price: 18,
    growthSeconds: 24,
    description: 'Flor radiante: +20 Inspiração e +14 Energia Mental ao admirar.',
  },
  golden: {
    type: 'golden',
    name: 'Semente Dourada',
    price: 60,
    growthSeconds: 32,
    harvestCoins: 140,
    description: 'Fruto dourado raro: ao colher, vende direto por +140 moedas!',
  },
};

export const WORK_GIGS: WorkGig[] = [
  {
    id: 'delivery',
    title: 'Entregador de Bicicleta',
    durationSec: 45,
    rewardCoins: 14,
    energyCost: 14,
    mentalCost: 6,
    healthDelta: 6,
    traitBoost: 'trabalhador',
  },
  {
    id: 'cafe',
    title: 'Ajudante de Café',
    durationSec: 65,
    rewardCoins: 20,
    energyCost: 12,
    mentalCost: 10,
    healthDelta: 0,
    traitBoost: 'carinhoso',
  },
  {
    id: 'freelancer',
    title: 'Freelancer Digital',
    durationSec: 85,
    rewardCoins: 28,
    energyCost: 10,
    mentalCost: 16,
    healthDelta: -2,
    traitBoost: 'nerd',
  },
];

export const DEFAULT_GARDEN_PLOTS: GardenPlot[] = [
  { id: 'plot-1', x: 970, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
  { id: 'plot-2', x: 1090, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
  { id: 'plot-3', x: 1210, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
];

export const DEFAULT_FURNITURE: PlacedFurniture[] = [
  {
    id: 'starter-fridge',
    type: 'fridge',
    x: 820,
    y: 140,
    foodStock: 2,
    maxFoodStock: 4,
    isStarter: true,
  },
  {
    id: 'starter-mat',
    type: 'mat',
    x: 180,
    y: 180,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-diary',
    type: 'diary',
    x: 380,
    y: 140,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-computer',
    type: 'computer',
    x: 140,
    y: 420,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-shower',
    type: 'shower_basic',
    x: 820,
    y: 740,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-sofa',
    type: 'sofa',
    x: 140,
    y: 700,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-table',
    type: 'table',
    x: 260,
    y: 700,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-bookshelf',
    type: 'bookshelf',
    x: 500,
    y: 860,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-sink',
    type: 'kitchen_sink',
    x: 580,
    y: 140,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-counter',
    type: 'kitchen_counter',
    x: 620,
    y: 140,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-stove',
    type: 'kitchen_stove',
    x: 660,
    y: 140,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-rug-living',
    type: 'rug_living',
    x: 340,
    y: 700,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-rug-bathroom',
    type: 'rug_bathroom',
    x: 740,
    y: 740,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  { id: 'yard-pebble-1', type: 'pebble_stone', x: 940, y: 620, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-2', type: 'pebble_stone', x: 1020, y: 620, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-3', type: 'pebble_stone', x: 1060, y: 580, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-4', type: 'pebble_stone', x: 1140, y: 500, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-5', type: 'pebble_stone', x: 1220, y: 500, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-6', type: 'pebble_stone', x: 1140, y: 420, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-1', type: 'grass_tuft', x: 940, y: 260, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-2', type: 'grass_tuft', x: 1260, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-3', type: 'grass_tuft', x: 980, y: 460, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-4', type: 'grass_tuft', x: 1300, y: 660, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-5', type: 'grass_tuft', x: 940, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-1', type: 'wildflower', x: 980, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-2', type: 'wildflower', x: 1260, y: 340, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-3', type: 'wildflower', x: 1060, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-4', type: 'wildflower', x: 1220, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-bush-1', type: 'bush', x: 940, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-bush-2', type: 'bush', x: 1300, y: 860, foodStock: 0, maxFoodStock: 0 },
];

export function isStarterFurniture(item: PlacedFurniture): boolean {
  return Boolean(item.isStarter || item.id.startsWith('starter-'));
}

export const ZONES: ZoneArea[] = [
  {
    id: 'yard',
    label: 'Quintal',
    floor: 'grass',
    x: 0,
    y: 0,
    w: WORLD_WIDTH,
    h: WORLD_HEIGHT,
  },
  {
    id: 'bedroom',
    label: 'Quarto',
    floor: 'wood-cozy',
    x: 80,
    y: 80,
    w: 380,
    h: 400,
  },
  {
    id: 'kitchen',
    label: 'Cozinha',
    floor: 'tile-kitchen',
    x: 460,
    y: 80,
    w: 400,
    h: 400,
  },
  {
    id: 'living',
    label: 'Sala de Estar',
    floor: 'wood-warm',
    x: 80,
    y: 480,
    w: 780,
    h: 440,
  },
  {
    id: 'bathroom',
    label: 'Banheiro',
    floor: 'tile-bathroom',
    x: 612,
    y: 692,
    w: 248,
    h: 228,
  },
];

export const WALLS: WallRect[] = [
  { x: 72, y: 72, w: 796, h: 20 },
  { x: 72, y: 72, w: 20, h: 856 },
  { x: 72, y: 912, w: 796, h: 20 },
  { x: 852, y: 72, w: 20, h: 448 },
  { x: 852, y: 668, w: 20, h: 264 },

  { x: 452, y: 88, w: 16, h: 132 },
  { x: 452, y: 340, w: 16, h: 140 },

  { x: 88, y: 472, w: 122, h: 16 },
  { x: 330, y: 472, w: 130, h: 16 },

  { x: 460, y: 472, w: 100, h: 16 },
  { x: 720, y: 472, w: 140, h: 16 },

  // Bathroom partition walls (88px doorway gap at x=682..770)
  { x: 604, y: 684, w: 16, h: 236 },
  { x: 604, y: 684, w: 78, h: 16 },
  { x: 770, y: 684, w: 90, h: 16 },
];

export interface StaticObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pond';
}

export const STATIC_OBSTACLES: StaticObstacle[] = [
  { x: 1060, y: 200, w: 165, h: 125, kind: 'pond' },
];

export function getTimeOfDayFromClock(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function isPointBlocked(x: number, y: number, padding = 18): boolean {
  if (x < 42 + padding || x > WORLD_WIDTH - 42 - padding) return true;
  if (y < 42 + padding || y > WORLD_HEIGHT - 42 - padding) return true;

  for (const wall of WALLS) {
    if (
      rectsOverlap(
        x - padding,
        y - padding,
        padding * 2,
        padding * 2,
        wall.x,
        wall.y,
        wall.w,
        wall.h
      )
    ) {
      return true;
    }
  }

  for (const obs of STATIC_OBSTACLES) {
    if (
      rectsOverlap(
        x - padding,
        y - padding,
        padding * 2,
        padding * 2,
        obs.x,
        obs.y,
        obs.w,
        obs.h
      )
    ) {
      return true;
    }
  }

  return false;
}

export function isInsideBathroom(x: number, y: number, radius = 16): boolean {
  return (
    x - radius >= BATHROOM_BOUNDS.x &&
    x + radius <= BATHROOM_BOUNDS.x + BATHROOM_BOUNDS.w &&
    y - radius >= BATHROOM_BOUNDS.y &&
    y + radius <= BATHROOM_BOUNDS.y + BATHROOM_BOUNDS.h
  );
}

export function canPlaceFurniture(
  x: number,
  y: number,
  radius: number,
  existing: PlacedFurniture[],
  ignoreId?: string,
  furnitureType?: FurnitureType
): boolean {
  const isRug = Boolean(furnitureType && isRugFurniture(furnitureType));
  if (isPointBlocked(x, y, isRug ? 16 : radius * 0.75)) {
    return false;
  }

  if (isRug) {
    const insideHouse = x > 88 && x < 856 && y > 88 && y < 916;
    if (!insideHouse) {
      return false;
    }
    for (const item of existing) {
      if (ignoreId && item.id === ignoreId) continue;
      if (!isRugFurniture(item.type)) continue;
      const itemRadius = FURNITURE_CATALOG[item.type].radius;
      const dist = Math.hypot(x - item.x, y - item.y);
      if (dist < radius + itemRadius + 6) {
        return false;
      }
    }
    return true;
  }

  if (furnitureType && isBathFurniture(furnitureType) && !isInsideBathroom(x, y, radius * 0.75)) {
    return false;
  }

  if (furnitureType && isYardOnlyFurniture(furnitureType)) {
    const insideHouse = x > 68 && x < 876 && y > 68 && y < 936;
    if (insideHouse) {
      return false;
    }
  }

  if (furnitureType && isIndoorOnlyFurniture(furnitureType)) {
    const insideHouse = x > 88 && x < 856 && y > 88 && y < 916;
    if (!insideHouse) {
      return false;
    }
  }

  const doorwayZones = [
    { x: 830, y: 515, w: 60, h: 160 },
    { x: 430, y: 215, w: 60, h: 130 },
    { x: 205, y: 450, w: 130, h: 60 },
    { x: 555, y: 450, w: 170, h: 60 },
    { x: 676, y: 662, w: 100, h: 58 },
    // Keep garden plots and work gate clear
    { x: 915, y: 710, w: 350, h: 100 },
    { x: 1270, y: 465, w: 105, h: 110 },
  ];
  for (const d of doorwayZones) {
    if (rectsOverlap(x - radius, y - radius, radius * 2, radius * 2, d.x, d.y, d.w, d.h)) {
      return false;
    }
  }

  const isYardNatural = Boolean(furnitureType && isNaturalYardDecor(furnitureType));
  const isModularKitchen = Boolean(furnitureType && isModularKitchenFurniture(furnitureType));
  for (const item of existing) {
    if (ignoreId && item.id === ignoreId) continue;
    // Flat floor rugs never block standing furniture above them
    if (isRugFurniture(item.type)) continue;
    const itemRadius = FURNITURE_CATALOG[item.type].radius;
    const dist = Math.hypot(x - item.x, y - item.y);
    const bothModularKitchen = isModularKitchen && isModularKitchenFurniture(item.type);
    const minSpacing =
      isYardNatural || isNaturalYardDecor(item.type) || bothModularKitchen ? 2 : 14;
    if (dist < radius + itemRadius + minSpacing) {
      return false;
    }
  }

  return true;
}

export function snapToGridCenter(x: number, y: number): Vec2 {
  const col = Math.max(1, Math.min(NAV_COLS - 2, Math.floor(x / NAV_CELL_SIZE)));
  const row = Math.max(1, Math.min(NAV_ROWS - 2, Math.floor(y / NAV_CELL_SIZE)));
  return {
    x: col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
    y: row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
  };
}

export function findFirstValidGridSpot(
  type: FurnitureType,
  existing: PlacedFurniture[],
  preferPos?: Vec2
): Vec2 {
  const radius = FURNITURE_CATALOG[type].radius;
  const bathOnly = isBathFurniture(type);
  const yardOnly = isYardOnlyFurniture(type);
  const indoorOnly = isIndoorOnlyFurniture(type);
  const kitchenBlock = isModularKitchenFurniture(type);
  const anchor = bathOnly || type === 'rug_bathroom'
    ? { x: 740, y: 780 }
    : type === 'fishing_rod'
      ? { x: 1020, y: 260 }
      : type === 'basketball_hoop'
        ? { x: 1100, y: 460 }
        : yardOnly
          ? { x: 1060, y: 460 }
          : kitchenBlock
            ? { x: 620, y: 180 }
            : type === 'rug_living'
              ? { x: 340, y: 700 }
              : type === 'bed_comfy' || type === 'nightstand_lamp'
                ? { x: 240, y: 200 }
                : preferPos ?? { x: 380, y: 660 };

  const candidates: Vec2[] = [];
  const startCol = bathOnly ? 15 : yardOnly ? 22 : 2;
  const endCol = bathOnly ? 20 : yardOnly ? 32 : 21;
  const startRow = bathOnly ? 17 : 2;
  const endRow = 22;

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      if (canPlaceFurniture(cx, cy, radius, existing, undefined, type)) {
        candidates.push({ x: cx, y: cy });
      }
    }
  }

  if (candidates.length === 0 && !bathOnly && !yardOnly && !indoorOnly && !isRugFurniture(type)) {
    for (let row = 2; row <= 22; row++) {
      for (let col = 22; col <= 32; col++) {
        const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        if (canPlaceFurniture(cx, cy, radius, existing, undefined, type)) {
          candidates.push({ x: cx, y: cy });
        }
      }
    }
  }

  if (candidates.length === 0) {
    return snapToGridCenter(anchor.x, anchor.y);
  }

  candidates.sort(
    (a, b) =>
      Math.hypot(a.x - anchor.x, a.y - anchor.y) -
      Math.hypot(b.x - anchor.x, b.y - anchor.y)
  );
  return candidates[0];
}

const WALKABLE_GRID: boolean[][] = (() => {
  const grid: boolean[][] = [];
  for (let row = 0; row < NAV_ROWS; row++) {
    const rowArr: boolean[] = [];
    for (let col = 0; col < NAV_COLS; col++) {
      const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      rowArr.push(!isPointBlocked(cx, cy, 16));
    }
    grid.push(rowArr);
  }
  return grid;
})();

function toCell(x: number, y: number): { col: number; row: number } {
  return {
    col: Math.max(0, Math.min(NAV_COLS - 1, Math.floor(x / NAV_CELL_SIZE))),
    row: Math.max(0, Math.min(NAV_ROWS - 1, Math.floor(y / NAV_CELL_SIZE))),
  };
}

function cellCenter(col: number, row: number): Vec2 {
  return {
    x: col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
    y: row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
  };
}

function findNearestWalkableCell(col: number, row: number): { col: number; row: number } {
  if (WALKABLE_GRID[row]?.[col]) return { col, row };

  const visited = new Set<string>();
  const queue: Array<{ col: number; row: number }> = [{ col, row }];
  visited.add(`${col},${row}`);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (WALKABLE_GRID[cur.row]?.[cur.col]) {
      return cur;
    }
    for (const [dc, dr] of dirs) {
      const nc = cur.col + dc;
      const nr = cur.row + dr;
      if (nc < 0 || nc >= NAV_COLS || nr < 0 || nr >= NAV_ROWS) continue;
      const key = `${nc},${nr}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ col: nc, row: nr });
      }
    }
  }

  return { col: 10, row: 15 };
}

export function findPath(start: Vec2, goal: Vec2): Vec2[] {
  const rawStart = toCell(start.x, start.y);
  const rawGoal = toCell(goal.x, goal.y);

  const s = findNearestWalkableCell(rawStart.col, rawStart.row);
  const g = findNearestWalkableCell(rawGoal.col, rawGoal.row);

  if (s.col === g.col && s.row === g.row) {
    return [!isPointBlocked(goal.x, goal.y, 16) ? goal : cellCenter(g.col, g.row)];
  }

  const total = NAV_COLS * NAV_ROWS;
  const cameFrom = new Int32Array(total).fill(-1);
  const gScore = new Float32Array(total).fill(Infinity);
  const closed = new Uint8Array(total);

  const startIdx = s.row * NAV_COLS + s.col;
  const goalIdx = g.row * NAV_COLS + g.col;
  gScore[startIdx] = 0;

  const open: number[] = [startIdx];

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ] as const;

  while (open.length > 0) {
    let bestPos = 0;
    let bestF = Infinity;
    for (let i = 0; i < open.length; i++) {
      const idx = open[i];
      const c = idx % NAV_COLS;
      const r = Math.floor(idx / NAV_COLS);
      const h = Math.hypot(g.col - c, g.row - r);
      const f = gScore[idx] + h;
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = open.splice(bestPos, 1)[0];
    if (current === goalIdx) {
      const cells: Vec2[] = [];
      let cur = goalIdx;
      while (cur !== -1 && cur !== startIdx) {
        const c = cur % NAV_COLS;
        const r = Math.floor(cur / NAV_COLS);
        cells.push(cellCenter(c, r));
        cur = cameFrom[cur];
      }
      cells.reverse();
      if (cells.length > 0 && !isPointBlocked(goal.x, goal.y, 16)) {
        cells[cells.length - 1] = goal;
      }
      return cells;
    }

    closed[current] = 1;
    const cc = current % NAV_COLS;
    const cr = Math.floor(current / NAV_COLS);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= NAV_COLS || nr < 0 || nr >= NAV_ROWS) continue;
      if (!WALKABLE_GRID[nr][nc]) continue;
      if (dc !== 0 && dr !== 0) {
        if (!WALKABLE_GRID[cr][nc] || !WALKABLE_GRID[nr][cc]) continue;
      }

      const nIdx = nr * NAV_COLS + nc;
      if (closed[nIdx]) continue;

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        if (!open.includes(nIdx)) {
          open.push(nIdx);
        }
      }
    }
  }

  return [cellCenter(g.col, g.row)];
}

export const INDOOR_WINDOW_SPOTS: Vec2[] = [
  { x: 258, y: 120 },
  { x: 665, y: 120 },
  { x: 122, y: 738 },
];

export function getRandomWalkablePoint(): Vec2 {
  for (let i = 0; i < 40; i++) {
    const x = 95 + Math.random() * (WORLD_WIDTH - 190);
    const y = 95 + Math.random() * (WORLD_HEIGHT - 190);
    if (!isPointBlocked(x, y, 22)) {
      return { x, y };
    }
  }
  return { x: 400, y: 650 };
}

export function getRandomIndoorWalkablePoint(): Vec2 {
  for (let i = 0; i < 36; i++) {
    const x = 112 + Math.random() * 716;
    const y = 112 + Math.random() * 782;
    if (!isPointBlocked(x, y, 22)) {
      return { x, y };
    }
  }
  return { x: 380, y: 675 };
}

export function getZoneNameAt(x: number, y: number): string {
  for (let i = ZONES.length - 1; i >= 0; i--) {
    const z = ZONES[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z.label;
    }
  }
  return 'Quintal';
}

export function isPetSeeingFurniture(petPos: Vec2, furnPos: Vec2): boolean {
  const dist = Math.hypot(petPos.x - furnPos.x, petPos.y - furnPos.y);
  if (dist < 245) return true;
  const petZone = getZoneNameAt(petPos.x, petPos.y);
  const furnZone = getZoneNameAt(furnPos.x, furnPos.y);
  return petZone === furnZone && dist < 430;
}
