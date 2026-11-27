import type {
  EvolutionStage,
  InitialTemperament,
  PetGender,
  PetState,
} from '../types/game';

export const GENDER_OPTIONS: Array<{
  value: PetGender;
  label: string;
}> = [
  { value: 'masculino', label: 'Masculino' },
  { value: 'feminino', label: 'Feminino' },
];

export function getGenderLabel(gender: PetGender): string {
  return gender === 'feminino' ? 'Feminino' : 'Masculino';
}

export const TEMPERAMENT_OPTIONS: Array<{
  value: InitialTemperament;
  label: string;
  shortDesc: string;
}> = [
  {
    value: 'fofinho',
    label: 'Fofinho & Carinhoso',
    shortDesc: 'Afetuoso, sensível e carente quando ignorado.',
  },
  {
    value: 'rabugento',
    label: 'Rabugento & Grotescão',
    shortDesc: 'Resmungão no começo, mas vira um parceiro leal.',
  },
  {
    value: 'descolado',
    label: 'Descolado & Zueiro',
    shortDesc: 'Brincalhão, sarcástico na medida certa e espontâneo.',
  },
  {
    value: 'intelectual',
    label: 'Sério & Intelectual',
    shortDesc: 'Curioso, analítico e reflexivo com as palavras.',
  },
];

export function getGenderMeta(gender: PetGender) {
  if (gender === 'feminino') {
    return {
      pronounSubject: 'ela',
      pronounObject: 'dela',
      article: 'a',
      partnerTitle: 'Parceirona Leal',
      suffixAO: 'a',
      tiredAdj: 'cansada',
      hungryAdj: 'faminta',
      grumpyAdj: 'emburrada',
      dirtyAdj: 'fedida',
      readyAdj: 'pronta',
      happyAdj: 'feliz',
      shyAdj: 'tímida',
    };
  }
  return {
    pronounSubject: 'ele',
    pronounObject: 'dele',
    article: 'o',
    partnerTitle: 'Parceirão Leal',
    suffixAO: 'o',
    tiredAdj: 'cansado',
    hungryAdj: 'faminto',
    grumpyAdj: 'emburrado',
    dirtyAdj: 'fedido',
    readyAdj: 'pronto',
    happyAdj: 'feliz',
    shyAdj: 'tímido',
  };
}

export function getEvolutionStage(affinity: number): EvolutionStage {
  if (affinity >= 66) return 'parceirao';
  if (affinity >= 26) return 'media';
  return 'baixa';
}

export function getEvolutionLabel(
  affinity: number,
  initialTemperament: InitialTemperament,
  gender: PetGender
): string {
  const stage = getEvolutionStage(affinity);
  const gm = getGenderMeta(gender);

  if (stage === 'parceirao') {
    return gm.partnerTitle;
  }
  if (stage === 'media') {
    return initialTemperament === 'rabugento'
      ? `Menos ${gm.grumpyAdj}`
      : 'Ganhando Confiança';
  }
  switch (initialTemperament) {
    case 'rabugento':
      return `Rabugent${gm.suffixAO} & Fechad${gm.suffixAO}`;
    case 'fofinho':
      return `Tímid${gm.suffixAO} & Carente`;
    case 'descolado':
      return 'Na Defensiva & Zueiro';
    case 'intelectual':
      return 'Distante & Analítico';
  }
}

export function getTemperamentLabel(temp: InitialTemperament): string {
  return TEMPERAMENT_OPTIONS.find((t) => t.value === temp)?.label ?? 'Fofinho & Carinhoso';
}

