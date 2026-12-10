import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { random } from '../utils/random';

interface FogLayer {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  opacity: number;
}

const FOG_LAYER_COUNT = 7;

const FOG_WIDTH_MIN = 0.5;
const FOG_WIDTH_MAX = 1.2;

const FOG_HEIGHT_MIN = 0.08;
const FOG_HEIGHT_MAX = 0.2;

const FOG_SPEED_MIN = 0.4;
const FOG_SPEED_MAX = 1.2;

const FOG_OPACITY_MIN = 0.04;
const FOG_OPACITY_MAX = 0.12;

const FOG_COLOR = '220, 230, 240';

function createFogLayer(config: SceneConfig, width: number, height: number): FogLayer {
  return {
    x: random(-width, width),
    y: random(0, height),
    width: random(width * FOG_WIDTH_MIN, width * FOG_WIDTH_MAX),
    height: random(height * FOG_HEIGHT_MIN, height * FOG_HEIGHT_MAX),
    speed: random(FOG_SPEED_MIN, FOG_SPEED_MAX) * config.cloudSpeed,
    opacity: random(FOG_OPACITY_MIN, FOG_OPACITY_MAX) * config.intensity,
  };
}

function createFogLayers(config: SceneConfig, width: number, height: number): FogLayer[] {
  return Array.from({ length: FOG_LAYER_COUNT }, () => createFogLayer(config, width, height));
}

function updateFogLayer(layer: FogLayer, deltaTime: number, width: number): void {
  layer.x += layer.speed * deltaTime;

  if (layer.x > width) {
    layer.x = -layer.width;
  }
}

function createFogGradient(ctx: CanvasRenderingContext2D, layer: FogLayer): CanvasGradient {
  const gradient = ctx.createLinearGradient(layer.x, layer.y, layer.x + layer.width, layer.y);

  gradient.addColorStop(0, `rgba(${FOG_COLOR}, 0)`);
  gradient.addColorStop(0.5, `rgba(${FOG_COLOR}, ${layer.opacity})`);
  gradient.addColorStop(1, `rgba(${FOG_COLOR}, 0)`);

  return gradient;
}

function drawFogLayer(ctx: CanvasRenderingContext2D, layer: FogLayer): void {
  ctx.fillStyle = createFogGradient(ctx, layer);

  ctx.fillRect(layer.x, layer.y - layer.height / 2, layer.width, layer.height);
}

function drawFogLayers(
  ctx: CanvasRenderingContext2D,
  layers: FogLayer[],
  deltaTime: number,
  width: number,
): void {
  layers.forEach((layer) => {
    updateFogLayer(layer, deltaTime, width);
    drawFogLayer(ctx, layer);
  });
}

export function createFoggyScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let layers = createFogLayers(config, width, height);

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    layers = createFogLayers(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    layers = createFogLayers(config, width, height);
  }

  function draw({ ctx, deltaTime }: SceneContext): void {
    ctx.save();
    drawFogLayers(ctx, layers, deltaTime, width);
    ctx.restore();
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
