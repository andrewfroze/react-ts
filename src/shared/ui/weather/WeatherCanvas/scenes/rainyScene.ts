import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { random } from '../utils/random';

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  length: number;
}

const RAIN_SPEED_MIN = 0.7;
const RAIN_SPEED_MAX = 1.3;

const RAIN_LENGTH_MIN = 10;
const RAIN_LENGTH_MAX = 22;

const RAIN_HORIZONTAL_SPEED_RATIO = 0.15;

const RAIN_COLOR = 'rgba(174, 210, 255, 0.55)';
const RAIN_LINE_WIDTH = 1.2;

function createRainDrop(config: SceneConfig, width: number, height: number): RainDrop {
  return {
    x: random(0, width),
    y: random(0, height),
    speed: random(config.particleSpeed * RAIN_SPEED_MIN, config.particleSpeed * RAIN_SPEED_MAX),
    length: random(RAIN_LENGTH_MIN, RAIN_LENGTH_MAX),
  };
}

function createRainDrops(config: SceneConfig, width: number, height: number): RainDrop[] {
  return Array.from({ length: config.particleCount }, () => createRainDrop(config, width, height));
}

function resetRainDrop(particle: RainDrop, width: number): void {
  particle.y = -particle.length;
  particle.x = random(0, width);
}

function updateRainDrop(
  particle: RainDrop,
  deltaTime: number,
  width: number,
  height: number,
): void {
  particle.y += particle.speed * deltaTime;
  particle.x -= particle.speed * deltaTime * RAIN_HORIZONTAL_SPEED_RATIO;

  if (particle.y > height) {
    resetRainDrop(particle, width);
  }

  if (particle.x < 0) {
    particle.x = width;
  }
}

function drawRainDrop(ctx: CanvasRenderingContext2D, particle: RainDrop): void {
  ctx.beginPath();
  ctx.moveTo(particle.x, particle.y);

  ctx.lineTo(
    particle.x - particle.length * RAIN_HORIZONTAL_SPEED_RATIO,
    particle.y + particle.length,
  );

  ctx.stroke();
}

function drawRainDrops(
  ctx: CanvasRenderingContext2D,
  particles: RainDrop[],
  deltaTime: number,
  width: number,
  height: number,
): void {
  particles.forEach((particle) => {
    updateRainDrop(particle, deltaTime, width, height);
    drawRainDrop(ctx, particle);
  });
}

function drawRain(
  ctx: CanvasRenderingContext2D,
  particles: RainDrop[],
  deltaTime: number,
  width: number,
  height: number,
): void {
  ctx.strokeStyle = RAIN_COLOR;
  ctx.lineWidth = RAIN_LINE_WIDTH;
  ctx.lineCap = 'round';

  drawRainDrops(ctx, particles, deltaTime, width, height);
}

export function createRainyScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let particles = createRainDrops(config, width, height);

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    particles = createRainDrops(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    particles = createRainDrops(config, width, height);
  }

  function draw({ ctx, deltaTime }: SceneContext): void {
    ctx.save();
    drawRain(ctx, particles, deltaTime, width, height);
    ctx.restore();
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
