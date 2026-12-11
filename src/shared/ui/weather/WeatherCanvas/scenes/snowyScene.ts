import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { random } from '../utils/random';

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  sway: number;
  phase: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
}

interface SnowySceneContext {
  ctx: CanvasRenderingContext2D;
  deltaTime: number;
  time: number;
  width: number;
  height: number;
  particles: Snowflake[];
}

const SNOW_RADIUS_MIN = 1;
const SNOW_RADIUS_MAX = 4;

const SNOW_SPEED_MIN = 0.5;
const SNOW_SPEED_MAX = 1.3;

const SNOW_SWAY_MIN = 10;
const SNOW_SWAY_MAX = 35;

const SNOW_OPACITY_MIN = 0.35;
const SNOW_OPACITY_MAX = 0.9;

const SNOW_ROTATION_SPEED_MIN = -1;
const SNOW_ROTATION_SPEED_MAX = 1;

const SNOW_HORIZONTAL_MARGIN = 10;
const SNOW_COLOR = '255, 255, 255';

function createSnowflake(config: SceneConfig, width: number, height: number): Snowflake {
  return {
    x: random(0, width),
    y: random(0, height),
    radius: random(SNOW_RADIUS_MIN, SNOW_RADIUS_MAX),
    speed: random(config.particleSpeed * SNOW_SPEED_MIN, config.particleSpeed * SNOW_SPEED_MAX),
    sway: random(SNOW_SWAY_MIN, SNOW_SWAY_MAX),
    phase: random(0, Math.PI * 2),
    opacity: random(SNOW_OPACITY_MIN, SNOW_OPACITY_MAX),
    rotation: random(0, Math.PI * 2),
    rotationSpeed: random(SNOW_ROTATION_SPEED_MIN, SNOW_ROTATION_SPEED_MAX),
  };
}

function createSnowflakes(config: SceneConfig, width: number, height: number): Snowflake[] {
  return Array.from({ length: config.particleCount }, () => createSnowflake(config, width, height));
}

function updateSnowflakePosition(flake: Snowflake, deltaTime: number, time: number): void {
  flake.y += flake.speed * deltaTime;

  flake.x += Math.sin(time * 0.001 + flake.phase) * flake.sway * deltaTime;

  flake.rotation += flake.rotationSpeed * deltaTime;
}

function resetSnowflakeVerticalPosition(flake: Snowflake, width: number): void {
  flake.y = -flake.radius;
  flake.x = random(0, width);
}

function wrapSnowflakeHorizontalPosition(flake: Snowflake, width: number): void {
  if (flake.x < -SNOW_HORIZONTAL_MARGIN) {
    flake.x = width + SNOW_HORIZONTAL_MARGIN;
  }

  if (flake.x > width + SNOW_HORIZONTAL_MARGIN) {
    flake.x = -SNOW_HORIZONTAL_MARGIN;
  }
}

function updateSnowflake(
  flake: Snowflake,
  context: Omit<SnowySceneContext, 'ctx' | 'particles'>,
): void {
  const { deltaTime, time, width, height } = context;

  updateSnowflakePosition(flake, deltaTime, time);

  if (flake.y - flake.radius > height) {
    resetSnowflakeVerticalPosition(flake, width);
  }

  wrapSnowflakeHorizontalPosition(flake, width);
}

function drawSnowflake(ctx: CanvasRenderingContext2D, flake: Snowflake): void {
  ctx.save();

  ctx.translate(flake.x, flake.y);
  ctx.rotate(flake.rotation);
  ctx.fillStyle = `rgba(${SNOW_COLOR}, ${flake.opacity})`;

  ctx.beginPath();
  ctx.arc(0, 0, flake.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSnowflakes({
  ctx,
  deltaTime,
  time,
  width,
  height,
  particles,
}: SnowySceneContext): void {
  particles.forEach((flake) => {
    updateSnowflake(flake, {
      deltaTime,
      time,
      width,
      height,
    });

    drawSnowflake(ctx, flake);
  });
}

function drawSnowyScene(context: SnowySceneContext): void {
  const { ctx } = context;

  ctx.save();
  drawSnowflakes(context);
  ctx.restore();
}

export function createSnowyScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let particles = createSnowflakes(config, width, height);

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    particles = createSnowflakes(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    particles = createSnowflakes(config, width, height);
  }

  function draw({ ctx, deltaTime, time }: SceneContext): void {
    drawSnowyScene({
      ctx,
      deltaTime,
      time,
      width,
      height,
      particles,
    });
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