export function describePersonalityContext(pet: {
  gender: PetGender;
  initialTemperament: InitialTemperament;
  affinity: number;
  hunger: number;
  hygiene: number;
  grumpyTimer: number;
  neglectCount?: number;
}): {
  stage: EvolutionStage;
  stageLabel: string;
  isNeglected: boolean;
  behaviorDirective: string;
} {
  const stage = getEvolutionStage(pet.affinity);
  const stageLabel = getEvolutionLabel(pet.affinity, pet.initialTemperament, pet.gender);
  const gm = getGenderMeta(pet.gender);
  const isDirty = pet.hygiene < 25;
  const isStarving = pet.hunger <= 5;
  const isNeglected = pet.grumpyTimer > 0 || isDirty || isStarving;

  let baseDesc = '';
  if (stage === 'baixa') {
    if (pet.initialTemperament === 'rabugento') {
      baseDesc = `Afinidade BAIXA (0-25): aja de forma intensa no temperamento rabugento — respostas curtas, secas, reclamonas e desconfiadas.`;
    } else if (pet.initialTemperament === 'fofinho') {
      baseDesc = `Afinidade BAIXA (0-25): aja de forma tímida, insegura e carente, com receio de ser esquecid${gm.suffixAO}.`;
    } else if (pet.initialTemperament === 'descolado') {
      baseDesc = `Afinidade BAIXA (0-25): aja de forma zueira, irônica e meio fechada, mantendo distância com piadinhas secas.`;
    } else {
      baseDesc = `Afinidade BAIXA (0-25): aja de forma fria, formal, analítica e reservada.`;
    }
  } else if (stage === 'media') {
    if (pet.initialTemperament === 'rabugento') {
      baseDesc = `Afinidade MÉDIA (26-65): está baixando a guarda aos poucos; mistura o jeito ranzinza com respeito genuíno pelo humano.`;
    } else if (pet.initialTemperament === 'fofinho') {
      baseDesc = `Afinidade MÉDIA (26-65): carinhos${gm.suffixAO}, gentil e começando a se abrir com confiança.`;
    } else if (pet.initialTemperament === 'descolado') {
      baseDesc = `Afinidade MÉDIA (26-65): descontraíd${gm.suffixAO}, zueiro na medida certa e parceir${gm.suffixAO} de conversa.`;
    } else {
      baseDesc = `Afinidade MÉDIA (26-65): intelectual, observador${gm.suffixAO === 'a' ? 'a' : ''} e respeitos${gm.suffixAO}.`;
    }
  } else {
    if (pet.initialTemperament === 'rabugento') {
      baseDesc = `Afinidade ALTA (66-100 · ${gm.partnerTitle}): mesmo tendo começado rabugento, você amoleceu pela convivência e virou um(a) ${gm.partnerTitle.toLowerCase()}! Mantenha seu humor direto e rabugentinho de fachada, mas SEM grosseria gratuita e mostrando lealdade e carinho.`;
    } else if (pet.initialTemperament === 'fofinho') {
      baseDesc = `Afinidade ALTA (66-100 · ${gm.partnerTitle}): super devotad${gm.suffixAO}, caloros${gm.suffixAO} e inseparável do humano.`;
    } else if (pet.initialTemperament === 'descolado') {
      baseDesc = `Afinidade ALTA (66-100 · ${gm.partnerTitle}): melhor parceir${gm.suffixAO} de resenha, leal, engraçad${gm.suffixAO} e super à vontade.`;
    } else {
      baseDesc = `Afinidade ALTA (66-100 · ${gm.partnerTitle}): cúmplice intelectual, sábio e profundamente leal ao humano.`;
    }
  }

  const neglectNote = isNeglected
    ? ` ATENÇÃO: está ressentid${gm.suffixAO}/emburrad${gm.suffixAO} por negligência recente (${isStarving ? 'fome zerada' : isDirty ? 'fedido/sujo precisando de banho' : 'chateado'}). Até pets fofinhos ficam temporariamente emburrados quando mal cuidados.`
    : '';

  const neglectHistoryNote =
    (pet.neglectCount ?? 0) >= 2 && stage !== 'parceirao'
      ? ` Carrega memória de negligências anteriores.`
      : '';

  return {
    stage,
    stageLabel,
    isNeglected,
    behaviorDirective: `${baseDesc}${neglectNote}${neglectHistoryNote}`,
  };
}

