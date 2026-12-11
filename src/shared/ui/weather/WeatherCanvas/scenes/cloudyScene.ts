import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { random } from '../utils/random';

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  opacity: number;
}

const CLOUD_COUNT_BASE = 5;
const CLOUD_COUNT_PER_INTENSITY = 7;

const CLOUD_HEIGHT_MAX = 0.55;

const CLOUD_WIDTH_MIN = 0.12;
const CLOUD_WIDTH_MAX = 0.3;

const CLOUD_HEIGHT_MIN_RATIO = 0.06;
const CLOUD_HEIGHT_MAX_RATIO = 0.14;

const CLOUD_SPEED_MIN = 0.5;
const CLOUD_SPEED_MAX = 1.2;

const CLOUD_OPACITY_MIN = 0.25;
const CLOUD_OPACITY_MAX = 0.55;

const CLOUD_COLOR = '210, 220, 235';

function getCloudCount(intensity: number): number {
  return Math.max(
    CLOUD_COUNT_BASE,
    Math.round(CLOUD_COUNT_BASE + intensity * CLOUD_COUNT_PER_INTENSITY),
  );
}

function createCloud(config: SceneConfig, width: number, height: number): Cloud {
  return {
    x: random(-width * 0.2, width),
    y: random(0, height * CLOUD_HEIGHT_MAX),
    width: random(width * CLOUD_WIDTH_MIN, width * CLOUD_WIDTH_MAX),
    height: random(height * CLOUD_HEIGHT_MIN_RATIO, height * CLOUD_HEIGHT_MAX_RATIO),
    speed: random(CLOUD_SPEED_MIN, CLOUD_SPEED_MAX) * config.cloudSpeed,
    opacity: random(CLOUD_OPACITY_MIN, CLOUD_OPACITY_MAX),
  };
}

function createClouds(config: SceneConfig, width: number, height: number): Cloud[] {
  const count = getCloudCount(config.intensity);

  return Array.from({ length: count }, () => createCloud(config, width, height));
}

function resetCloudPosition(cloud: Cloud, height: number): void {
  cloud.x = -cloud.width;
  cloud.y = random(0, height * CLOUD_HEIGHT_MAX);
}

function updateCloud(cloud: Cloud, deltaTime: number, width: number, height: number): void {
  cloud.x += cloud.speed * deltaTime;

  if (cloud.x - cloud.width > width) {
    resetCloudPosition(cloud, height);
  }
}

function drawCloud(ctx: CanvasRenderingContext2D, cloud: Cloud): void {
  const { x, y, width, height, opacity } = cloud;

  ctx.fillStyle = `rgba(${CLOUD_COLOR}, ${opacity})`;
  ctx.beginPath();

  ctx.ellipse(x, y, width * 0.35, height * 0.5, 0, 0, Math.PI * 2);

  ctx.ellipse(x + width * 0.25, y - height * 0.2, width * 0.3, height * 0.65, 0, 0, Math.PI * 2);

  ctx.ellipse(x + width * 0.55, y, width * 0.4, height * 0.5, 0, 0, Math.PI * 2);

  ctx.fill();
}

function drawClouds(
  ctx: CanvasRenderingContext2D,
  clouds: Cloud[],
  deltaTime: number,
  width: number,
  height: number,
): void {
  clouds.forEach((cloud) => {
    updateCloud(cloud, deltaTime, width, height);
    drawCloud(ctx, cloud);
  });
}

export function createCloudyScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let clouds = createClouds(config, width, height);

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    clouds = createClouds(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    clouds = createClouds(config, width, height);
  }

  function draw({ ctx, deltaTime }: SceneContext): void {
    ctx.save();
    drawClouds(ctx, clouds, deltaTime, width, height);
    ctx.restore();
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
