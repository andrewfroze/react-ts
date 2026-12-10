import type { SceneConfig } from '../../types';
import { random } from '../../utils/random';

import type { RainDrop } from './types';

const RAIN_SPEED_MIN = 0.7;
const RAIN_SPEED_MAX = 1.3;
const RAIN_LENGTH_MIN = 14;
const RAIN_LENGTH_MAX = 28;
const RAIN_HORIZONTAL_SPEED_RATIO = 0.2;

const RAIN_COLOR = 'rgba(170, 195, 230, 0.55)';
const RAIN_LINE_WIDTH = 1.4;

function createRainDrop(config: SceneConfig, width: number, height: number): RainDrop {
  return {
    x: random(0, width),
    y: random(0, height),
    speed: random(config.particleSpeed * RAIN_SPEED_MIN, config.particleSpeed * RAIN_SPEED_MAX),
    length: random(RAIN_LENGTH_MIN, RAIN_LENGTH_MAX),
  };
}

export function createRain(config: SceneConfig, width: number, height: number): RainDrop[] {
  return Array.from({ length: config.particleCount }, () => createRainDrop(config, width, height));
}

function updateRainDrop(drop: RainDrop, deltaTime: number, width: number, height: number): void {
  drop.y += drop.speed * deltaTime;
  drop.x -= drop.speed * deltaTime * RAIN_HORIZONTAL_SPEED_RATIO;

  if (drop.y > height) {
    drop.y = -drop.length;
    drop.x = random(0, width);
  }

  if (drop.x < 0) {
    drop.x = width;
  }
}

function drawRainDrop(ctx: CanvasRenderingContext2D, drop: RainDrop): void {
  ctx.beginPath();
  ctx.moveTo(drop.x, drop.y);
  ctx.lineTo(drop.x - 4, drop.y + drop.length);
  ctx.stroke();
}

export function drawRain(
  ctx: CanvasRenderingContext2D,
  rain: RainDrop[],
  deltaTime: number,
  width: number,
  height: number,
): void {
  ctx.strokeStyle = RAIN_COLOR;
  ctx.lineWidth = RAIN_LINE_WIDTH;

  rain.forEach((drop) => {
    updateRainDrop(drop, deltaTime, width, height);
    drawRainDrop(ctx, drop);
  });
}