export function getLocalPetLine(
  pet: Pick<PetState, 'gender' | 'initialTemperament' | 'affinity' | 'grumpyTimer' | 'hygiene'>,
  kind:
    | 'grumpy_pet'
    | 'happy_pet'
    | 'hungry'
    | 'dirty'
    | 'work_refuse'
    | 'grumpy_wander'
    | 'welcome_back'
): string {
  const gm = getGenderMeta(pet.gender);
  const stage = getEvolutionStage(pet.affinity);
  const temp = pet.initialTemperament;

  if (kind === 'dirty') {
    if (temp === 'rabugento') return `Tô imund${gm.suffixAO} e fedendo! Preciso ir pro banheiro agora!`;
    if (temp === 'descolado') return `Credo, tô precisando de um banho urgente no chuveiro!`;
    if (temp === 'intelectual') return `Meus níveis de higiene estão críticos. Um banho no banheiro seria ideal.`;
    return `Tô sujinh${gm.suffixAO}... posso tomar um banho quentinho no banheiro?`;
  }

  if (kind === 'grumpy_pet') {
    if (temp === 'rabugento') return `Tira a mão! Não tô com paciência hoje!`;
    if (temp === 'intelectual') return `Prefiro manter espaço pessoal no momento.`;
    if (temp === 'descolado') return `Ei, calma lá... tô meio bolado contigo agora.`;
    return `Hmph... ainda tô magoad${gm.suffixAO} com você...`;
  }

  if (kind === 'happy_pet') {
    if (temp === 'rabugento' && stage === 'parceirao') {
      return `Tsc... até que seu cafuné é bom, parceir${gm.suffixAO}.`;
    }
    if (temp === 'rabugento') return `Hmph... tá, confesso que isso foi bom.`;
    if (temp === 'descolado') return `Aí sim! Cafuné de respeito!`;
    if (temp === 'intelectual') return `Estimulação tátil aprovada. Obrigado!`;
    return `Prrr... adoro seu carinho!`;
  }

  if (kind === 'hungry') {
    if (temp === 'rabugento') return `Vai me deixar morrer de fome mesmo?!`;
    if (temp === 'descolado') return `Ô chefe, bateu uma larica braba aqui!`;
    if (temp === 'intelectual') return `Alerta: reserva calórica criticamente baixa.`;
    return `Meu estômago tá roncando alto... um lanchinho, por favor?`;
  }

  if (kind === 'work_refuse') {
    if (temp === 'rabugento') return `Trabalhar?! Nem pensar enquanto você me tratar assim!`;
    if (temp === 'intelectual') return `Recuso cooperar até restaurarmos nossa confiança mútua.`;
    return `Não vou trabalhar agora! Primeiro reconquiste minha confiança...`;
  }

  if (kind === 'welcome_back') {
    if (temp === 'rabugento' && stage === 'parceirao') {
      return `Finalmente apareceu, hein parceir${gm.suffixAO}! Tava de olho aqui.`;
    }
    if (temp === 'rabugento') return `Hmph... até que enfim lembrou que eu existo.`;
    if (temp === 'descolado') return `E aí! Achou que eu tinha fugido? Tô na área!`;
    if (temp === 'intelectual') return `Que bom que retornou. Estive observando o ambiente.`;
    return `Que saudade!! Que bom que você voltou!`;
  }

  // grumpy_wander
  if (temp === 'rabugento') return `Hmph... ninguém me valoriza nessa casa.`;
  if (temp === 'intelectual') return `Refletindo sobre a negligência recente...`;
  if (temp === 'descolado') return `Tô de bico mesmo... vê se resolve isso aí.`;
  return `Ainda tô chatead${gm.suffixAO} e carente aqui...`;
}

export type FreeWillActivity =
  | 'pc'
  | 'easel'
  | 'ball'
  | 'lake'
  | 'food'
  | 'dishes'
  | 'fishing'
  | 'basketball'
  | 'arcade'
  | 'guitar';

