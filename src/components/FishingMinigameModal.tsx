import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Coins, Fish, X } from 'lucide-react';
import type { PetAppearance } from '../types/game';
import { drawPetCharacter } from '../world/canvasRenderer';
import { soundFx } from '../world/soundFx';

interface FishingMinigameModalProps {
  isOpen: boolean;
  petName: string;
  appearance: PetAppearance;
  onClose: () => void;
  onComplete: (result: { rewardType: 'fish' | 'coins' }) => void;
}

type FishingPhase = 'ready' | 'waiting' | 'reeling' | 'snapped' | 'caught';

export const FishingMinigameModal: React.FC<FishingMinigameModalProps> = ({
  isOpen,
  petName,
  appearance,
  onClose,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<FishingPhase>('ready');
  const phaseRef = useRef<FishingPhase>('ready');
  const holdingRef = useRef(false);

  const simRef = useRef({
    biteTimer: 0,
    tension: 45,
    zoneCenter: 50,
    zoneDir: 1,
    progress: 0,
    bobberY: 138,
    fishX: 390,
  });

  const setPhaseBoth = useCallback((next: FishingPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const startCast = useCallback(() => {
    holdingRef.current = false;
    simRef.current = {
      biteTimer: 1.1 + Math.random() * 1.4,
      tension: 48,
      zoneCenter: 50,
      zoneDir: Math.random() < 0.5 ? 1 : -1,
      progress: 0,
      bobberY: 140,
      fishX: 430,
    };
    soundFx.playSplash();
    setPhaseBoth('waiting');
  }, [setPhaseBoth]);

  useEffect(() => {
    if (!isOpen) return;
    holdingRef.current = false;
    simRef.current = {
      biteTimer: 0,
      tension: 45,
      zoneCenter: 50,
      zoneDir: 1,
      progress: 0,
      bobberY: 138,
      fishX: 420,
    };
    setPhaseBoth('ready');
  }, [isOpen, setPhaseBoth]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (phaseRef.current === 'reeling' || phaseRef.current === 'ready')) {
        e.preventDefault();
        if (phaseRef.current === 'ready') {
          startCast();
        } else {
          holdingRef.current = true;
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        holdingRef.current = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [isOpen, startCast]);

  useEffect(() => {
    if (!isOpen) return;
    let animId = 0;
    let last = performance.now();
    let tickAccum = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const timeSec = now / 1000;
      const sim = simRef.current;

      if (phaseRef.current === 'waiting') {
        sim.biteTimer -= dt;
        sim.bobberY = 140 + Math.sin(timeSec * 3.5) * 3;
        sim.fishX = Math.max(295, sim.fishX - dt * 55);
        if (sim.biteTimer <= 0) {
          soundFx.playSplash();
          sim.tension = 50;
          sim.progress = 18;
          setPhaseBoth('reeling');
        }
      } else if (phaseRef.current === 'reeling') {
        // Holding pulls tension up; releasing lets tension fall
        const pullDelta = holdingRef.current ? 58 : -42;
        const fishPull = Math.sin(timeSec * 3.2) * 18;
        sim.tension = Math.max(0, Math.min(100, sim.tension + (pullDelta + fishPull) * dt));

        // Sweet spot gently glides
        sim.zoneCenter += sim.zoneDir * 19 * dt;
        if (sim.zoneCenter > 76) {
          sim.zoneCenter = 76;
          sim.zoneDir = -1;
        } else if (sim.zoneCenter < 24) {
          sim.zoneCenter = 24;
          sim.zoneDir = 1;
        }

        const inSweetSpot = Math.abs(sim.tension - sim.zoneCenter) <= 17;
        if (inSweetSpot) {
          sim.progress = Math.min(100, sim.progress + 31 * dt);
          tickAccum += dt;
          if (tickAccum >= 0.24) {
            tickAccum = 0;
            soundFx.playReelTick();
          }
        } else {
          sim.progress = Math.max(0, sim.progress - 14 * dt);
        }

        sim.bobberY = 142 + Math.sin(timeSec * 15) * 4.5;
        sim.fishX = 320 - (sim.progress / 100) * 90;

        if (sim.tension >= 98 || sim.tension <= 2) {
          holdingRef.current = false;
          soundFx.playRimBounce();
          setPhaseBoth('snapped');
        } else if (sim.progress >= 100) {
          holdingRef.current = false;
          soundFx.playCoin();
          setPhaseBoth('caught');
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Sky & Lake backdrop
          const sky = ctx.createLinearGradient(0, 0, 0, 125);
          sky.addColorStop(0, '#BAE6FD');
          sky.addColorStop(1, '#E0F2FE');
          ctx.fillStyle = sky;
          ctx.fillRect(0, 0, w, 125);

          // Wooden pier on left
          ctx.fillStyle = '#92400E';
          ctx.fillRect(0, 118, 175, 22);
          ctx.fillStyle = '#78350F';
          ctx.fillRect(30, 140, 14, 120);
          ctx.fillRect(130, 140, 14, 120);

          // Grass bank edge
          ctx.fillStyle = '#65A30D';
          ctx.fillRect(0, 110, 90, 14);

          // Water
          const water = ctx.createLinearGradient(0, 125, 0, h);
          water.addColorStop(0, '#38BDF8');
          water.addColorStop(1, '#0369A1');
          ctx.fillStyle = water;
          ctx.fillRect(0, 125, w, h - 125);

          // Water ripples
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1.6;
          for (let i = 0; i < 4; i++) {
            const ry = 148 + i * 24;
            const rx = 180 + ((i * 70 + timeSec * 18) % 260);
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx + 42, ry);
            ctx.stroke();
          }

          // Pet on pier
          drawPetCharacter({
            ctx,
            x: 112,
            y: 96,
            appearance,
            timeSec,
            scale: 1.15,
            isHappyEyes: phaseRef.current === 'caught',
            isLookingAtScreen: phaseRef.current === 'caught',
          });

          // Fishing rod & line
          ctx.strokeStyle = '#78350F';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(132, 96);
          ctx.lineTo(222, 56);
          ctx.stroke();

          const bobX = phaseRef.current === 'caught' ? 185 : 285;
          const bobY = phaseRef.current === 'caught' ? 92 : sim.bobberY;
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(222, 56);
          ctx.lineTo(bobX, bobY);
          ctx.stroke();

          // Bobber or caught fish
          if (phaseRef.current === 'caught') {
            ctx.fillStyle = '#F97316';
            ctx.beginPath();
            ctx.ellipse(bobX, bobY + 8, 13, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(bobX + 12, bobY + 8);
            ctx.lineTo(bobX + 20, bobY + 2);
            ctx.lineTo(bobX + 20, bobY + 14);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(bobX, bobY, 6, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(bobX, bobY, 6, 0, Math.PI);
            ctx.fill();

            // Swimming fish silhouette
            ctx.fillStyle = 'rgba(12, 74, 110, 0.52)';
            ctx.beginPath();
            ctx.ellipse(sim.fishX, 178, 16, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(sim.fishX + 15, 178);
            ctx.lineTo(sim.fishX + 24, 171);
            ctx.lineTo(sim.fishX + 24, 185);
            ctx.closePath();
            ctx.fill();
          }

          // Tension bar UI on Canvas while reeling
          if (phaseRef.current === 'reeling') {
            const barX = 48;
            const barY = 212;
            const barW = w - 96;
            const barH = 22;

            ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
            ctx.beginPath();
            ctx.roundRect(barX, barY, barW, barH, 10);
            ctx.fill();

            // Sweet spot zone
            const zoneLeft = barX + ((sim.zoneCenter - 17) / 100) * barW;
            const zoneWidth = (34 / 100) * barW;
            ctx.fillStyle = 'rgba(34, 197, 94, 0.68)';
            ctx.beginPath();
            ctx.roundRect(zoneLeft, barY + 2, zoneWidth, barH - 4, 7);
            ctx.fill();

            // Tension needle
            const needleX = barX + (sim.tension / 100) * barW;
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.roundRect(needleX - 4, barY - 3, 8, barH + 6, 4);
            ctx.fill();

            // Catch progress bar at top
            ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
            ctx.beginPath();
            ctx.roundRect(w - 178, 14, 162, 16, 8);
            ctx.fill();
            ctx.fillStyle = '#22C55E';
            ctx.beginPath();
            ctx.roundRect(w - 176, 16, Math.max(6, (sim.progress / 100) * 158), 12, 6);
            ctx.fill();
          }
        }
      }

      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(animId);
  }, [appearance, isOpen, setPhaseBoth]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1B1612]/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pescaria no Lago"
    >
      <div className="w-full max-w-xl bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#E5DDD0] bg-[#F5EFE6] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] flex items-center gap-2">
              <Fish className="w-5 h-5 text-sky-700" />
              <span>Pescaria no Lago com {petName}</span>
            </h2>
            <p className="text-xs text-[#6C6054]">
              Mantenha o marcador amarelo dentro da área verde da barra de tensão!
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pescaria"
            className="p-2 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/60 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-[#E6EFF5] flex flex-col items-center gap-3">
          <canvas
            ref={canvasRef}
            width={520}
            height={250}
            onPointerDown={() => {
              if (phase === 'reeling') holdingRef.current = true;
            }}
            onPointerUp={() => {
              holdingRef.current = false;
            }}
            onPointerLeave={() => {
              holdingRef.current = false;
            }}
            className="w-full rounded-2xl border border-[#C7D6E2] bg-white touch-none select-none"
          />

          {phase === 'ready' && (
            <button
              type="button"
              onClick={startCast}
              className="px-5 py-2.5 rounded-xl bg-sky-600 text-white text-sm font-bold hover:bg-sky-700 transition-colors cursor-pointer shadow-sm"
            >
              🎣 Arremessar Linha
            </button>
          )}

          {phase === 'waiting' && (
            <p className="text-xs font-semibold text-sky-900 py-2">
              Esperando o peixe morder a isca...
            </p>
          )}

          {phase === 'reeling' && (
            <button
              type="button"
              onPointerDown={() => {
                holdingRef.current = true;
              }}
              onPointerUp={() => {
                holdingRef.current = false;
              }}
              onPointerLeave={() => {
                holdingRef.current = false;
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer select-none shadow-sm"
            >
              Segure para Puxar o Molinete (ou Barra de Espaço)
            </button>
          )}

          {phase === 'snapped' && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-xs font-bold text-rose-700">
                A linha escapou! Tente manter na zona verde com toques leves.
              </p>
              <button
                type="button"
                onClick={startCast}
                className="px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 cursor-pointer"
              >
                🎣 Tentar Novamente
              </button>
            </div>
          )}

          {phase === 'caught' && (
            <div className="w-full bg-white border border-[#DFD5C5] rounded-2xl p-4 text-center space-y-3">
              <div>
                <p className="font-display font-bold text-base text-[#2B2520]">
                  🐟 Peixe Fresco Pescado! (+3 Afinidade)
                </p>
                <p className="text-xs text-[#6C6054] mt-0.5">
                  Escolha o que fazer com a recompensa da pescaria:
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => onComplete({ rewardType: 'fish' })}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                >
                  🐟 Dar Peixe Fresco (+35 Fome / +10 Saúde)
                </button>
                <button
                  type="button"
                  onClick={() => onComplete({ rewardType: 'coins' })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Vender Peixe (+25 moedas)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
