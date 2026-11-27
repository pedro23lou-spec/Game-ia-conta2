import type {
  FurnitureType,
  GardenPlot,
  PetAppearance,
  PetState,
  PlacedFurniture,
  SeedType,
  TimeOfDay,
  Vec2,
  WeatherType,
} from '../types/game';
import {
  canPlaceFurniture,
  DEFAULT_APPEARANCE,
  FURNITURE_CATALOG,
  isBathFurniture,
  isIndoorOnlyFurniture,
  isNaturalYardDecor,
  isRugFurniture,
  isYardOnlyFurniture,
  NAV_CELL_SIZE,
  NAV_COLS,
  NAV_ROWS,
  snapToGridCenter,
  STATIC_OBSTACLES,
  WALLS,
  WORK_GATE,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZONES,
} from './mapData';

export interface FloatingNotice {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  timer: number;
  maxTimer: number;
}

export type ParticleKind = 'heart' | 'star' | 'water' | 'dust';

export interface HeartParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  timer: number;
  maxTimer: number;
  kind?: ParticleKind;
}

export interface RenderOptions {
  ctx: CanvasRenderingContext2D;
  viewportWidth: number;
  viewportHeight: number;
  cameraX: number;
  cameraY: number;
  zoom: number;
  timeSec: number;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  pet: PetState;
  furniture: PlacedFurniture[];
  gardenPlots: GardenPlot[];
  activeSeedToPlant: SeedType | null;
  hoveredPlotId: string | null;
  hoveredGate: boolean;
  hoveredPond?: boolean;
  lakeCooldownMs?: number;
  pondSplashUntil?: number;
  placingType: FurnitureType | null;
  movingFurnitureId?: string | null;
  editDraftPos?: Vec2 | null;
  hoverWorldPos: Vec2 | null;
  canPlaceAtHover: boolean;
  hoveredFurnitureId: string | null;
  selectedFurnitureId: string | null;
  dirtyDishes?: number;
  notices: FloatingNotice[];
  hearts: HeartParticle[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFloors(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#96C177';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  for (let i = 0; i < 42; i++) {
    const gx = ((i * 197 + 53) % (WORLD_WIDTH - 80)) + 40;
    const gy = ((i * 313 + 79) % (WORLD_HEIGHT - 80)) + 40;
    if (gx > 75 && gx < 865 && gy > 75 && gy < 925) continue;
    if (gx > 1045 && gx < 1240 && gy > 185 && gy < 340) continue;
    if (gx > 910 && gx < 1280 && gy > 700 && gy < 820) continue;

    ctx.fillStyle = i % 3 === 0 ? '#8BC06B' : '#A1CB84';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 20 + (i % 12), 11 + (i % 7), (i % 5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Backyard wooden fence (with opening at Work Gate y=480..560, without closePath diagonal bug)
  ctx.strokeStyle = '#8B6240';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(36, 36);
  ctx.lineTo(WORLD_WIDTH - 36, 36);
  ctx.lineTo(WORLD_WIDTH - 36, WORK_GATE.y - 44);
  ctx.moveTo(WORLD_WIDTH - 36, WORK_GATE.y + 44);
  ctx.lineTo(WORLD_WIDTH - 36, WORLD_HEIGHT - 36);
  ctx.lineTo(36, WORLD_HEIGHT - 36);
  ctx.lineTo(36, 36);
  ctx.stroke();

  ctx.fillStyle = '#A4754D';
  for (let x = 36; x <= WORLD_WIDTH - 36; x += 64) {
    drawRoundedRect(ctx, x - 6, 28, 12, 16, 3);
    ctx.fill();
    drawRoundedRect(ctx, x - 6, WORLD_HEIGHT - 44, 12, 16, 3);
    ctx.fill();
  }
  for (let y = 36; y <= WORLD_HEIGHT - 36; y += 64) {
    drawRoundedRect(ctx, 28, y - 6, 16, 12, 3);
    ctx.fill();
    if (Math.abs(y - WORK_GATE.y) > 48) {
      drawRoundedRect(ctx, WORLD_WIDTH - 44, y - 6, 16, 12, 3);
      ctx.fill();
    }
  }

  // House foundation shadow
  ctx.fillStyle = 'rgba(30, 25, 20, 0.16)';
  drawRoundedRect(ctx, 80, 82, 796, 858, 10);
  ctx.fill();

  for (const zone of ZONES) {
    if (zone.floor === 'grass') continue;

    ctx.save();
    ctx.beginPath();
    ctx.rect(zone.x, zone.y, zone.w, zone.h);
    ctx.clip();

    if (zone.floor === 'wood-cozy') {
      ctx.fillStyle = '#E5CCA8';
      ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
      const plankH = 28;
      ctx.strokeStyle = 'rgba(148, 107, 62, 0.22)';
      ctx.lineWidth = 1.2;
      for (let py = zone.y; py < zone.y + zone.h; py += plankH) {
        ctx.beginPath();
        ctx.moveTo(zone.x, py);
        ctx.lineTo(zone.x + zone.w, py);
        ctx.stroke();
        const offset = ((py / plankH) % 2) * 55;
        for (let px = zone.x + offset; px < zone.x + zone.w; px += 110) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + plankH);
          ctx.stroke();
        }
      }
    } else if (zone.floor === 'wood-warm') {
      ctx.fillStyle = '#D9B689';
      ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
      const plankH = 30;
      ctx.strokeStyle = 'rgba(122, 82, 42, 0.22)';
      ctx.lineWidth = 1.2;
      for (let py = zone.y; py < zone.y + zone.h; py += plankH) {
        ctx.beginPath();
        ctx.moveTo(zone.x, py);
        ctx.lineTo(zone.x + zone.w, py);
        ctx.stroke();
        const offset = ((py / plankH) % 2) * 65;
        for (let px = zone.x + offset; px < zone.x + zone.w; px += 130) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px, py + plankH);
          ctx.stroke();
        }
      }
    } else if (zone.floor === 'tile-kitchen') {
      const tile = 40;
      for (let ty = zone.y; ty < zone.y + zone.h; ty += tile) {
        for (let tx = zone.x; tx < zone.x + zone.w; tx += tile) {
          const isAlt = ((tx / tile + ty / tile) | 0) % 2 === 0;
          ctx.fillStyle = isAlt ? '#F4EFE6' : '#E2E9DD';
          ctx.fillRect(tx, ty, tile, tile);
        }
      }
      ctx.strokeStyle = 'rgba(155, 148, 136, 0.28)';
      ctx.lineWidth = 1;
      for (let ty = zone.y; ty <= zone.y + zone.h; ty += tile) {
        ctx.beginPath();
        ctx.moveTo(zone.x, ty);
        ctx.lineTo(zone.x + zone.w, ty);
        ctx.stroke();
      }
      for (let tx = zone.x; tx <= zone.x + zone.w; tx += tile) {
        ctx.beginPath();
        ctx.moveTo(tx, zone.y);
        ctx.lineTo(tx, zone.y + zone.h);
        ctx.stroke();
      }
    } else if (zone.floor === 'tile-bathroom') {
      const tile = 32;
      for (let ty = zone.y; ty < zone.y + zone.h; ty += tile) {
        for (let tx = zone.x; tx < zone.x + zone.w; tx += tile) {
          const isAlt = ((Math.floor((tx - zone.x) / tile) + Math.floor((ty - zone.y) / tile)) % 2) === 0;
          ctx.fillStyle = isAlt ? '#F4FAFD' : '#E3F1F7';
          ctx.fillRect(tx, ty, tile, tile);
        }
      }
      ctx.strokeStyle = 'rgba(128, 165, 186, 0.30)';
      ctx.lineWidth = 1;
      for (let ty = zone.y; ty <= zone.y + zone.h; ty += tile) {
        ctx.beginPath();
        ctx.moveTo(zone.x, ty);
        ctx.lineTo(zone.x + zone.w, ty);
        ctx.stroke();
      }
      for (let tx = zone.x; tx <= zone.x + zone.w; tx += tile) {
        ctx.beginPath();
        ctx.moveTo(tx, zone.y);
        ctx.lineTo(tx, zone.y + zone.h);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // Exterior yard doormat
  drawRoundedRect(ctx, 815, 560, 36, 70, 6);
  ctx.fillStyle = '#A87D56';
  ctx.fill();
}

function drawGardenPlots(
  ctx: CanvasRenderingContext2D,
  plots: GardenPlot[],
  activeSeedToPlant: SeedType | null,
  hoveredPlotId: string | null,
  timeSec: number
): void {
  for (const plot of plots) {
    const w = 84;
    const h = 60;
    const x = plot.x - w / 2;
    const y = plot.y - h / 2;
    const isHovered = hoveredPlotId === plot.id;

    // Planter box border
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    drawRoundedRect(ctx, x + 2, y + 4, w, h, 10);
    ctx.fill();

    drawRoundedRect(ctx, x, y, w, h, 10);
    ctx.fillStyle = '#8B5E3C';
    ctx.fill();

    if (isHovered || (activeSeedToPlant && !plot.seed)) {
      ctx.strokeStyle = activeSeedToPlant && !plot.seed ? '#10B981' : '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Soil interior
    drawRoundedRect(ctx, x + 6, y + 6, w - 12, h - 12, 6);
    ctx.fillStyle = plot.watered ? '#5C3D28' : '#7C5438';
    ctx.fill();

    // Soil furrows
    ctx.strokeStyle = plot.watered ? '#492E1C' : '#68442C';
    ctx.lineWidth = 2;
    for (let r = -12; r <= 12; r += 12) {
      ctx.beginPath();
      ctx.moveTo(plot.x - 26, plot.y + r);
      ctx.lineTo(plot.x + 26, plot.y + r);
      ctx.stroke();
    }

    // Plant stages with gentle wind sway
    if (plot.seed && plot.stage > 0) {
      const positions = [-20, 0, 20];

      for (const px of positions) {
        const cx = plot.x + px;
        const cy = plot.y + 4;
        const sway = Math.sin(timeSec * 2.3 + plot.x * 0.02 + px * 0.08) * 2.1;

        if (plot.stage === 1) {
          ctx.strokeStyle = '#65A30D';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + sway * 0.55, cy - 10);
          ctx.stroke();
          ctx.fillStyle = '#84CC16';
          ctx.beginPath();
          ctx.ellipse(cx + 3 + sway * 0.55, cy - 10, 4, 2.5, -0.4 + sway * 0.04, 0, Math.PI * 2);
          ctx.fill();
        } else if (plot.stage === 2) {
          ctx.strokeStyle = '#4D7C0F';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + sway * 0.8, cy - 17);
          ctx.stroke();
          ctx.fillStyle = '#65A30D';
          ctx.beginPath();
          ctx.ellipse(cx - 5 + sway * 0.5, cy - 12, 6, 3.5, -0.5 + sway * 0.04, 0, Math.PI * 2);
          ctx.ellipse(cx + 5 + sway * 0.65, cy - 14, 6, 3.5, 0.5 + sway * 0.04, 0, Math.PI * 2);
          ctx.fill();
        } else if (plot.stage === 3) {
          if (plot.seed === 'carrot') {
            // Plump carrot top peeking out + swaying feathery greens
            ctx.strokeStyle = '#15803D';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.moveTo(cx, cy - 5);
            ctx.lineTo(cx - 6 + sway, cy - 20);
            ctx.moveTo(cx, cy - 5);
            ctx.lineTo(cx + 5 + sway, cy - 22);
            ctx.stroke();

            ctx.fillStyle = '#F97316';
            ctx.beginPath();
            ctx.ellipse(cx, cy - 1, 6.5, 8, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (plot.seed === 'tomato') {
            ctx.fillStyle = '#166534';
            ctx.beginPath();
            ctx.arc(cx + sway * 0.75, cy - 12, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(cx - 4 + sway * 0.75, cy - 10, 4.5, 0, Math.PI * 2);
            ctx.arc(cx + 5 + sway * 0.75, cy - 14, 4, 0, Math.PI * 2);
            ctx.fill();
          } else if (plot.seed === 'sunflower') {
            ctx.strokeStyle = '#15803D';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(cx, cy + 2);
            ctx.lineTo(cx + sway, cy - 18);
            ctx.stroke();

            ctx.fillStyle = '#FACC15';
            for (let p = 0; p < 8; p++) {
              const ang = (p * Math.PI * 2) / 8 + sway * 0.03;
              ctx.beginPath();
              ctx.ellipse(
                cx + sway + Math.cos(ang) * 7,
                cy - 20 + Math.sin(ang) * 7,
                4,
                2.5,
                ang,
                0,
                Math.PI * 2
              );
              ctx.fill();
            }
            ctx.fillStyle = '#78350F';
            ctx.beginPath();
            ctx.arc(cx + sway, cy - 20, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (plot.seed === 'golden') {
            ctx.strokeStyle = '#65A30D';
            ctx.lineWidth = 2.8;
            ctx.beginPath();
            ctx.moveTo(cx, cy + 2);
            ctx.lineTo(cx + sway * 0.7, cy - 16);
            ctx.stroke();

            // Golden leaves
            ctx.fillStyle = '#EAB308';
            ctx.beginPath();
            ctx.ellipse(cx - 5 + sway * 0.5, cy - 10, 5, 2.8, -0.5, 0, Math.PI * 2);
            ctx.ellipse(cx + 5 + sway * 0.5, cy - 12, 5, 2.8, 0.5, 0, Math.PI * 2);
            ctx.fill();

            // Gleaming golden fruit
            const gx = cx + sway * 0.75;
            const gy = cy - 19;
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.arc(gx, gy, 6.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#B45309';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Sparkle highlight
            const shimmer = 0.55 + 0.45 * Math.sin(timeSec * 4.5 + px);
            ctx.fillStyle = `rgba(254, 249, 195, ${shimmer.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(gx - 2, gy - 2, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    if (isHovered || (plot.seed && !plot.watered && plot.stage < 3)) {
      const label = !plot.seed
        ? activeSeedToPlant
          ? 'Plantar aqui'
          : 'Canteiro vazio'
        : plot.stage === 3
          ? 'Pronto! (clique)'
          : !plot.watered
            ? 'Regar (clique)'
            : 'Crescendo...';

      ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
      const lw = ctx.measureText(label).width + 12;
      drawRoundedRect(ctx, plot.x - lw / 2, y - 24, lw, 18, 5);
      ctx.fillStyle = plot.stage === 3 ? '#047857' : !plot.watered && plot.seed ? '#0284C7' : '#2B2520';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, plot.x, y - 15);
    }
  }
}

function drawWorkGate(
  ctx: CanvasRenderingContext2D,
  pet: PetState,
  hoveredGate: boolean
): void {
  const gx = WORK_GATE.x;
  const gy = WORK_GATE.y;

  // Gate posts
  ctx.fillStyle = '#7C4D2B';
  drawRoundedRect(ctx, gx - 10, gy - 48, 16, 16, 4);
  ctx.fill();
  drawRoundedRect(ctx, gx - 10, gy + 32, 16, 16, 4);
  ctx.fill();

  // Swinging gate bar
  ctx.strokeStyle = hoveredGate ? '#F59E0B' : '#B47E52';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx - 2, gy - 36);
  ctx.lineTo(gx - 2, gy + 36);
  ctx.stroke();

  // Wooden signpost
  drawRoundedRect(ctx, gx - 58, gy - 70, 68, 22, 6);
  ctx.fillStyle = hoveredGate ? '#D97706' : '#2B2520';
  ctx.fill();
  ctx.fillStyle = '#FAF7F2';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Trabalho', gx - 24, gy - 59);

  if (pet.state === 'WORKING') {
    const secs = Math.max(1, Math.ceil(pet.stateTimer));
    const badge = `Na cidade · ${secs}s`;
    const bw = ctx.measureText(badge).width + 16;
    drawRoundedRect(ctx, gx - bw - 14, gy - 12, bw, 24, 8);
    ctx.fillStyle = '#047857';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(badge, gx - bw / 2 - 14, gy);
  }
}

function drawStaticProps(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  hoveredPond = false,
  lakeCooldownMs = 0,
  pondSplashActive = false
): void {
  for (const obs of STATIC_OBSTACLES) {
    if (obs.kind === 'pond') {
      const cx = obs.x + obs.w / 2;
      const cy = obs.y + obs.h / 2;
      ctx.fillStyle = '#B8B0A2';
      ctx.beginPath();
      ctx.ellipse(cx, cy, obs.w / 2 + 8, obs.h / 2 + 8, 0, 0, Math.PI * 2);
      ctx.fill();
      if (hoveredPond) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = '#6FAED9';
      ctx.beginPath();
      ctx.ellipse(cx, cy, obs.w / 2, obs.h / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      const rippleR = 16 + ((timeSec * 14) % 34);
      const rippleAlpha = Math.max(0, 1 - rippleR / 50) * 0.45;
      ctx.strokeStyle = `rgba(255, 255, 255, ${rippleAlpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx - 12, cy + 4, rippleR, rippleR * 0.68, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (pondSplashActive) {
        for (let r = 0; r < 3; r++) {
          const phase = (timeSec * 2.4 + r * 0.33) % 1;
          const rx = 14 + phase * (obs.w * 0.4);
          const ry = 10 + phase * (obs.h * 0.4);
          ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - phase) * 0.85).toFixed(2)})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let d = 0; d < 6; d++) {
          const ang = (d * Math.PI * 2) / 6 + timeSec * 4;
          const dist = 16 + Math.abs(Math.sin(timeSec * 8 + d)) * 22;
          const dx = cx + Math.cos(ang) * dist;
          const dy = cy + Math.sin(ang) * dist * 0.65 - Math.abs(Math.cos(timeSec * 9 + d)) * 10;
          ctx.fillStyle = '#E0F2FE';
          ctx.beginPath();
          ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#5FA35D';
      ctx.beginPath();
      ctx.arc(cx + 28, cy - 12, 13, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(cx + 28, cy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FAD2E1';
      ctx.beginPath();
      ctx.arc(cx + 28, cy - 14, 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (hoveredPond) {
        const secsLeft = Math.max(0, Math.ceil(lakeCooldownMs / 1000));
        const mm = Math.floor(secsLeft / 60).toString().padStart(2, '0');
        const ss = (secsLeft % 60).toString().padStart(2, '0');
        const label =
          lakeCooldownMs > 0
            ? `🏊 Lago em descanso (${mm}:${ss})`
            : '🏊 Nadar / Refrescar no Lago';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        const lw = ctx.measureText(label).width + 16;
        drawRoundedRect(ctx, cx - lw / 2, obs.y - 30, lw, 22, 7);
        ctx.fillStyle = lakeCooldownMs > 0 ? '#475569' : '#0284C7';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, cx, obs.y - 19);
      }
    }
  }

  const plants = [
    { x: 118, y: 520 },
    { x: 568, y: 520 },
  ];
  for (const p of plants) {
    const isOutdoor = p.x > 870;
    const swayRot = Math.sin(timeSec * (isOutdoor ? 2.1 : 1.1) + p.x * 0.03) * (isOutdoor ? 0.085 : 0.025);

    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.arc(p.x + 2, p.y + 4, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C97B57';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(swayRot);
    ctx.fillStyle = '#4F8A54';
    for (let a = 0; a < 5; a++) {
      const ang = (a * Math.PI * 2) / 5 + 0.3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * 9, Math.sin(ang) * 9, 9, 5, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6DB36F';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWalls(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(35, 25, 15, 0.16)';
  for (const w of WALLS) {
    ctx.fillRect(w.x + 4, w.y + 6, w.w, w.h);
  }
  for (const w of WALLS) {
    ctx.fillStyle = '#EFE8DC';
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = '#B9AD99';
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x, w.y, w.w, w.h);
  }
  const windows = [
    { x: 210, y: 74, w: 96, h: 16 },
    { x: 610, y: 74, w: 110, h: 16 },
    { x: 74, y: 690, w: 16, h: 96 },
  ];
  for (const win of windows) {
    ctx.fillStyle = '#B8E1F4';
    ctx.fillRect(win.x, win.y, win.w, win.h);
    ctx.strokeStyle = '#7AA6BC';
    ctx.lineWidth = 2;
    ctx.strokeRect(win.x, win.y, win.w, win.h);
  }
}

function drawDirtyDishesOverlay(
  ctx: CanvasRenderingContext2D,
  count: number,
  timeSec: number,
  alpha: number,
  isHovered: boolean
): void {
  if (count <= 0) return;

  const stackCount = Math.min(5, count);
  for (let i = 0; i < stackCount; i++) {
    const px = -2 + (i % 2 === 0 ? -1 : 1) * (i * 0.8);
    const py = 2 - i * 3.2;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.beginPath();
    ctx.ellipse(px + 1, py + 1.5, 9, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(px, py, 9, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Food smudge on plate
    ctx.fillStyle = i % 2 === 0 ? '#D97706' : '#EF4444';
    ctx.beginPath();
    ctx.arc(px - 2.5 + (i % 3), py - 0.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dirty kitchen flies & odor wisps when >= 3 dirty dishes accumulate
  if (count >= 3) {
    ctx.save();
    ctx.strokeStyle = 'rgba(101, 163, 13, 0.72)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    for (let w = 0; w < 3; w++) {
      const phase = (timeSec * 0.95 + w * 0.33) % 1;
      const sx = -9 + w * 9 + Math.sin(timeSec * 4 + w) * 2.5;
      const sy = -6 - phase * 22;
      ctx.globalAlpha = alpha * (1 - phase) * 0.9;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + 3.5, sy - 4, sx - 1, sy - 8);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    for (let f = 0; f < 3; f++) {
      const ang = timeSec * (4.4 + f * 0.9) + f * 2.1;
      const fx = Math.cos(ang) * (10 + f * 2.5);
      const fy = -16 + Math.sin(ang * 1.7) * 6.5;
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.beginPath();
      ctx.ellipse(fx - 1.5, fy - 1.2, 1.6, 0.9, -0.5, 0, Math.PI * 2);
      ctx.ellipse(fx + 1.5, fy - 1.2, 1.6, 0.9, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (isHovered || count >= 3) {
    const label = count >= 3 ? `🍽️ ${count} louças sujas!` : `🍽️ ${count} louça${count > 1 ? 's' : ''}`;
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    const w = ctx.measureText(label).width + 10;
    drawRoundedRect(ctx, -w / 2, -40, w, 17, 5);
    ctx.fillStyle = count >= 3 ? '#DC2626' : '#B45309';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -31.5);
  }
}

function drawFurnitureItem(
  ctx: CanvasRenderingContext2D,
  item: PlacedFurniture,
  timeSec: number,
  isHovered: boolean,
  isSelected: boolean,
  petUsingThis: boolean,
  alpha = 1,
  dirtyDishesOnItem = 0
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(item.x, item.y);
  if (item.rotation) {
    ctx.rotate((item.rotation * Math.PI) / 180);
  }

  if (isHovered || isSelected) {
    ctx.strokeStyle = isSelected ? '#D97706' : 'rgba(217, 119, 6, 0.65)';
    ctx.lineWidth = isSelected ? 3 : 2;
    ctx.setLineDash(isSelected ? [] : [5, 4]);
    if (item.type === 'rug_living') {
      drawRoundedRect(ctx, -114, -79, 228, 158, 18);
      ctx.stroke();
    } else if (item.type === 'rug_bathroom') {
      drawRoundedRect(ctx, -35, -18, 70, 36, 10);
      ctx.stroke();
    } else {
      const r = FURNITURE_CATALOG[item.type].radius + 8;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  if (item.type === 'fridge') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    drawRoundedRect(ctx, -20, -22, 42, 48, 9);
    ctx.fill();
    drawRoundedRect(ctx, -22, -26, 42, 48, 9);
    ctx.fillStyle = '#D9EDE2';
    ctx.fill();
    ctx.strokeStyle = '#7CA690';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(18, -6);
    ctx.stroke();
    ctx.fillStyle = '#5F8471';
    drawRoundedRect(ctx, 11, -18, 4, 9, 2);
    ctx.fill();
    drawRoundedRect(ctx, 11, -1, 4, 14, 2);
    ctx.fill();

    ctx.fillStyle = '#E07A5F';
    ctx.beginPath();
    ctx.arc(-20, 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF8F0';
    ctx.beginPath();
    ctx.arc(-20, 22, 8.5, 0, Math.PI * 2);
    ctx.fill();

    if (item.foodStock > 0) {
      ctx.fillStyle = '#B8743B';
      const pieces = Math.min(item.foodStock + 2, 6);
      for (let i = 0; i < pieces; i++) {
        const ang = (i * Math.PI * 2) / pieces;
        const dist = i === 0 ? 0 : 4;
        ctx.beginPath();
        ctx.arc(-20 + Math.cos(ang) * dist, 22 + Math.sin(ang) * dist, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (isHovered || item.foodStock === 0) {
      const label = item.foodStock === 0 ? 'Vazia' : `${item.foodStock}/${item.maxFoodStock}`;
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = ctx.measureText(label).width + 12;
      drawRoundedRect(ctx, -w / 2, -46, w, 18, 5);
      ctx.fillStyle = item.foodStock === 0 ? '#DC2626' : '#2B2520';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -37);
    }
  } else if (item.type === 'mat') {
    // Simple starter sleeping mat
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    drawRoundedRect(ctx, -28, -19, 58, 40, 10);
    ctx.fill();
    drawRoundedRect(ctx, -30, -21, 58, 40, 10);
    ctx.fillStyle = '#CBD5E1';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, -23, -14, 44, 26, 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
  } else if (item.type === 'bed') {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(2, 5, 36, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D68A7C';
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 27, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B4685B';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFF3E4';
    ctx.beginPath();
    ctx.ellipse(0, 1, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F2C57C';
    ctx.beginPath();
    ctx.ellipse(10, 4, 13, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'easel') {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(2, 10, 24, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8B5E3C';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-16, 18);
    ctx.moveTo(0, -26);
    ctx.lineTo(16, 18);
    ctx.moveTo(0, -26);
    ctx.lineTo(0, 22);
    ctx.stroke();

    drawRoundedRect(ctx, -18, -24, 36, 30, 3);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = '#C7B8A1';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(-6, -13, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(-12, -5, 24, 6);
    ctx.fillStyle = '#10B981';
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(0, -8);
    ctx.lineTo(10, 2);
    ctx.closePath();
    ctx.fill();

    if (petUsingThis) {
      for (let s = 0; s < 3; s++) {
        const ang = timeSec * 3 + (s * Math.PI * 2) / 3;
        const sx = Math.cos(ang) * 26;
        const sy = -10 + Math.sin(ang * 1.3) * 14;
        ctx.fillStyle = ['#F59E0B', '#EC4899', '#38BDF8'][s];
        ctx.beginPath();
        ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#E5C69B';
    ctx.beginPath();
    ctx.ellipse(20, 12, 9, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'computer') {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    drawRoundedRect(ctx, -26, -18, 54, 40, 6);
    ctx.fill();
    drawRoundedRect(ctx, -28, -22, 56, 38, 6);
    ctx.fillStyle = '#B88456';
    ctx.fill();
    ctx.strokeStyle = '#8C5E37';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, -18, -20, 36, 22, 4);
    ctx.fillStyle = '#334155';
    ctx.fill();
    drawRoundedRect(ctx, -15, -17, 30, 16, 2);
    ctx.fillStyle = petUsingThis ? '#60A5FA' : '#93C5FD';
    ctx.fill();
    if (petUsingThis) {
      const barW = 10 + Math.sin(timeSec * 6) * 6;
      ctx.fillStyle = '#EFF6FF';
      ctx.fillRect(-12, -14, barW, 3);
      ctx.fillRect(-12, -8, 18, 3);
    }
    drawRoundedRect(ctx, -12, 6, 24, 7, 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.ellipse(18, 10, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'diary') {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    drawRoundedRect(ctx, -20, -16, 42, 34, 7);
    ctx.fill();
    drawRoundedRect(ctx, -22, -20, 42, 34, 7);
    ctx.fillStyle = '#A97142';
    ctx.fill();
    ctx.strokeStyle = '#7D4E28';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, -14, -14, 24, 22, 3);
    ctx.fillStyle = '#7C2D49';
    ctx.fill();
    ctx.strokeStyle = '#581C32';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawRoundedRect(ctx, 7, -6, 5, 6, 1.5);
    ctx.fillStyle = '#FBBF24';
    ctx.fill();
    ctx.strokeStyle = '#FFFDF9';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12, 8);
    ctx.lineTo(19, -10);
    ctx.stroke();

    if (petUsingThis) {
      const bob = Math.sin(timeSec * 8) * 3;
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(0, -24 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isHovered) {
      const label = 'Diário (clique)';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = ctx.measureText(label).width + 12;
      drawRoundedRect(ctx, -w / 2, -40, w, 18, 5);
      ctx.fillStyle = '#2B2520';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -31);
    }
  } else if (item.type === 'ball') {
    const hop = petUsingThis ? -Math.abs(Math.sin(timeSec * 8)) * 7 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(2, 6, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, hop);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Classic pentagon patches
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.arc(-8, -6, 3, 0, Math.PI * 2);
    ctx.arc(8, -5, 3, 0, Math.PI * 2);
    ctx.arc(-6, 8, 3, 0, Math.PI * 2);
    ctx.arc(7, 7, 3, 0, Math.PI * 2);
    ctx.fill();

    if (isHovered) {
      const label = 'Pênaltis (clique)';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      const w = ctx.measureText(label).width + 12;
      drawRoundedRect(ctx, -w / 2, -34, w, 18, 5);
      ctx.fillStyle = '#047857';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -25);
    }
  } else if (item.type === 'shower_basic' || item.type === 'shower_electric') {
    const isElectric = item.type === 'shower_electric';
    // Shadow & shower tray
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    drawRoundedRect(ctx, -20, -18, 44, 44, 10);
    ctx.fill();
    drawRoundedRect(ctx, -22, -22, 44, 44, 10);
    ctx.fillStyle = isElectric ? '#ECFEFF' : '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = isElectric ? '#0891B2' : '#94A3B8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner wet basin & drain
    drawRoundedRect(ctx, -16, -16, 32, 32, 7);
    ctx.fillStyle = isElectric ? '#CFFAFE' : '#E0F2FE';
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.arc(0, 4, 4, 0, Math.PI * 2);
    ctx.fill();

    // Showerhead / electric heater box at top edge
    if (isElectric) {
      drawRoundedRect(ctx, -12, -24, 24, 12, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.arc(6, -18, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, -13);
      ctx.stroke();
    }
    ctx.fillStyle = isElectric ? '#0284C7' : '#94A3B8';
    ctx.beginPath();
    ctx.arc(0, -10, isElectric ? 7 : 5.5, 0, Math.PI * 2);
    ctx.fill();

    if (petUsingThis) {
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      for (let d = -2; d <= 2; d++) {
        const dropPhase = ((timeSec * 3.5 + Math.abs(d) * 0.25) % 1);
        const dy = -4 + dropPhase * 16;
        ctx.beginPath();
        ctx.moveTo(d * 4, dy);
        ctx.lineTo(d * 4, dy + 4);
        ctx.stroke();
      }
    }
  } else if (item.type === 'bathtub') {
    // Foam bathtub
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    drawRoundedRect(ctx, -30, -19, 64, 42, 18);
    ctx.fill();
    drawRoundedRect(ctx, -32, -22, 64, 42, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    drawRoundedRect(ctx, -26, -16, 52, 30, 14);
    ctx.fillStyle = '#7DD3FC';
    ctx.fill();

    // Fluffy foam clusters & rubber duck
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    const foamSpots = [
      { x: -16, y: -4, r: 7 },
      { x: -7, y: 2, r: 8 },
      { x: 4, y: -5, r: 7.5 },
      { x: 14, y: 1, r: 7 },
      { x: -1, y: 5, r: 6.5 },
    ];
    for (const f of foamSpots) {
      const puff = petUsingThis ? f.r + Math.sin(timeSec * 5 + f.x) * 1.1 : f.r;
      ctx.beginPath();
      ctx.arc(f.x, f.y, puff, 0, Math.PI * 2);
      ctx.fill();
    }
    // Silver faucet on left rim
    ctx.fillStyle = '#94A3B8';
    drawRoundedRect(ctx, -31, -4, 7, 8, 2);
    ctx.fill();
    // Cute rubber ducky
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(15, -7, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(19, -7, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'ofuro') {
    // Round cedar wooden soaking tub
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.arc(2, 5, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B87A4B';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#784622';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Warm steaming water
    ctx.fillStyle = '#67E8F9';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9A633A';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Small wooden bench/ledge & floating yuzu citrus
    ctx.fillStyle = '#C98A5B';
    drawRoundedRect(ctx, -12, -21, 24, 6, 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(9, 7, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Rising gentle steam wisps
    const wispCount = petUsingThis ? 4 : 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let s = 0; s < wispCount; s++) {
      const phase = (timeSec * 0.9 + s * 0.35) % 1;
      const sx = -8 + s * 6 + Math.sin(timeSec * 3 + s) * 2;
      const sy = 2 - phase * 18;
      ctx.globalAlpha = alpha * (1 - phase) * 0.85;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 2, sy - 6);
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
  } else if (item.type === 'sofa') {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    drawRoundedRect(ctx, -26, -30, 56, 66, 12);
    ctx.fill();
    drawRoundedRect(ctx, -28, -33, 56, 66, 12);
    ctx.fillStyle = '#6D8B74';
    ctx.fill();
    ctx.strokeStyle = '#536D59';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, -23, -27, 15, 54, 6);
    ctx.fillStyle = '#5B7662';
    ctx.fill();
    drawRoundedRect(ctx, -5, -26, 28, 24, 6);
    ctx.fillStyle = '#7E9E85';
    ctx.fill();
    drawRoundedRect(ctx, -5, 2, 28, 24, 6);
    ctx.fill();
  } else if (item.type === 'table') {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    drawRoundedRect(ctx, -20, -22, 44, 48, 9);
    ctx.fill();
    drawRoundedRect(ctx, -22, -24, 44, 48, 9);
    ctx.fillStyle = '#9C6B43';
    ctx.fill();
    ctx.strokeStyle = '#7A502E';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawRoundedRect(ctx, -13, -15, 20, 14, 2);
    ctx.fillStyle = '#F2E9E4';
    ctx.fill();
    ctx.fillStyle = '#E09F3E';
    ctx.beginPath();
    ctx.arc(8, 10, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'bookshelf') {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    drawRoundedRect(ctx, -34, -17, 70, 38, 6);
    ctx.fill();
    drawRoundedRect(ctx, -35, -19, 70, 38, 6);
    ctx.fillStyle = '#7D5434';
    ctx.fill();
    ctx.strokeStyle = '#5E3D23';
    ctx.lineWidth = 2;
    ctx.stroke();
    const bookColors = ['#E07A5F', '#F2CC8F', '#81B29A', '#3D405B', '#E5989B', '#98C1D9'];
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = bookColors[i % bookColors.length];
      drawRoundedRect(ctx, -29 + i * 10, -13, 8, 24, 2);
      ctx.fill();
    }
  } else if (item.type === 'grass_tuft') {
    const sway = Math.sin(timeSec * 2.1 + item.x * 0.04) * 1.8;
    ctx.fillStyle = 'rgba(72, 126, 48, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4E873B';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    const blades = [
      { bx: -7, tx: -11 + sway, ty: -8 },
      { bx: -2, tx: -3 + sway * 1.1, ty: -12 },
      { bx: 3, tx: 5 + sway * 0.9, ty: -11 },
      { bx: 7, tx: 12 + sway, ty: -7 },
    ];
    for (const b of blades) {
      ctx.beginPath();
      ctx.moveTo(b.bx, 4);
      ctx.quadraticCurveTo(b.bx, b.ty * 0.4, b.tx, b.ty);
      ctx.stroke();
    }
  } else if (item.type === 'pebble_stone') {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 16, 11, 0.18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#D7CFC2';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#B4AA99';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#EAE4DA';
    ctx.beginPath();
    ctx.ellipse(-4, -3, 6, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C6BEB0';
    ctx.beginPath();
    ctx.arc(10, 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'wildflower') {
    const sway = Math.sin(timeSec * 2.2 + item.y * 0.05) * 1.5;
    ctx.fillStyle = '#558B3E';
    ctx.beginPath();
    ctx.ellipse(-4, 6, 6, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(4, 6, 6, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();

    const isPink = Math.floor((item.x + item.y) / 40) % 2 === 0;
    ctx.fillStyle = isPink ? '#F9A8D4' : '#FEF08A';
    for (let p = 0; p < 5; p++) {
      const ang = (p * Math.PI * 2) / 5 + sway * 0.05;
      ctx.beginPath();
      ctx.arc(sway + Math.cos(ang) * 5.5, -2 + Math.sin(ang) * 5.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(sway, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'bush') {
    const sway = Math.sin(timeSec * 1.6 + item.x * 0.02) * 0.8;
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(2, 6, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3F7D3E';
    ctx.beginPath();
    ctx.arc(-7 + sway, 1, 11, 0, Math.PI * 2);
    ctx.arc(7 + sway, 1, 11, 0, Math.PI * 2);
    ctx.arc(sway, -6, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5FA35D';
    ctx.beginPath();
    ctx.arc(-4 + sway, -3, 8, 0, Math.PI * 2);
    ctx.arc(5 + sway, -2, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FBCFE8';
    ctx.beginPath();
    ctx.arc(-5 + sway, -5, 2.2, 0, Math.PI * 2);
    ctx.arc(6 + sway, -1, 2.2, 0, Math.PI * 2);
    ctx.arc(1 + sway, 4, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'kitchen_sink') {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    drawRoundedRect(ctx, -18, -16, 38, 38, 6);
    ctx.fill();
    drawRoundedRect(ctx, -19, -19, 38, 38, 6);
    ctx.fillStyle = item.color ?? '#F5F0E6';
    ctx.fill();
    ctx.strokeStyle = '#C8BEAA';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Warm wood front cabinet trim
    drawRoundedRect(ctx, -18, 13, 36, 5, 2);
    ctx.fillStyle = '#BA8759';
    ctx.fill();

    // Stainless steel basin
    drawRoundedRect(ctx, -13, -11, 26, 20, 4);
    ctx.fillStyle = '#CFD9DF';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Drain
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Chrome faucet
    ctx.fillStyle = '#94A3B8';
    drawRoundedRect(ctx, -4, -16, 8, 4, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, -6);
    ctx.stroke();

    if (dirtyDishesOnItem > 0) {
      drawDirtyDishesOverlay(ctx, dirtyDishesOnItem, timeSec, alpha, isHovered);
    }
  } else if (item.type === 'kitchen_counter') {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    drawRoundedRect(ctx, -18, -16, 38, 38, 6);
    ctx.fill();
    drawRoundedRect(ctx, -19, -19, 38, 38, 6);
    ctx.fillStyle = item.color ?? '#F5F0E6';
    ctx.fill();
    ctx.strokeStyle = '#C8BEAA';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawRoundedRect(ctx, -18, 13, 36, 5, 2);
    ctx.fillStyle = '#BA8759';
    ctx.fill();

    // Wooden cutting board
    drawRoundedRect(ctx, -11, -9, 22, 16, 3);
    ctx.fillStyle = '#C8925C';
    ctx.fill();
    ctx.strokeStyle = '#A4713E';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (dirtyDishesOnItem > 0) {
      drawDirtyDishesOverlay(ctx, dirtyDishesOnItem, timeSec, alpha, isHovered);
    }
  } else if (item.type === 'kitchen_stove') {
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    drawRoundedRect(ctx, -18, -16, 38, 38, 6);
    ctx.fill();
    drawRoundedRect(ctx, -19, -19, 38, 38, 6);
    ctx.fillStyle = item.color ?? '#F5F0E6';
    ctx.fill();
    ctx.strokeStyle = '#C8BEAA';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    drawRoundedRect(ctx, -18, 13, 36, 5, 2);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Glass cooktop inset
    drawRoundedRect(ctx, -14, -14, 28, 24, 4);
    ctx.fillStyle = '#334155';
    ctx.fill();

    // 4 burners
    const burners = [
      { bx: -6, by: -7, r: 4.2 },
      { bx: 6, by: -7, r: 3.6 },
      { bx: -6, by: 3, r: 3.6 },
      { bx: 6, by: 3, r: 4.4 },
    ];
    for (const b of burners) {
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Small stove control knobs
    ctx.fillStyle = '#E2E8F0';
    for (let k = -9; k <= 9; k += 6) {
      ctx.beginPath();
      ctx.arc(k, 15.5, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (item.type === 'rug_living') {
    drawRoundedRect(ctx, -110, -75, 220, 150, 16);
    ctx.fillStyle = item.color ?? '#EAE0D0';
    ctx.fill();
    ctx.strokeStyle = '#C99E76';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    drawRoundedRect(ctx, -95, -60, 190, 120, 10);
    ctx.strokeStyle = '#D9B99B';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (item.type === 'rug_bathroom') {
    drawRoundedRect(ctx, -31, -14, 62, 28, 8);
    ctx.fillStyle = item.color ?? '#BAE6FD';
    ctx.fill();
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 1.4;
    for (let rx = -20; rx <= 20; rx += 10) {
      ctx.beginPath();
      ctx.moveTo(rx, -9);
      ctx.lineTo(rx, 9);
      ctx.stroke();
    }
  } else if (item.type === 'fishing_rod') {
    // Wooden stand & bait bucket
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bait bucket
    drawRoundedRect(ctx, -14, -2, 15, 16, 4);
    ctx.fillStyle = '#64748B';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.ellipse(-6.5, 0, 6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Angled bamboo fishing rod
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4, 14);
    ctx.lineTo(15, -22);
    ctx.stroke();

    // Fishing line + red/white bobber
    const bobSwing = Math.sin(timeSec * 2.4 + item.x) * 1.8;
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(15, -22);
    ctx.lineTo(17 + bobSwing, -5);
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(17 + bobSwing, -4, 3.2, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(17 + bobSwing, -4, 3.2, 0, Math.PI);
    ctx.fill();
  } else if (item.type === 'basketball_hoop') {
    // Ground base shadow
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 18, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Weighted base
    drawRoundedRect(ctx, -14, 8, 28, 12, 4);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Pole
    drawRoundedRect(ctx, -3, -22, 6, 32, 2);
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Backboard
    drawRoundedRect(ctx, -20, -40, 40, 24, 4);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner shooter square
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-7, -33, 14, 11);

    // Net
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-7, -21);
    ctx.lineTo(-4, -10);
    ctx.lineTo(4, -10);
    ctx.lineTo(7, -21);
    ctx.moveTo(-4, -21);
    ctx.lineTo(0, -10);
    ctx.moveTo(4, -21);
    ctx.lineTo(0, -10);
    ctx.stroke();

    // Orange rim
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, -21, 9, 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item.type === 'arcade_cabinet') {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    drawRoundedRect(ctx, -18, -18, 38, 42, 6);
    ctx.fill();

    // Cabinet body
    drawRoundedRect(ctx, -19, -24, 38, 46, 6);
    ctx.fillStyle = '#312E81';
    ctx.fill();
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Marquee banner
    drawRoundedRect(ctx, -15, -21, 30, 7, 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();

    // Glowing CRT screen
    drawRoundedRect(ctx, -14, -11, 28, 18, 3);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    const glow = 0.65 + 0.35 * Math.sin(timeSec * 3.5 + item.x);
    ctx.fillStyle = `rgba(56, 189, 248, ${(0.35 * glow).toFixed(2)})`;
    ctx.fillRect(-12, -9, 24, 14);
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(2, -9, 4, 6);
    ctx.fillRect(2, 0, 4, 5);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-5, -2, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Control deck with joystick + buttons
    drawRoundedRect(ctx, -16, 9, 32, 9, 2);
    ctx.fillStyle = '#4338CA';
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(-8, 13, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(4, 13, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(9, 12, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.type === 'acoustic_guitar') {
    // Stand shadow
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // A-frame guitar stand legs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(0, -4);
    ctx.lineTo(10, 14);
    ctx.stroke();

    // Tilted acoustic guitar body
    ctx.save();
    ctx.rotate(0.22);
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -4, 7.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Soundhole & bridge
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(0, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3.5, 6.5, 7, 2);

    // Neck & headstock
    drawRoundedRect(ctx, -2, -23, 4, 16, 1);
    ctx.fillStyle = '#78350F';
    ctx.fill();
    drawRoundedRect(ctx, -3, -27, 6, 5, 1.5);
    ctx.fillStyle = '#451A03';
    ctx.fill();
    ctx.restore();
  } else if (item.type === 'bed_comfy') {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    drawRoundedRect(ctx, -31, -21, 66, 48, 12);
    ctx.fill();

    // Rich mahogany headboard & frame
    drawRoundedRect(ctx, -33, -24, 66, 48, 11);
    ctx.fillStyle = '#7C2D12';
    ctx.fill();
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Plush white mattress
    drawRoundedRect(ctx, -29, -18, 58, 38, 8);
    ctx.fillStyle = '#FFFBEB';
    ctx.fill();

    // Dual fluffy pillows
    drawRoundedRect(ctx, -25, -15, 22, 12, 4);
    ctx.fillStyle = '#FDE68A';
    ctx.fill();
    drawRoundedRect(ctx, 3, -15, 22, 12, 4);
    ctx.fill();

    // Luxury velvet quilt + gold trim
    drawRoundedRect(ctx, -29, -1, 58, 22, 7);
    ctx.fillStyle = '#0F766E';
    ctx.fill();
    drawRoundedRect(ctx, -29, -1, 58, 5, 2);
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
  } else if (item.type === 'nightstand_lamp') {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    drawRoundedRect(ctx, -14, -10, 30, 28, 6);
    ctx.fill();

    // Wooden nightstand table
    drawRoundedRect(ctx, -15, -13, 30, 28, 5);
    ctx.fillStyle = '#92400E';
    ctx.fill();
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Drawer line & gold knob
    drawRoundedRect(ctx, -11, 2, 22, 10, 2);
    ctx.fillStyle = '#B45309';
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, 7, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Lamp base & warm shade
    ctx.fillStyle = '#D97706';
    drawRoundedRect(ctx, -3, -10, 6, 7, 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-10, -9);
    ctx.lineTo(10, -9);
    ctx.lineTo(6, -21);
    ctx.lineTo(-6, -21);
    ctx.closePath();
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Soft ambient halo around lamp shade
    const pulse = 0.25 + 0.1 * Math.sin(timeSec * 2.5 + item.x);
    const halo = ctx.createRadialGradient(0, -15, 2, 0, -15, 22);
    halo.addColorStop(0, `rgba(253, 224, 71, ${pulse.toFixed(2)})`);
    halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -15, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlacementGrid(
  ctx: CanvasRenderingContext2D,
  activeType: FurnitureType,
  furniture: PlacedFurniture[],
  movingId: string | null | undefined,
  draftPos: Vec2 | null | undefined,
  hoverWorldPos: Vec2 | null
): void {
  const radius = FURNITURE_CATALOG[activeType].radius;
  const bathOnly = isBathFurniture(activeType);
  const yardOnly = isYardOnlyFurniture(activeType);
  const indoorOnly = isIndoorOnlyFurniture(activeType);
  const cellsToDraw = new Set<string>();

  if (yardOnly) {
    // Full yard grid for outdoor grass, pebbles, flowers, bushes & yard minigames
    for (let row = 2; row <= 22; row++) {
      for (let col = 22; col <= 32; col++) {
        cellsToDraw.add(`${col},${row}`);
      }
    }
  } else {
    // All indoor room tiles (Quarto, Cozinha, Sala de Estar, Banheiro)
    for (let row = 2; row <= 22; row++) {
      for (let col = 2; col <= 20; col++) {
        cellsToDraw.add(`${col},${row}`);
      }
    }
  }

  // If moving/placing flexible furniture outdoors, also illuminate yard grid tiles around draft/hover
  if (!bathOnly && !yardOnly && !indoorOnly && !isRugFurniture(activeType)) {
    const yardAnchors = [draftPos, hoverWorldPos].filter((p): p is Vec2 => Boolean(p));
    for (const anchor of yardAnchors) {
      if (anchor.x >= 840) {
        const snapped = snapToGridCenter(anchor.x, anchor.y);
        const ac = Math.floor(snapped.x / NAV_CELL_SIZE);
        const ar = Math.floor(snapped.y / NAV_CELL_SIZE);
        for (let dr = -3; dr <= 3; dr++) {
          for (let dc = -3; dc <= 3; dc++) {
            const c = ac + dc;
            const r = ar + dr;
            if (c >= 2 && c <= NAV_COLS - 2 && r >= 2 && r <= NAV_ROWS - 2) {
              cellsToDraw.add(`${c},${r}`);
            }
          }
        }
      }
    }
  }

  ctx.save();
  for (const key of cellsToDraw) {
    const [colStr, rowStr] = key.split(',');
    const col = Number(colStr);
    const row = Number(rowStr);
    const tx = col * NAV_CELL_SIZE;
    const ty = row * NAV_CELL_SIZE;
    const cx = tx + NAV_CELL_SIZE / 2;
    const cy = ty + NAV_CELL_SIZE / 2;

    const valid = canPlaceFurniture(
      cx,
      cy,
      radius,
      furniture,
      movingId ?? undefined,
      activeType
    );

    ctx.fillStyle = valid ? 'rgba(16, 185, 129, 0.18)' : 'rgba(239, 68, 68, 0.18)';
    ctx.fillRect(tx + 1, ty + 1, NAV_CELL_SIZE - 2, NAV_CELL_SIZE - 2);
    ctx.strokeStyle = valid ? 'rgba(5, 150, 105, 0.36)' : 'rgba(220, 38, 38, 0.34)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 1, ty + 1, NAV_CELL_SIZE - 2, NAV_CELL_SIZE - 2);
  }

  // Subtle hover cursor tile outline (never auto-commits)
  if (hoverWorldPos) {
    const hoverSnap = snapToGridCenter(hoverWorldPos.x, hoverWorldPos.y);
    const hx = hoverSnap.x - NAV_CELL_SIZE / 2;
    const hy = hoverSnap.y - NAV_CELL_SIZE / 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(hx + 2, hy + 2, NAV_CELL_SIZE - 4, NAV_CELL_SIZE - 4);
    ctx.setLineDash([]);
  }

  // Active locked draft cell highlight
  if (draftPos) {
    const draftSnap = snapToGridCenter(draftPos.x, draftPos.y);
    const validDraft = canPlaceFurniture(
      draftSnap.x,
      draftSnap.y,
      radius,
      furniture,
      movingId ?? undefined,
      activeType
    );
    const dx = draftSnap.x - NAV_CELL_SIZE / 2;
    const dy = draftSnap.y - NAV_CELL_SIZE / 2;
    ctx.fillStyle = validDraft ? 'rgba(16, 185, 129, 0.34)' : 'rgba(239, 68, 68, 0.36)';
    ctx.fillRect(dx + 1, dy + 1, NAV_CELL_SIZE - 2, NAV_CELL_SIZE - 2);
    ctx.strokeStyle = validDraft ? '#059669' : '#DC2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(dx + 1.5, dy + 1.5, NAV_CELL_SIZE - 3, NAV_CELL_SIZE - 3);
  }
  ctx.restore();
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export interface DrawPetCharacterOptions {
  ctx: CanvasRenderingContext2D;
  x: number;
  y: number;
  appearance: PetAppearance;
  timeSec: number;
  scale?: number;
  walkCycle?: number;
  isMoving?: boolean;
  isSleeping?: boolean;
  isEating?: boolean;
  isPainting?: boolean;
  isCalling?: boolean;
  isHappyEyes?: boolean;
  isComplaining?: boolean;
  isGrumpy?: boolean;
  isBlinking?: boolean;
  isLookingAtScreen?: boolean;
  lookX?: number;
  lookY?: number;
}

export function drawPetCharacter(opts: DrawPetCharacterOptions): void {
  const {
    ctx,
    x,
    y,
    appearance,
    timeSec,
    scale = 1,
    walkCycle = 0,
    isMoving = false,
    isSleeping = false,
    isEating = false,
    isPainting = false,
    isCalling = false,
    isHappyEyes = false,
    isComplaining = false,
    isGrumpy = false,
    isBlinking = false,
    isLookingAtScreen = false,
    lookX = 0,
    lookY = 0,
  } = opts;

  const app = appearance ?? DEFAULT_APPEARANCE;
  const accent = app.accentColor || app.secondaryColor || '#E07A5F';
  const eyeColor = app.eyeColor || '#1E140E';
  const isGhost = app.bodyShape === 'ghost_tail';
  const isRobot = app.bodyShape === 'boxy_robot';

  const bounceY = isGhost
    ? -4 + Math.sin(timeSec * 3.2) * 3.5
    : isMoving
      ? -Math.abs(Math.sin(walkCycle * 2)) * 5.5
      : isSleeping
        ? Math.sin(timeSec * 2) * 1.2
        : isCalling
          ? -Math.abs(Math.sin(timeSec * 6)) * 6
          : Math.sin(timeSec * 2.8) * 1.5;

  const squashX = isMoving
    ? 1 + Math.cos(walkCycle * 2) * 0.05
    : isSleeping
      ? 1.08 + Math.sin(timeSec * 2) * 0.025
      : 1;
  const squashY = isMoving
    ? 1 - Math.cos(walkCycle * 2) * 0.05
    : isSleeping
      ? 0.88 - Math.sin(timeSec * 2) * 0.02
      : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Dynamic oval ground shadow responding to pet bounce/jump height & movement
  const airLift = Math.max(0, -bounceY);
  const shadowScale = Math.max(0.62, 1 - airLift * 0.032);
  const shadowAlpha = Math.max(0.1, (isGhost ? 0.16 : 0.22) - airLift * 0.011);
  const shadowOffsetX = isMoving ? -lookX * 1.6 : 0;
  ctx.fillStyle = `rgba(25, 18, 12, ${shadowAlpha.toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(shadowOffsetX, 18, 20 * squashX * shadowScale, 8.6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bounceY);
  ctx.scale(squashX, squashY);

  // Layer 1: Back Features (bat_wings, angel_wings, tail, jetpack)
  const wingFlap = Math.sin(timeSec * (isMoving || isCalling ? 15 : 4.2)) * 0.28;
  if (app.backFeature === 'bat_wings') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 16, -2);
      ctx.rotate(side * (-0.18 + wingFlap));
      ctx.fillStyle = app.secondaryColor;
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 16, -15, side * 22, -4);
      ctx.quadraticCurveTo(side * 15, 2, side * 16, 8);
      ctx.quadraticCurveTo(side * 8, 5, side * 6, 10);
      ctx.quadraticCurveTo(side * 2, 5, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (app.backFeature === 'angel_wings') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 16, -3);
      ctx.rotate(side * (-0.15 + wingFlap * 0.85));
      ctx.fillStyle = '#FFFDF8';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 18, -16, side * 21, -2);
      ctx.quadraticCurveTo(side * 20, 7, side * 12, 9);
      ctx.quadraticCurveTo(side * 6, 12, 0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (app.backFeature === 'jetpack') {
    ctx.save();
    ctx.fillStyle = '#64748B';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.8;
    for (const side of [-1, 1]) {
      drawRoundedRect(ctx, side * 17 - 4, -8, 8, 18, 3);
      ctx.fill();
      ctx.stroke();
      if (isMoving || isCalling) {
        const flameH = 6 + Math.sin(timeSec * 32 + side) * 3;
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(side * 17 - 3, 10);
        ctx.lineTo(side * 17, 10 + flameH);
        ctx.lineTo(side * 17 + 3, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(side * 17, 11.5, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#64748B';
      }
    }
    ctx.restore();
  } else if (app.backFeature === 'tail') {
    const tailWag = Math.sin(timeSec * (isCalling || isEating ? 12 : 4.5)) * 0.38;
    ctx.save();
    ctx.translate(-lookX * 14, 6);
    ctx.rotate(tailWag);
    ctx.fillStyle = app.secondaryColor;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 9.5, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3E2A1E';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Layer 2: Ears / Antennas / Horns
  const earBounce = isMoving ? Math.sin(walkCycle * 2 + 0.5) * 2.3 : 0;
  if (app.earType === 'bear_round') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 14, -14 + earBounce);
      ctx.fillStyle = app.primaryColor;
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = app.secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0.5, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (app.earType === 'cat') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 12, -16 + earBounce);
      ctx.beginPath();
      ctx.moveTo(-6, 5);
      ctx.lineTo(side * 2, -11);
      ctx.lineTo(7, 4);
      ctx.closePath();
      ctx.fillStyle = app.primaryColor;
      ctx.fill();
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-3, 3);
      ctx.lineTo(side * 1.5, -6);
      ctx.lineTo(4, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (app.earType === 'bat_pointed') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 12, -15 + earBounce);
      ctx.beginPath();
      ctx.moveTo(-5.5, 5);
      ctx.lineTo(side * 4.5, -15);
      ctx.lineTo(6.5, 4);
      ctx.closePath();
      ctx.fillStyle = app.primaryColor;
      ctx.fill();
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = app.secondaryColor;
      ctx.beginPath();
      ctx.moveTo(-2.5, 3);
      ctx.lineTo(side * 3, -9);
      ctx.lineTo(3.5, 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (app.earType === 'antennas') {
    const sway = Math.sin(timeSec * 4.5) * 1.8;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 7, -18 + earBounce);
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(side * 4 + sway, -11);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(side * 4 + sway, -12, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (app.earType === 'horns') {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 11, -16);
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(-4.5, 4);
      ctx.quadraticCurveTo(side * 4, -11, side * 8, -13);
      ctx.quadraticCurveTo(side * 5.5, -2, 4.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // Layer 3: Body Shape ('round' | 'boxy_robot' | 'ghost_tail' | 'chubby')
  ctx.fillStyle = app.primaryColor;
  ctx.strokeStyle = '#3E2A1E';
  ctx.lineWidth = 2.4;

  if (isRobot) {
    drawRoundedRect(ctx, -21, -19, 42, 36, 8);
    ctx.fill();
    ctx.stroke();
    // Robot metallic seam & chest plate
    ctx.fillStyle = app.secondaryColor;
    drawRoundedRect(ctx, -13, 3, 26, 11, 3);
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = isGrumpy ? '#EF4444' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, 8.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (isGhost) {
    const wave = Math.sin(timeSec * 6) * 2.2;
    ctx.beginPath();
    ctx.arc(0, -3, 21, Math.PI, 0, false);
    ctx.lineTo(21, 13);
    ctx.quadraticCurveTo(15, 19 + wave, 9, 14);
    ctx.quadraticCurveTo(3, 9 - wave, 0, 15);
    ctx.quadraticCurveTo(-3, 20 + wave, -9, 14);
    ctx.quadraticCurveTo(-15, 9 - wave, -21, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle spectral inner glow
    ctx.fillStyle = app.secondaryColor;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(0, 4, 12, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    const bodyW = app.bodyShape === 'chubby' ? 25.5 : 22;
    const bodyH = app.bodyShape === 'chubby' ? 20.5 : 19;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyW, bodyH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly patch
    ctx.fillStyle = app.secondaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 7, app.bodyShape === 'chubby' ? 15 : 13, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Layer 4: Paws / Feet (ghosts float without feet)
  if (!isGhost) {
    const pawOffset = isMoving ? Math.sin(walkCycle * 2) * 4 : 0;
    ctx.fillStyle = app.secondaryColor;
    ctx.strokeStyle = '#3E2A1E';
    ctx.lineWidth = 2;
    if (isRobot) {
      drawRoundedRect(ctx, -13, 14 + pawOffset, 8, 6, 2);
      ctx.fill();
      ctx.stroke();
      drawRoundedRect(ctx, 5, 14 - pawOffset, 8, 6, 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-9, 16 + pawOffset, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(9, 16 - pawOffset, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Accessory: Scarf (under face)
  if (app.accessory === 'scarf') {
    drawRoundedRect(ctx, -16, 6, 32, 7, 3.5);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.strokeStyle = '#3E2A1E';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawRoundedRect(ctx, 4, 10, 7, 10, 2.5);
    ctx.fill();
    ctx.stroke();
  }

  // Layer 5: Face & Expressions
  const faceX = isLookingAtScreen ? 0 : lookX * 4.5;
  const faceY = isLookingAtScreen ? 1.5 : lookY * 3;

  // Cheeks
  if (!isRobot) {
    ctx.fillStyle = isComplaining ? 'rgba(239, 68, 68, 0.32)' : 'rgba(244, 114, 182, 0.32)';
    ctx.beginPath();
    ctx.arc(faceX - 11, faceY + 2, 3.8, 0, Math.PI * 2);
    ctx.arc(faceX + 11, faceY + 2, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const leftEyeX = faceX - 7;
  const rightEyeX = faceX + 7;
  const eyeY = faceY - 3;

  if (app.faceFeature === 'robot_visor' && !isSleeping) {
    drawRoundedRect(ctx, faceX - 14, eyeY - 5, 28, 10, 4);
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = isGrumpy ? '#EF4444' : eyeColor === '#2B1B12' ? '#38BDF8' : eyeColor;
    const vx = isLookingAtScreen ? 0 : lookX * 2.2;
    ctx.beginPath();
    ctx.arc(leftEyeX + vx, eyeY, 2.7, 0, Math.PI * 2);
    ctx.arc(rightEyeX + vx, eyeY, 2.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (isSleeping) {
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 1, 3.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 1, 3.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
  } else if (isEating || isCalling || isHappyEyes) {
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY + 2, 3.8, Math.PI + 0.3, -0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY + 2, 3.8, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 3.5, eyeY);
    ctx.lineTo(leftEyeX + 3.5, eyeY);
    ctx.moveTo(rightEyeX - 3.5, eyeY);
    ctx.lineTo(rightEyeX + 3.5, eyeY);
    ctx.stroke();
  } else {
    const pupilShiftX = isLookingAtScreen ? 0 : lookX * 1.4;
    const pupilShiftY = isLookingAtScreen ? 0.5 : lookY * 1.2;

    for (const ex of [leftEyeX, rightEyeX]) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex, eyeY, 4.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(ex + pupilShiftX, eyeY + pupilShiftY, 3.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + pupilShiftX - 1, eyeY + pupilShiftY - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();

      if (isPainting) {
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(ex + pupilShiftX + 1.2, eyeY + pupilShiftY + 1.1, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (isGrumpy) {
      ctx.strokeStyle = '#2B1B12';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftEyeX - 4, eyeY - 6.5);
      ctx.lineTo(leftEyeX + 3, eyeY - 4);
      ctx.moveTo(rightEyeX + 4, eyeY - 6.5);
      ctx.lineTo(rightEyeX - 3, eyeY - 4);
      ctx.stroke();
    }
  }

  // Glasses & Sunglasses accessory
  if (app.accessory === 'glasses') {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(leftEyeX, eyeY, 5.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(rightEyeX, eyeY, 5.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftEyeX + 5.2, eyeY);
    ctx.lineTo(rightEyeX - 5.2, eyeY);
    ctx.stroke();
  } else if (app.accessory === 'sunglasses') {
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, leftEyeX - 6.2, eyeY - 4.2, 11.5, 8, 2.5);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, rightEyeX - 5.3, eyeY - 4.2, 11.5, 8, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftEyeX + 5.2, eyeY - 1.5);
    ctx.lineTo(rightEyeX - 5.2, eyeY - 1.5);
    ctx.stroke();

    // Cool diagonal lens shine
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 3.5, eyeY + 1.5);
    ctx.lineTo(leftEyeX + 1.5, eyeY - 2.5);
    ctx.moveTo(rightEyeX - 2.5, eyeY + 1.5);
    ctx.lineTo(rightEyeX + 2.5, eyeY - 2.5);
    ctx.stroke();
  }

  // Mouth / Beak / Fangs
  const mouthY = faceY + 4;
  if (app.faceFeature === 'beak') {
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(faceX - 4, mouthY - 1);
    ctx.lineTo(faceX + 4, mouthY - 1);
    ctx.lineTo(faceX, mouthY + 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#2B1B12';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    if (isGrumpy) {
      ctx.beginPath();
      ctx.arc(faceX, mouthY + 3.5, 3.8, Math.PI + 0.35, -0.35);
      ctx.stroke();
    } else if (isComplaining) {
      ctx.beginPath();
      ctx.moveTo(faceX - 4.5, mouthY + 2);
      ctx.quadraticCurveTo(faceX - 2, mouthY - 1.5, faceX, mouthY + 1);
      ctx.quadraticCurveTo(faceX + 2, mouthY + 3.5, faceX + 4.5, mouthY + 0.5);
      ctx.stroke();
    } else if (isSleeping) {
      ctx.fillStyle = '#E07A5F';
      ctx.beginPath();
      ctx.arc(faceX, mouthY + 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (isEating) {
      const chewOpen = Math.abs(Math.sin(timeSec * 14)) * 2.5 + 1.5;
      ctx.fillStyle = '#E07A5F';
      ctx.beginPath();
      ctx.ellipse(faceX, mouthY + 1, 3.2, chewOpen, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isPainting) {
      ctx.beginPath();
      ctx.arc(faceX, mouthY + 1, 2.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(faceX - 2.3, mouthY, 2.3, 0.1, Math.PI - 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(faceX + 2.3, mouthY, 2.3, 0.1, Math.PI - 0.1);
      ctx.stroke();
    }

    if (app.faceFeature === 'fangs' && !isSleeping) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#3E2A1E';
      ctx.lineWidth = 1.1;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(faceX + side * 3.2 - 1.3, mouthY + 0.5);
        ctx.lineTo(faceX + side * 3.2, mouthY + 4);
        ctx.lineTo(faceX + side * 3.2 + 1.3, mouthY + 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  // Head accessories: Crown, Bow, Cap, Headphones
  if (app.accessory === 'crown') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#854D0E';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-8, -17);
    ctx.lineTo(-9, -26);
    ctx.lineTo(-3, -21);
    ctx.lineTo(0, -28);
    ctx.lineTo(3, -21);
    ctx.lineTo(9, -26);
    ctx.lineTo(8, -17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (app.accessory === 'bow') {
    ctx.fillStyle = accent;
    ctx.strokeStyle = '#3E2A1E';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(8, -17, 5, 3.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(15, -15, 5, 3.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (app.accessory === 'cap') {
    // Cap dome
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -16, 12.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front visor brim
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    ctx.ellipse(faceX + 5, -15.5, 11, 3.4, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White emblem dot
    ctx.fillStyle = '#FEF2F2';
    ctx.beginPath();
    ctx.arc(faceX * 0.4, -21.5, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (app.accessory === 'headphones') {
    // Headband arch
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -6, 19, Math.PI + 0.25, -0.25);
    ctx.stroke();

    // Left & right earcups
    for (const side of [-1, 1]) {
      drawRoundedRect(ctx, side * 18 - 3.5, -10, 7, 13, 3);
      ctx.fillStyle = '#334155';
      ctx.fill();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(side * 18, -3.5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (isPainting) {
    const brushAngle = Math.sin(timeSec * 8) * 0.35;
    ctx.save();
    ctx.translate(18, 4);
    ctx.rotate(brushAngle);
    ctx.strokeStyle = '#8B5E3C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -10);
    ctx.stroke();
    ctx.fillStyle = '#EC4899';
    ctx.beginPath();
    ctx.arc(0, -12, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawPet(ctx: CanvasRenderingContext2D, pet: PetState, timeSec: number): void {
  if (pet.state === 'WORKING') {
    return;
  }

  const isMoving = Math.hypot(pet.vx, pet.vy) > 4;
  const isSleeping = pet.state === 'SLEEPING';
  const isEating = pet.state === 'EATING';
  const isPainting = pet.state === 'PAINTING' || pet.state === 'INSPIRING';
  const isCalling = pet.state === 'CALLING_PLAYER';
  const isBathing = pet.state === 'BATHING';
  const isHappyEyes = (pet.happyEyesTimer ?? 0) > 0 || isBathing;
  const isComplaining = pet.state === 'HUNGRY_COMPLAINT' || pet.hunger < 35;
  const isDirty = (pet.hygiene ?? 100) < 30;

  drawPetCharacter({
    ctx,
    x: pet.x,
    y: pet.y,
    appearance: pet.appearance,
    timeSec,
    walkCycle: pet.walkCycle,
    isMoving,
    isSleeping,
    isEating,
    isPainting,
    isCalling,
    isHappyEyes,
    isComplaining,
    isGrumpy: pet.grumpyTimer > 0 || pet.affinity < 26 || (pet.hygiene ?? 100) < 25,
    isBlinking: pet.isBlinking,
    isLookingAtScreen: pet.isLookingAtScreen,
    lookX: pet.lookX,
    lookY: pet.lookY,
  });

  if (isBathing) {
    ctx.save();
    for (let b = 0; b < 5; b++) {
      const phase = (timeSec * 0.9 + b * 0.2) % 1;
      const bx = pet.x - 16 + b * 8 + Math.sin(timeSec * 4 + b) * 4;
      const by = pet.y + 4 - phase * 34;
      ctx.globalAlpha = (1 - phase) * 0.85;
      ctx.fillStyle = '#E0F2FE';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2 + (b % 2) * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Animated stink clouds & tiny flies when hygiene is low (< 30%)
  if (isDirty) {
    ctx.save();
    ctx.strokeStyle = 'rgba(101, 163, 13, 0.7)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (const offset of [-14, 0, 14]) {
      const floatY = ((timeSec * 14 + Math.abs(offset)) % 18);
      ctx.globalAlpha = Math.max(0.15, 0.85 - floatY / 20);
      ctx.beginPath();
      const baseX = pet.x + offset;
      const baseY = pet.y - 16 - floatY;
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(baseX - 4, baseY - 4, baseX, baseY - 8);
      ctx.quadraticCurveTo(baseX + 4, baseY - 12, baseX, baseY - 16);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#3F3F46';
    for (let i = 0; i < 2; i++) {
      const fx = pet.x + Math.cos(timeSec * 4.5 + i * 3.1) * 24;
      const fy = pet.y - 14 + Math.sin(timeSec * 6.5 + i * 2.2) * 9;
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (isSleeping) {
    ctx.save();
    ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const progress = (timeSec * 0.55 + i * 0.33) % 1;
      const zx = pet.x + 16 + progress * 14;
      const zy = pet.y - 24 - progress * 28;
      ctx.fillStyle = `rgba(99, 102, 241, ${(1 - progress).toFixed(2)})`;
      ctx.fillText('Z', zx, zy);
    }
    ctx.restore();
  }

  // Speech / Thought / Icon Bubble above head
  if (pet.bubbleText) {
    ctx.save();
    if (pet.bubbleKind === 'icon') {
      const boxW = 48;
      const boxH = 38;
      const boxX = pet.x - boxW / 2;
      const boxY = Math.max(12, pet.y - 44 - boxH);

      ctx.fillStyle = 'rgba(25, 20, 15, 0.16)';
      drawRoundedRect(ctx, boxX + 2, boxY + 4, boxW, boxH, 12);
      ctx.fill();

      drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.strokeStyle = pet.activeComputerActivity === 'sus' ? '#D97706' : '#3B82F6';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pet.bubbleText, pet.x, boxY + boxH / 2 + 1);
      ctx.restore();
      return;
    }

    ctx.font = '600 12.5px "Plus Jakarta Sans", sans-serif';
    const lines = wrapTextLines(ctx, pet.bubbleText, 175);
    let maxLineW = 0;
    for (const line of lines) {
      maxLineW = Math.max(maxLineW, ctx.measureText(line).width);
    }
    const padX = 12;
    const padY = 8;
    const lineHeight = 16;
    const boxW = Math.max(54, maxLineW + padX * 2);
    const boxH = lines.length * lineHeight + padY * 2 - 2;
    const boxX = Math.max(12, Math.min(WORLD_WIDTH - boxW - 12, pet.x - boxW / 2));
    const boxY = Math.max(12, pet.y - 44 - boxH);

    ctx.fillStyle = 'rgba(25, 20, 15, 0.14)';
    drawRoundedRect(ctx, boxX + 2, boxY + 4, boxW, boxH, 12);
    ctx.fill();

    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = pet.state === 'HUNGRY_COMPLAINT' ? '#EF4444' : '#D6CBB8';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    if (pet.bubbleKind === 'thought') {
      ctx.fillStyle = '#FFFDF9';
      ctx.strokeStyle = '#D6CBB8';
      ctx.beginPath();
      ctx.arc(pet.x, boxY + boxH + 6, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(pet.x - 3, boxY + boxH + 13, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.moveTo(pet.x - 6, boxY + boxH - 1);
      ctx.lineTo(pet.x, boxY + boxH + 8);
      ctx.lineTo(pet.x + 6, boxY + boxH - 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pet.state === 'HUNGRY_COMPLAINT' ? '#EF4444' : '#D6CBB8';
      ctx.beginPath();
      ctx.moveTo(pet.x - 6, boxY + boxH);
      ctx.lineTo(pet.x, boxY + boxH + 8);
      ctx.lineTo(pet.x + 6, boxY + boxH);
      ctx.stroke();
    }

    ctx.fillStyle = '#2B2520';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const centerX = boxX + boxW / 2;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], centerX, boxY + padY + lineHeight * (i + 0.45));
    }
    ctx.restore();
  }
}

function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  weather: WeatherType,
  timeSec: number,
  furniture: PlacedFurniture[]
): void {
  if (timeOfDay === 'day' && weather === 'sunny') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 248, 214, 0.14)';
    ctx.beginPath();
    ctx.moveTo(210, 90);
    ctx.lineTo(306, 90);
    ctx.lineTo(356, 210);
    ctx.lineTo(250, 210);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(610, 90);
    ctx.lineTo(720, 90);
    ctx.lineTo(770, 220);
    ctx.lineTo(650, 220);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (timeOfDay === 'dusk') {
    ctx.save();
    ctx.fillStyle = weather === 'sunny' ? 'rgba(234, 128, 62, 0.15)' : 'rgba(180, 115, 78, 0.12)';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    ctx.restore();
    return;
  }

  if (timeOfDay !== 'night') {
    return;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(18, 24, 58, 0.40)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  ctx.globalCompositeOperation = 'lighter';
  const warmLights: Array<{ x: number; y: number; r: number; color: string }> = [
    { x: 265, y: 290, r: 150, color: 'rgba(255, 200, 115, 0.20)' },
    { x: 350, y: 710, r: 190, color: 'rgba(255, 195, 110, 0.22)' },
    { x: 660, y: 270, r: 170, color: 'rgba(255, 225, 165, 0.18)' },
  ];

  for (const item of furniture) {
    if (item.type === 'computer') {
      warmLights.push({
        x: item.x,
        y: item.y,
        r: 90,
        color: 'rgba(96, 165, 250, 0.22)',
      });
    } else if (item.type === 'nightstand_lamp') {
      warmLights.push({
        x: item.x,
        y: item.y - 10,
        r: 155,
        color: 'rgba(255, 210, 125, 0.32)',
      });
    } else if (item.type === 'arcade_cabinet') {
      warmLights.push({
        x: item.x,
        y: item.y,
        r: 95,
        color: 'rgba(129, 140, 248, 0.24)',
      });
    }
  }

  for (const light of warmLights) {
    const grad = ctx.createRadialGradient(light.x, light.y, 10, light.x, light.y, light.r);
    grad.addColorStop(0, light.color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(light.x, light.y, light.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (weather !== 'rainy') {
    for (let i = 0; i < 20; i++) {
      const baseFx = i < 6 ? 915 + ((i * 67) % 340) : 890 + ((i * 173) % 455);
      const baseFy = i < 6 ? 675 + ((i * 43) % 145) : 95 + ((i * 227) % 800);
      const fx = baseFx + Math.sin(timeSec * (0.85 + (i % 3) * 0.18) + i * 1.3) * 20;
      const fy = baseFy + Math.cos(timeSec * (1.05 + (i % 4) * 0.14) + i * 2.1) * 16;
      const pulse = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(timeSec * (2.6 + (i % 5) * 0.5) + i * 1.9), 1.6);

      const halo = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, 11);
      halo.addColorStop(0, `rgba(217, 249, 157, ${(pulse * 0.72).toFixed(2)})`);
      halo.addColorStop(0.45, `rgba(190, 242, 100, ${(pulse * 0.34).toFixed(2)})`);
      halo.addColorStop(1, 'rgba(190, 242, 100, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(fx, fy, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(254, 249, 195, ${(0.35 + pulse * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDaytimeBreezeParticles(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  weather: WeatherType,
  timeSec: number
): void {
  if (timeOfDay === 'night' || weather === 'rainy') return;

  ctx.save();
  const colors = ['#74B752', '#95D06B', '#FBCFE8', '#FEF3C7', '#86EFAC'];
  const count = 18;
  for (let i = 0; i < count; i++) {
    const speedX = 18 + (i % 4) * 7;
    const speedY = 10 + (i % 3) * 5;
    const px = ((i * 157 + timeSec * speedX) % (WORLD_WIDTH - 40)) + 20;
    const py =
      ((i * 211 + timeSec * speedY + Math.sin(timeSec * 1.4 + i) * 18) % (WORLD_HEIGHT - 60)) + 30;

    // Keep breeze leaves/petals outdoors around the yard & garden
    const insideHouse = px > 80 && px < 868 && py > 80 && py < 928;
    if (insideHouse) continue;

    const isPetal = i % 3 === 1;
    const rot = timeSec * (1.2 + (i % 3) * 0.4) + i;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.globalAlpha = timeOfDay === 'dusk' ? 0.58 : 0.72;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    if (isPetal) {
      ctx.ellipse(0, 0, 4.4, 2.7, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(-5, 0);
      ctx.quadraticCurveTo(0, -3.8, 5, 0);
      ctx.quadraticCurveTo(0, 3.8, -5, 0);
    }
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawGardenButterflies(
  ctx: CanvasRenderingContext2D,
  timeOfDay: TimeOfDay,
  weather: WeatherType,
  timeSec: number
): void {
  if (timeOfDay !== 'day' || weather === 'rainy') return;

  const butterflies = [
    { cx: 985, cy: 720, rx: 46, ry: 28, speed: 0.95, wingColor: '#FB923C', trimColor: '#FEF3C7', phase: 0.4 },
    { cx: 1110, cy: 705, rx: 52, ry: 30, speed: 0.82, wingColor: '#38BDF8', trimColor: '#E0F2FE', phase: 2.3 },
    { cx: 1215, cy: 730, rx: 42, ry: 26, speed: 1.08, wingColor: '#F472B6', trimColor: '#FCE7F3', phase: 4.1 },
  ];

  ctx.save();
  for (let i = 0; i < butterflies.length; i++) {
    const b = butterflies[i];
    const t = timeSec * b.speed + b.phase;
    const bx = b.cx + Math.sin(t) * b.rx;
    const by = b.cy + Math.sin(t * 2) * b.ry * 0.65 - Math.abs(Math.cos(t * 1.3)) * 10;
    const vx = Math.cos(t) * b.rx * b.speed;
    const vy = Math.cos(t * 2) * b.ry * 1.3 * b.speed;
    const heading = Math.atan2(vy, vx);
    const flap = 0.28 + 0.72 * Math.abs(Math.sin(timeSec * 13 + i * 2.1));

    // Tiny ground shadow beneath butterfly
    ctx.fillStyle = 'rgba(20, 15, 10, 0.12)';
    ctx.beginPath();
    ctx.ellipse(bx, by + 18, 4.5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(heading + Math.PI / 2);

    // Left & right wings
    ctx.fillStyle = b.wingColor;
    ctx.beginPath();
    ctx.ellipse(-4.2 * flap, -1, 5.2 * flap, 3.6, -0.35, 0, Math.PI * 2);
    ctx.ellipse(4.2 * flap, -1, 5.2 * flap, 3.6, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = b.trimColor;
    ctx.beginPath();
    ctx.ellipse(-3.6 * flap, 2.4, 3.5 * flap, 2.4, 0.3, 0, Math.PI * 2);
    ctx.ellipse(3.6 * flap, 2.4, 3.5 * flap, 2.4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.strokeStyle = '#3E2A1E';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -3.5);
    ctx.lineTo(0, 4);
    ctx.stroke();

    ctx.restore();
  }
  ctx.restore();
}

function drawWeatherLayer(
  ctx: CanvasRenderingContext2D,
  weather: WeatherType,
  timeSec: number
): void {
  if (weather === 'sunny') return;

  if (weather === 'cloudy') {
    ctx.save();
    ctx.fillStyle = 'rgba(130, 148, 170, 0.14)';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Gentle drifting cloud shadows over the yard
    ctx.fillStyle = 'rgba(65, 82, 105, 0.09)';
    for (let c = 0; c < 4; c++) {
      const cx = ((timeSec * (14 + c * 3) + c * 380) % (WORLD_WIDTH + 320)) - 160;
      const cy = 140 + c * 220;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 130, 56, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Rainy weather: slight ambient darkening + animated raindrops & yard splashes
  ctx.save();
  ctx.fillStyle = 'rgba(26, 45, 74, 0.22)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Subtle warm cozy indoor glow while it rains outside
  ctx.fillStyle = 'rgba(255, 224, 168, 0.10)';
  ctx.fillRect(92, 92, 760, 820);

  // Animated diagonal raindrops (stronger outdoors, sparse soft streaks over house roof edges)
  ctx.lineCap = 'round';
  const dropCount = 150;
  for (let i = 0; i < dropCount; i++) {
    const speed = 380 + (i % 5) * 45;
    const rawX = (i * 193 + timeSec * 75) % (WORLD_WIDTH + 120);
    const rawY = (i * 149 + timeSec * speed) % (WORLD_HEIGHT + 80);
    const rx = rawX - 40;
    const ry = rawY - 40;

    const insideHouse = rx > 88 && rx < 855 && ry > 88 && ry < 915;
    if (insideHouse) continue;

    ctx.strokeStyle = i % 3 === 0 ? 'rgba(186, 230, 253, 0.62)' : 'rgba(147, 197, 253, 0.45)';
    ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 16);
    ctx.stroke();

    // Occasional water splash ripple on yard grass/ground
    if (i % 7 === 0) {
      const splashPhase = (timeSec * 2.2 + i * 0.37) % 1;
      const sx = 900 + ((i * 137) % 450);
      const sy = 80 + ((i * 211) % 840);
      ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - splashPhase) * 0.42).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 3 + splashPhase * 7, 1.5 + splashPhase * 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHeartParticles(ctx: CanvasRenderingContext2D, hearts: HeartParticle[]): void {
  for (const h of hearts) {
    const progress = 1 - h.timer / h.maxTimer;
    const alpha = Math.max(0, 1 - progress * progress);
    const kind = h.kind ?? 'heart';

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(h.x, h.y);

    if (kind === 'star') {
      const s = h.size * (0.85 + Math.sin(progress * Math.PI) * 0.35);
      ctx.rotate(progress * 2.2);
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const ang = (p * Math.PI) / 5 - Math.PI / 2;
        const r = p % 2 === 0 ? s : s * 0.45;
        const sx = Math.cos(ang) * r;
        const sy = Math.sin(ang) * r;
        if (p === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === 'water') {
      const s = h.size * (1 - progress * 0.25);
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = '#0284C7';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.78, -s * 0.05, s * 0.72, s * 0.85, 0, s * 0.85);
      ctx.bezierCurveTo(-s * 0.72, s * 0.85, -s * 0.78, -s * 0.05, 0, -s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(-s * 0.18, s * 0.15, Math.max(1, s * 0.18), 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'dust') {
      const s = h.size * (0.75 + progress * 0.75);
      ctx.fillStyle = `rgba(226, 214, 194, ${(alpha * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(0, 0, s, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const s = h.size * (0.85 + progress * 0.3);
      ctx.fillStyle = '#FB7185';
      ctx.strokeStyle = '#BE123C';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s * 0.6, -s * 0.3, -s, s * 0.2, 0, s);
      ctx.bezierCurveTo(s, s * 0.2, s * 0.6, -s * 0.3, 0, s * 0.35);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

export function renderWorldCanvas(opts: RenderOptions): void {
  const {
    ctx,
    viewportWidth,
    viewportHeight,
    cameraX,
    cameraY,
    zoom,
    timeSec,
    timeOfDay,
    weather,
    pet,
    furniture,
    gardenPlots,
    activeSeedToPlant,
    hoveredPlotId,
    hoveredGate,
    hoveredPond = false,
    lakeCooldownMs = 0,
    pondSplashUntil = 0,
    placingType,
    movingFurnitureId = null,
    editDraftPos = null,
    hoverWorldPos,
    hoveredFurnitureId,
    selectedFurnitureId,
    dirtyDishes = 0,
    notices,
    hearts,
  } = opts;

  ctx.save();
  ctx.fillStyle =
    timeOfDay === 'night'
      ? '#13172B'
      : weather === 'rainy'
        ? '#23322D'
        : '#2E3B2B';
  ctx.fillRect(0, 0, viewportWidth, viewportHeight);

  ctx.translate(viewportWidth / 2, viewportHeight / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-cameraX, -cameraY);

  drawFloors(ctx);
  drawGardenPlots(ctx, gardenPlots, activeSeedToPlant, hoveredPlotId, timeSec);
  drawWorkGate(ctx, pet, hoveredGate);
  drawStaticProps(ctx, timeSec, hoveredPond, lakeCooldownMs, pondSplashUntil > Date.now());
  drawWalls(ctx);

  const sortedFurniture = [...furniture].sort((a, b) => a.y - b.y);
  const rugItems = sortedFurniture.filter((f) => isRugFurniture(f.type));
  const standingItems = sortedFurniture.filter((f) => !isRugFurniture(f.type));

  const dirtySinkTarget =
    furniture.find((f) => f.type === 'kitchen_sink') ??
    furniture.find((f) => f.type === 'kitchen_counter') ??
    null;

  for (const rug of rugItems) {
    const isBeingMoved = Boolean(movingFurnitureId && rug.id === movingFurnitureId);
    drawFurnitureItem(
      ctx,
      rug,
      timeSec,
      !isBeingMoved && hoveredFurnitureId === rug.id,
      !isBeingMoved && selectedFurnitureId === rug.id,
      false,
      isBeingMoved ? 0.28 : 1
    );
  }

  if (placingType) {
    drawPlacementGrid(ctx, placingType, furniture, movingFurnitureId, editDraftPos, hoverWorldPos);
  }

  for (const item of standingItems) {
    const isBeingMoved = Boolean(movingFurnitureId && item.id === movingFurnitureId);
    const petUsingThis =
      !isBeingMoved &&
      pet.targetFurnitureId === item.id &&
      (pet.state === 'PAINTING' ||
        pet.state === 'INSPIRING' ||
        pet.state === 'BROWSING' ||
        pet.state === 'WRITING_DIARY' ||
        pet.state === 'PLAYING_BALL' ||
        pet.state === 'BATHING' ||
        pet.state === 'EATING' ||
        pet.state === 'SLEEPING');

    const dishesOnItem =
      !isBeingMoved && dirtySinkTarget?.id === item.id ? dirtyDishes : 0;

    drawFurnitureItem(
      ctx,
      item,
      timeSec,
      !isBeingMoved && hoveredFurnitureId === item.id,
      !isBeingMoved && selectedFurnitureId === item.id,
      petUsingThis,
      isBeingMoved ? 0.28 : 1,
      dishesOnItem
    );
  }

  const activeGhostPos = editDraftPos ?? hoverWorldPos;
  if (placingType && activeGhostPos) {
    const snappedPos = snapToGridCenter(activeGhostPos.x, activeGhostPos.y);
    const validPos = canPlaceFurniture(
      snappedPos.x,
      snappedPos.y,
      FURNITURE_CATALOG[placingType].radius,
      furniture,
      movingFurnitureId ?? undefined,
      placingType
    );
    const previewItem: PlacedFurniture = {
      id: 'preview',
      type: placingType,
      x: snappedPos.x,
      y: snappedPos.y,
      foodStock: 4,
      maxFoodStock: 4,
    };
    ctx.save();
    ctx.fillStyle = validPos ? 'rgba(16, 185, 129, 0.22)' : 'rgba(239, 68, 68, 0.25)';
    ctx.strokeStyle = validPos ? '#10B981' : '#EF4444';
    ctx.lineWidth = 2.5;
    if (placingType === 'rug_living') {
      drawRoundedRect(ctx, snappedPos.x - 114, snappedPos.y - 79, 228, 158, 18);
      ctx.fill();
      ctx.stroke();
    } else if (placingType === 'rug_bathroom') {
      drawRoundedRect(ctx, snappedPos.x - 35, snappedPos.y - 18, 70, 36, 10);
      ctx.fill();
      ctx.stroke();
    } else {
      const r = FURNITURE_CATALOG[placingType].radius + 6;
      ctx.beginPath();
      ctx.arc(snappedPos.x, snappedPos.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    drawFurnitureItem(ctx, previewItem, timeSec, false, false, false, 0.78);
  }

  drawPet(ctx, pet, timeSec);
  drawGardenButterflies(ctx, timeOfDay, weather, timeSec);
  drawDaytimeBreezeParticles(ctx, timeOfDay, weather, timeSec);
  drawHeartParticles(ctx, hearts);
  drawLightingOverlay(ctx, timeOfDay, weather, timeSec, furniture);
  drawWeatherLayer(ctx, weather, timeSec);

  for (const n of notices) {
    const progress = 1 - n.timer / n.maxTimer;
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = 'rgba(20, 15, 10, 0.6)';
    ctx.lineWidth = 3;
    ctx.strokeText(n.text, n.x, n.y - progress * 28);
    ctx.fillStyle = n.color;
    ctx.fillText(n.text, n.x, n.y - progress * 28);
    ctx.restore();
  }

  ctx.restore();
}