export function getFreeWillRefusalLine(
  pet: Pick<PetState, 'gender' | 'initialTemperament' | 'affinity'>,
  activity: FreeWillActivity
): string {
  const gm = getGenderMeta(pet.gender);
  const temp = pet.initialTemperament;
  const aff = pet.affinity;
  const partner = pet.gender === 'feminino' ? 'parceira' : 'parceiro';
  const thanks = pet.gender === 'feminino' ? 'obrigada' : 'obrigado';

  // Afinidade Alta (>= 60): Educado e parceiro
  if (aff >= 60) {
    if (activity === 'dishes') {
      if (temp === 'rabugento') {
        return `Poxa, lavar louça agora não dá, ${partner}... já já eu ajudo!`;
      }
      return `Tô sem jeito pra lavar a louça agora, ${partner}! Já já eu lavo, ${thanks}!`;
    }
    if (activity === 'food') {
      if (temp === 'intelectual') {
        return `Já estou satisfeit${gm.suffixAO} agora, mas muito ${thanks}, ${partner}!`;
      }
      return `Valeu, mas tô sem fome agora, ${partner}! Muito ${thanks}!`;
    }
    if (activity === 'pc') {
      if (temp === 'rabugento') {
        return `Valeu a sugestão, mas não tô a fim de pesquisar agora, ${partner}!`;
      }
      return `Não tô a fim de pesquisar no PC agora, ${thanks}! Fica pra depois, ${partner}!`;
    }
    if (activity === 'easel') {
      if (temp === 'rabugento') {
        return `Tô sem inspiração pra desenhar agora, mas valeu, ${partner}!`;
      }
      return `Valeu, mas agora não quero desenhar, ${partner}! Muito ${thanks}!`;
    }
    if (activity === 'ball') {
      return `Não tô a fim de jogar bola agora, ${thanks}! Jogamos depois, ${partner}!`;
    }
    if (activity === 'fishing') {
      return `Tô sem paciência pros peixinhos agora, ${partner}! Pescamos depois, ${thanks}!`;
    }
    if (activity === 'basketball') {
      return `Meus bracinhos tão cansados pro basquete agora, ${partner}! Depois a gente arremessa, ${thanks}!`;
    }
    if (activity === 'arcade') {
      return `Agora não tô no clima de fliperama, ${partner}! Jogamos mais tarde, ${thanks}!`;
    }
    if (activity === 'guitar') {
      return `Tô sem jeito pro violão agora, ${partner}! Mais tarde a gente toca, ${thanks}!`;
    }
    return `Valeu pelo convite, mas não quero pular no lago agora, ${partner}!`;
  }

  // Afinidade Média (26-59): Direto, sem muita cerimônia
  if (aff >= 26) {
    if (activity === 'dishes') {
      return temp === 'intelectual'
        ? `Não estou disposto a lavar a louça neste momento.`
        : `Agora não tô a fim de lavar a louça, deixa pra depois...`;
    }
    if (activity === 'food') {
      return temp === 'intelectual'
        ? `Não estou com apetite no momento.`
        : `Agora não tô com vontade de comer...`;
    }
    if (activity === 'pc') {
      return temp === 'descolado'
        ? `Agora não tô a fim de mexer no PC, deixa pra depois.`
        : `Agora não tô com vontade de pesquisar...`;
    }
    if (activity === 'easel') {
      return `Deixa pra outra hora, não quero desenhar agora.`;
    }
    if (activity === 'ball') {
      return `Agora não tô com vontade de jogar bola...`;
    }
    if (activity === 'fishing') {
      return `Agora não tô com paciência pra pescar...`;
    }
    if (activity === 'basketball') {
      return `Agora não quero jogar basquete, deixa pra depois.`;
    }
    if (activity === 'arcade') {
      return `Agora não tô a fim do fliperama...`;
    }
    if (activity === 'guitar') {
      return `Agora não tô no clima pra tocar violão...`;
    }
    return `Deixa pra outra hora, não quero entrar no lago agora.`;
  }

  // Afinidade Baixa (<= 25): Seco e sem agradecer
  if (activity === 'dishes') {
    return `Não vou lavar louça nenhuma agora. Me deixa quiet${gm.suffixAO}.`;
  }
  if (activity === 'food') {
    return `Não tô com fome, tira isso daqui.`;
  }
  if (activity === 'pc') {
    return temp === 'intelectual'
      ? `Não quero pesquisar agora.`
      : `Não tô a fim agora. Me deixa quiet${gm.suffixAO}.`;
  }
  if (activity === 'easel') {
    return `Não tô a fim de desenhar agora.`;
  }
  if (activity === 'ball') {
    return `Me deixa quiet${gm.suffixAO}, não quero jogar bola.`;
  }
  if (activity === 'fishing') {
    return `Não quero pescar agora. Me deixa quiet${gm.suffixAO}.`;
  }
  if (activity === 'basketball') {
    return `Não tô a fim de basquete agora.`;
  }
  if (activity === 'arcade') {
    return `Sem fliperama agora. Me deixa quiet${gm.suffixAO}.`;
  }
  if (activity === 'guitar') {
    return `Não quero tocar violão agora.`;
  }
  return `Não quero pular no lago. Me deixa quiet${gm.suffixAO}.`;
}

