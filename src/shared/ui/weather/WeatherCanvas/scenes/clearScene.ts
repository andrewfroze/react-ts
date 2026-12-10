import type { SceneConfig } from '../types';

interface ClearSceneContext {
  ctx: CanvasRenderingContext2D;
  time: number;
  width: number;
  height: number;
}

interface SunPosition {
  centerX: number;
  centerY: number;
  radius: number;
}

const SUN_POSITION = {
  x: 0.78,
  y: 0.22,
} as const;

const SUN_COLORS = {
  body: '#FFD54A',
  bodyCenter: '#FFF3A3',
  bodyEdge: '#FFAE32',
  glow: 'rgba(255, 210, 90, 0.38)',
  glowTransparent: 'rgba(255, 190, 70, 0)',
  rays: 'rgba(255, 205, 90, 0.75)',
  outline: 'rgba(255, 245, 190, 0.8)',
} as const;

const SUN_RAY_COUNT = 12;
const SUN_ROTATION_SPEED = 0.000025;
const SUN_PULSE_SPEED = 0.001;
const SUN_PULSE_AMPLITUDE = 0.035;

function getSunPosition(width: number, height: number): SunPosition {
  return {
    centerX: width * SUN_POSITION.x,
    centerY: height * SUN_POSITION.y,
    radius: Math.min(width, height) * 0.085,
  };
}

function drawSunGlow(
  ctx: CanvasRenderingContext2D,
  { centerX, centerY, radius }: SunPosition,
): void {
  const glowRadius = radius * 3.5;

  const glow = ctx.createRadialGradient(
    centerX,
    centerY,
    radius * 0.4,
    centerX,
    centerY,
    glowRadius,
  );

  glow.addColorStop(0, SUN_COLORS.glow);
  glow.addColorStop(1, SUN_COLORS.glowTransparent);

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSunRay(ctx: CanvasRenderingContext2D, angle: number, radius: number): void {
  const innerRadius = radius * 1.25;
  const outerRadius = radius * 1.7;

  ctx.beginPath();
  ctx.moveTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
  ctx.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
  ctx.stroke();
}

function drawSunRays(ctx: CanvasRenderingContext2D, time: number, radius: number): void {
  ctx.save();

  ctx.rotate(time * SUN_ROTATION_SPEED);
  ctx.strokeStyle = SUN_COLORS.rays;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  for (let i = 0; i < SUN_RAY_COUNT; i += 1) {
    const angle = (Math.PI * 2 * i) / SUN_RAY_COUNT;
    drawSunRay(ctx, angle, radius);
  }

  ctx.restore();
}

function drawSunBody(
  ctx: CanvasRenderingContext2D,
  time: number,
  { centerX, centerY, radius }: SunPosition,
): void {
  const pulse = 1 + Math.sin(time * SUN_PULSE_SPEED) * SUN_PULSE_AMPLITUDE;

  const bodyRadius = radius * pulse;
  const gradient = ctx.createRadialGradient(
    centerX - bodyRadius * 0.3,
    centerY - bodyRadius * 0.3,
    bodyRadius * 0.1,
    centerX,
    centerY,
    bodyRadius,
  );

  gradient.addColorStop(0, SUN_COLORS.bodyCenter);
  gradient.addColorStop(0.65, SUN_COLORS.body);
  gradient.addColorStop(1, SUN_COLORS.bodyEdge);

  ctx.save();
  ctx.fillStyle = gradient;
  ctx.strokeStyle = SUN_COLORS.outline;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(centerX, centerY, bodyRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawSun(ctx: CanvasRenderingContext2D, time: number, position: SunPosition): void {
  drawSunBody(ctx, time, position);
}

function drawClearScene({ ctx, time, width, height }: ClearSceneContext): void {
  const sunPosition = getSunPosition(width, height);

  ctx.save();

  drawSunGlow(ctx, sunPosition);

  ctx.translate(sunPosition.centerX, sunPosition.centerY);
  drawSunRays(ctx, time, sunPosition.radius);

  ctx.restore();

  drawSun(ctx, time, sunPosition);
}

export function createClearScene(
  _initialConfig: SceneConfig,
  _initialWidth: number,
  _initialHeight: number,
) {
  return {
    draw: drawClearScene,
    resize: () => {},
    updateConfig: () => {},
  };
}
