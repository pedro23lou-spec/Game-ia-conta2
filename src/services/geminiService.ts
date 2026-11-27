import type {
  ChatMessage,
  InitialTemperament,
  PetAppearance,
  PetGender,
  PetTraits,
  TimeOfDay,
  TraitKey,
  WeatherType,
} from '../types/game';

export type GeminiApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number; code?: string };

async function postPetApi<T>(endpoint: string, payload: unknown): Promise<GeminiApiResult<T>> {
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      data?: T;
      error?: string;
      code?: string;
    } | null;

    if (!response.ok || !json?.ok || json.data === undefined) {
      return {
        ok: false,
        status: response.status || 500,
        code: json?.code,
        error:
          json?.error?.trim() ||
          'Seu pet se distraiu agora e não respondeu. Tente novamente em instantes!',
      };
    }

    return { ok: true, data: json.data };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error:
        err instanceof Error && err.message
          ? `Falha de conexão com o servidor: ${err.message}`
          : 'Falha de conexão com o servidor.',
    };
  }
}

export async function callGeminiDirect(
  prompt: string,
  options?: {
    responseMimeType?: string;
    imageBase64?: string;
    imageMimeType?: string;
  }
): Promise<GeminiApiResult<string>> {
  return postPetApi<string>('/api/pet/raw', {
    prompt,
    responseMimeType: options?.responseMimeType,
    imageBase64: options?.imageBase64,
    imageMimeType: options?.imageMimeType,
  });
}

export async function createPetAppearance(payload: {
  petName: string;
  description: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
}): Promise<
  GeminiApiResult<{
    appearance: PetAppearance;
    traits: PetTraits;
    tagline: string;
  }>
> {
  return postPetApi('/api/pet/create', payload);
}

export async function paintPetArtwork(payload: {
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  affinity: number;
  hygiene: number;
  mood: string;
  timeOfDay: TimeOfDay;
  hunger: number;
  energy: number;
  inspiration: number;
  nearbyObjects: string[];
  previousTitles: string[];
}): Promise<GeminiApiResult<{ title?: string; explanation?: string; svg?: string }>> {
  return postPetApi('/api/pet/paint', payload);
}

export async function collaborativePaintArtwork(payload: {
  imageBase64: string;
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  affinity: number;
  hygiene: number;
  hunger: number;
  mood: string;
  timeOfDay: TimeOfDay;
}): Promise<GeminiApiResult<{ title: string; explanation: string; svg: string }>> {
  return postPetApi('/api/pet/collab-paint', payload);
}

export async function discoverPetKnowledge(payload: {
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  affinity: number;
  hygiene: number;
  mood: string;
  traits: PetTraits;
  previousTopics: string[];
}): Promise<
  GeminiApiResult<{
    topic?: string;
    learned?: string;
    traitKey?: TraitKey;
    traitDelta?: number;
  }>
> {
  return postPetApi('/api/pet/discover', payload);
}

export async function writePetDiary(payload: {
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  mood: string;
  affinity: number;
  hunger: number;
  energy: number;
  hygiene: number;
  health: number;
  traits: PetTraits;
  timeOfDay: TimeOfDay;
  weather?: WeatherType;
  recentEvents: string[];
  lastArtwork: string;
  lastDiscovery: string;
}): Promise<GeminiApiResult<{ title?: string; content?: string }>> {
  return postPetApi('/api/pet/diary', payload);
}

export async function chatWithPet(payload: {
  message: string;
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  mood: string;
  affinity: number;
  hunger: number;
  energy: number;
  hygiene: number;
  health: number;
  isGrumpy: boolean;
  weather?: WeatherType;
  longTermMemory: string;
  recentArtTitles: string[];
  recentDiscoveryTitles: string[];
  recentEvents: string[];
  history: ChatMessage[];
}): Promise<
  GeminiApiResult<{
    reply: string;
    affinityDelta: number;
    traitKey: TraitKey;
    traitDelta: number;
  }>
> {
  return postPetApi('/api/pet/chat', payload);
}

export async function summarizePetMemory(payload: {
  petName: string;
  gender: PetGender;
  initialTemperament: InitialTemperament;
  affinity: number;
  currentMemory: string;
  recentMessages: ChatMessage[];
  recentEvents: string[];
}): Promise<GeminiApiResult<{ longTermMemory?: string }>> {
  return postPetApi('/api/pet/memory', payload);
}
