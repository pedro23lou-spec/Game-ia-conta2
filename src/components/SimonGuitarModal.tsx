import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Music, X } from 'lucide-react';
import { soundFx } from '../world/soundFx';

interface SimonGuitarModalProps {
  isOpen: boolean;
  petName: string;
  onClose: () => void;
  onComplete: () => void;
}

const PADS = [
  {
    id: 0,
    label: 'Dó (C)',
    freq: 261.63,
    baseClass: 'bg-amber-100 border-amber-300 text-amber-950 hover:bg-amber-200',
    litClass: 'bg-amber-400 border-amber-600 text-amber-950 scale-[1.03] shadow-lg',
  },
  {
    id: 1,
    label: 'Ré (D)',
    freq: 293.66,
    baseClass: 'bg-emerald-100 border-emerald-300 text-emerald-950 hover:bg-emerald-200',
    litClass: 'bg-emerald-400 border-emerald-600 text-emerald-950 scale-[1.03] shadow-lg',
  },
  {
    id: 2,
    label: 'Mi (E)',
    freq: 329.63,
    baseClass: 'bg-sky-100 border-sky-300 text-sky-950 hover:bg-sky-200',
    litClass: 'bg-sky-400 border-sky-600 text-sky-950 scale-[1.03] shadow-lg',
  },
  {
    id: 3,
    label: 'Sol (G)',
    freq: 392.0,
    baseClass: 'bg-rose-100 border-rose-300 text-rose-950 hover:bg-rose-200',
    litClass: 'bg-rose-400 border-rose-600 text-rose-950 scale-[1.03] shadow-lg',
  },
];

const ROUND_LENGTHS = [3, 4, 5];

function makeSequence(len: number): number[] {
  return Array.from({ length: len }, () => Math.floor(Math.random() * PADS.length));
}

export const SimonGuitarModal: React.FC<SimonGuitarModalProps> = ({
  isOpen,
  petName,
  onClose,
  onComplete,
}) => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [phase, setPhase] = useState<'ready' | 'showing' | 'input' | 'won'>('ready');
  const [hintText, setHintText] = useState('Ouça a melodia no violão e repita na ordem!');
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase('showing');
      setPlayerStep(0);
      setHintText('Escute a sequência de notas...');

      seq.forEach((padId, idx) => {
        const startT = window.setTimeout(() => {
          setActivePad(padId);
          soundFx.playSimonNote(PADS[padId].freq);
        }, 420 + idx * 540);
        const endT = window.setTimeout(() => {
          setActivePad(null);
        }, 420 + idx * 540 + 320);
        timersRef.current.push(startT, endT);
      });

      const doneT = window.setTimeout(() => {
        setPhase('input');
        setHintText('Sua vez! Toque as notas na mesma ordem.');
      }, 420 + seq.length * 540 + 120);
      timersRef.current.push(doneT);
    },
    [clearTimers]
  );

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
      return;
    }
    const firstSeq = makeSequence(ROUND_LENGTHS[0]);
    setRoundIdx(0);
    setSequence(firstSeq);
    setPlayerStep(0);
    setActivePad(null);
    setPhase('ready');
    setHintText('Ouça a melodia no violão e repita na ordem!');
    return () => clearTimers();
  }, [clearTimers, isOpen]);

  const handlePadClick = (padId: number) => {
    if (phase !== 'input') return;
    setActivePad(padId);
    const t = window.setTimeout(() => setActivePad(null), 220);
    timersRef.current.push(t);

    if (sequence[playerStep] === padId) {
      soundFx.playSimonNote(PADS[padId].freq);
      const nextStep = playerStep + 1;
      if (nextStep >= sequence.length) {
        if (roundIdx + 1 >= ROUND_LENGTHS.length) {
          setPhase('won');
          setHintText('Melodia perfeita!!');
          soundFx.playArtworkReady();
        } else {
          const nextRound = roundIdx + 1;
          const nextSeq = makeSequence(ROUND_LENGTHS[nextRound]);
          setRoundIdx(nextRound);
          setSequence(nextSeq);
          setHintText('Acertou! Próxima melodia...');
          const nextTimer = window.setTimeout(() => playSequence(nextSeq), 650);
          timersRef.current.push(nextTimer);
        }
      } else {
        setPlayerStep(nextStep);
      }
    } else {
      soundFx.playSimonNote(155, true);
      setHintText('Ops, nota errada! Escute de novo...');
      const retryT = window.setTimeout(() => playSequence(sequence), 750);
      timersRef.current.push(retryT);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1B1612]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Memória Musical no Violão"
    >
      <div className="w-full max-w-md bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] flex items-center gap-2">
              <Music className="w-5 h-5 text-amber-700" />
              <span>Violão com {petName}</span>
            </h2>
            <p className="text-xs text-[#6C6054]">
              Rodada {roundIdx + 1}/{ROUND_LENGTHS.length} · {hintText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar violão"
            className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {PADS.map((pad) => {
              const isLit = activePad === pad.id;
              return (
                <button
                  key={pad.id}
                  type="button"
                  disabled={phase !== 'input'}
                  onClick={() => handlePadClick(pad.id)}
                  className={`h-24 rounded-2xl border-2 font-display font-bold text-base transition-all cursor-pointer disabled:cursor-default ${
                    isLit ? pad.litClass : pad.baseClass
                  }`}
                >
                  🎸 {pad.label}
                </button>
              );
            })}
          </div>

          {phase === 'ready' && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => playSequence(sequence)}
                className="px-6 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-bold hover:bg-amber-700 cursor-pointer shadow-sm"
              >
                🎵 Ouvir Primeira Sequência
              </button>
            </div>
          )}

          {phase === 'won' && (
            <div className="bg-white border border-[#DFD5C5] rounded-2xl p-4 text-center space-y-3">
              <p className="font-display font-bold text-base text-[#2B2520]">
                🎶 Vocês tocaram em perfeita harmonia!
              </p>
              <p className="text-xs text-[#5C5044]">
                Recompensa: <strong>+3 Afinidade</strong> e <strong>+10% Inspiração</strong>!
              </p>
              <button
                type="button"
                onClick={onComplete}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
              >
                Concluir Sessão Musical
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
