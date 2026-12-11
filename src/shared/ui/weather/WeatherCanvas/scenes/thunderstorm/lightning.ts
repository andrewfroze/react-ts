import { random } from '../../utils/random';

import type { Lightning, LightningPoint } from './types';

const LIGHTNING_HEIGHT_RATIO = 0.65;
const LIGHTNING_X_MIN_RATIO = 0.2;
const LIGHTNING_X_MAX_RATIO = 0.8;
const LIGHTNING_X_STEP_RATIO = 0.07;
const LIGHTNING_Y_STEP_MIN_RATIO = 0.06;
const LIGHTNING_Y_STEP_MAX_RATIO = 0.14;

const LIGHTNING_OPACITY_MIN = 0.7;
const LIGHTNING_OPACITY_MAX = 1;

const LIGHTNING_COLOR = '225, 235, 255';
const LIGHTNING_LINE_WIDTH = 3;
const LIGHTNING_SHADOW_COLOR = '#A9C8FF';
const LIGHTNING_SHADOW_BLUR = 20;

const LIGHTNING_BRANCH_X_RATIO = 0.08;
const LIGHTNING_BRANCH_Y_RATIO = 0.1;

function createLightningPoints(width: number, height: number): LightningPoint[] {
  const points: LightningPoint[] = [];

  let x = random(width * LIGHTNING_X_MIN_RATIO, width * LIGHTNING_X_MAX_RATIO);
  let y = 0;

  points.push({ x, y });

  while (y < height * LIGHTNING_HEIGHT_RATIO) {
    x += random(-width * LIGHTNING_X_STEP_RATIO, width * LIGHTNING_X_STEP_RATIO);
    y += random(height * LIGHTNING_Y_STEP_MIN_RATIO, height * LIGHTNING_Y_STEP_MAX_RATIO);

    points.push({ x, y });
  }

  return points;
}

export function createLightning(width: number, height: number): Lightning {
  return {
    points: createLightningPoints(width, height),
    opacity: random(LIGHTNING_OPACITY_MIN, LIGHTNING_OPACITY_MAX),
  };
}

function drawLightningPath(ctx: CanvasRenderingContext2D, points: LightningPoint[]): void {
  ctx.beginPath();

  points.forEach((point, index) => {
    if (index === 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  });

  ctx.stroke();
}

function drawLightningBranch(
  ctx: CanvasRenderingContext2D,
  points: LightningPoint[],
  width: number,
  height: number,
): void {
  if (points.length <= 3) return;

  const origin = points[Math.floor(points.length / 2)];

  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y);
  ctx.lineTo(
    origin.x + width * LIGHTNING_BRANCH_X_RATIO,
    origin.y + height * LIGHTNING_BRANCH_Y_RATIO,
  );
  ctx.stroke();
}

export function drawLightning(
  ctx: CanvasRenderingContext2D,
  bolt: Lightning,
  width: number,
  height: number,
): void {
  ctx.save();

  ctx.strokeStyle = `rgba(${LIGHTNING_COLOR}, ${bolt.opacity})`;
  ctx.lineWidth = LIGHTNING_LINE_WIDTH;
  ctx.shadowColor = LIGHTNING_SHADOW_COLOR;
  ctx.shadowBlur = LIGHTNING_SHADOW_BLUR;

  drawLightningPath(ctx, bolt.points);
  drawLightningBranch(ctx, bolt.points, width, height);

  ctx.restore();
}
