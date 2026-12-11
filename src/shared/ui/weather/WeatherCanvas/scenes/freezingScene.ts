import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { random } from '../utils/random';

interface IceParticle {
  x: number;
  y: number;
  speed: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

interface FreezingSceneContext {
  ctx: CanvasRenderingContext2D;
  deltaTime: number;
  width: number;
  height: number;
  config: SceneConfig;
  particles: IceParticle[];
}

const PARTICLE_SIZE_MIN = 2;
const PARTICLE_SIZE_MAX = 5;

const PARTICLE_SPEED_MIN = 0.6;
const PARTICLE_SPEED_MAX = 1.2;

const PARTICLE_ROTATION_SPEED_MIN = -2;
const PARTICLE_ROTATION_SPEED_MAX = 2;

const PARTICLE_OPACITY_MIN = 0.3;
const PARTICLE_OPACITY_MAX = 0.85;

const PARTICLE_HORIZONTAL_SPEED_RATIO = 0.35;

const ICE_COLOR = '190, 225, 255';
const FROST_COLOR = '180, 220, 255';

const FROST_INNER_RADIUS_RATIO = 0.25;
const FROST_OUTER_RADIUS_RATIO = 0.75;
const FROST_OPACITY = 0.12;

function createIceParticle(config: SceneConfig, width: number, height: number): IceParticle {
  return {
    x: random(0, width),
    y: random(0, height),
    speed: random(
      config.particleSpeed * PARTICLE_SPEED_MIN,
      config.particleSpeed * PARTICLE_SPEED_MAX,
    ),
    size: random(PARTICLE_SIZE_MIN, PARTICLE_SIZE_MAX),
    rotation: random(0, Math.PI * 2),
    rotationSpeed: random(PARTICLE_ROTATION_SPEED_MIN, PARTICLE_ROTATION_SPEED_MAX),
    opacity: random(PARTICLE_OPACITY_MIN, PARTICLE_OPACITY_MAX),
  };
}

function createIceParticles(config: SceneConfig, width: number, height: number): IceParticle[] {
  return Array.from({ length: config.particleCount }, () =>
    createIceParticle(config, width, height),
  );
}

function updateIceParticle(
  particle: IceParticle,
  deltaTime: number,
  width: number,
  height: number,
): void {
  particle.y += particle.speed * deltaTime;
  particle.x -= particle.speed * deltaTime * PARTICLE_HORIZONTAL_SPEED_RATIO;
  particle.rotation += particle.rotationSpeed * deltaTime;

  if (particle.y > height + particle.size) {
    particle.y = -particle.size;
    particle.x = random(0, width);
  }

  if (particle.x < -particle.size) {
    particle.x = width + particle.size;
  }
}

function drawIceParticle(ctx: CanvasRenderingContext2D, particle: IceParticle): void {
  ctx.save();

  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rotation);
  ctx.fillStyle = `rgba(${ICE_COLOR}, ${particle.opacity})`;

  ctx.beginPath();
  ctx.moveTo(0, -particle.size);
  ctx.lineTo(particle.size * 0.6, 0);
  ctx.lineTo(0, particle.size);
  ctx.lineTo(-particle.size * 0.6, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawIceParticles(
  ctx: CanvasRenderingContext2D,
  particles: IceParticle[],
  deltaTime: number,
  width: number,
  height: number,
): void {
  particles.forEach((particle) => {
    updateIceParticle(particle, deltaTime, width, height);
    drawIceParticle(ctx, particle);
  });
}

function createFrostGradient(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
): CanvasGradient {
  const centerX = width / 2;
  const centerY = height / 2;

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    Math.min(width, height) * FROST_INNER_RADIUS_RATIO,
    centerX,
    centerY,
    Math.max(width, height) * FROST_OUTER_RADIUS_RATIO,
  );

  gradient.addColorStop(0, `rgba(${FROST_COLOR}, 0)`);
  gradient.addColorStop(1, `rgba(${FROST_COLOR}, ${FROST_OPACITY * intensity})`);

  return gradient;
}

function drawFrost(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  intensity: number,
): void {
  ctx.fillStyle = createFrostGradient(ctx, width, height, intensity);
  ctx.fillRect(0, 0, width, height);
}

function drawFreezingScene({
  ctx,
  deltaTime,
  width,
  height,
  config,
  particles,
}: FreezingSceneContext): void {
  ctx.save();

  drawIceParticles(ctx, particles, deltaTime, width, height);
  drawFrost(ctx, width, height, config.intensity);

  ctx.restore();
}

export function createFreezingScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let particles = createIceParticles(config, width, height);

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    particles = createIceParticles(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    particles = createIceParticles(config, width, height);
  }

  function draw(context: SceneContext): void {
    drawFreezingScene({
      ctx: context.ctx,
      deltaTime: context.deltaTime,
      width,
      height,
      config,
      particles,
    });
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
