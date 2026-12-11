import type { SceneConfig, SceneContext, WeatherScene, WeatherSceneRenderer } from './types';

import { getSceneConfig, getWeatherScene } from './weatherResolver';
import { createWeatherScene } from './scenes';

type BackgroundColors = [string, string, string];

const SCENE_BACKGROUNDS: Record<WeatherScene, BackgroundColors> = {
  clear: ['#8CCDF5', '#C5E8FA', '#FCE7B2'],
  cloudy: ['#71869B', '#A9B9C8', '#D4DDE5'],
  rainy: ['#263B52', '#49647D', '#8298AC'],
  snowy: ['#526D85', '#91AEC5', '#D5E5F0'],
  foggy: ['#68777F', '#AAB6BA', '#D5DCDD'],
  thunderstorm: ['#111B2B', '#293B53', '#52647A'],
  freezing: ['#426A88', '#91BBD5', '#D9EDF7'],
};

export interface WeatherEngineState {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  destroyed: boolean;
  currentScene: WeatherScene | null;
  config: SceneConfig | null;
  sceneRenderer: WeatherSceneRenderer | null;
}

interface DrawSceneOptions extends Omit<SceneContext, 'ctx'> {
  scene: WeatherScene;
  renderer: WeatherSceneRenderer;
}

export function clearCanvas(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.clearRect(0, 0, width, height);
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  scene: WeatherScene,
): void {
  const [top, middle, bottom] = SCENE_BACKGROUNDS[scene];
  const gradient = ctx.createLinearGradient(0, 0, 0, height);

  gradient.addColorStop(0, top);
  gradient.addColorStop(0.55, middle);
  gradient.addColorStop(1, bottom);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

export function setWeatherEngineScene(state: WeatherEngineState, code: number): void {
  if (state.destroyed) return;

  const scene = getWeatherScene(code);
  const config = getSceneConfig(code);

  if (!scene || !config) {
    state.currentScene = null;
    state.config = null;
    state.sceneRenderer = null;
    clearCanvas(state.ctx, state.width, state.height);
    return;
  }

  if (scene !== state.currentScene || !state.sceneRenderer) {
    state.currentScene = scene;
    state.config = config;
    state.sceneRenderer = createWeatherScene(scene, config, state.width, state.height);
    return;
  }

  state.config = config;
  state.sceneRenderer.updateConfig(config);
}

export function resizeWeatherEngine(
  state: WeatherEngineState,
  width: number,
  height: number,
): void {
  if (state.destroyed || width <= 0 || height <= 0) return;

  state.width = width;
  state.height = height;
  state.sceneRenderer?.resize(width, height);
}

export function drawWeatherEngine(state: WeatherEngineState, deltaTime: number): void {
  const { sceneRenderer, currentScene, config, ctx, width, height } = state;

  if (state.destroyed || !sceneRenderer || !currentScene || !config) return;

  state.time += deltaTime * 1000;

  drawWeatherScene(ctx, {
    width,
    height,
    time: state.time,
    deltaTime,
    config,
    scene: currentScene,
    renderer: sceneRenderer,
  });
}

export function drawWeatherScene(ctx: CanvasRenderingContext2D, options: DrawSceneOptions): void {
  const { width, height, time, deltaTime, config, scene, renderer } = options;

  clearCanvas(ctx, width, height);
  drawBackground(ctx, width, height, scene);

  renderer.draw({
    ctx,
    width,
    height,
    time,
    deltaTime,
    config,
  });
}

export function destroyWeatherEngine(state: WeatherEngineState): void {
  if (state.destroyed) return;

  state.destroyed = true;
  state.currentScene = null;
  state.config = null;
  state.sceneRenderer = null;

  clearCanvas(state.ctx, state.width, state.height);
}
