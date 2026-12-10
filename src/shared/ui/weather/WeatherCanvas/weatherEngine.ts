import type { WeatherScene } from './types';

import { getSceneConfig, getWeatherScene } from './weatherResolver';
import { createWeatherScene } from './scenes';
import {
  destroyWeatherEngine,
  drawWeatherEngine,
  resizeWeatherEngine,
  setWeatherEngineScene,
  type WeatherEngineState,
} from './weatherEngineHelpers';

export interface WeatherEngineController {
  setWeatherCode(code: number): void;
  resize(width: number, height: number): void;
  draw(deltaTime: number): void;
  destroy(): void;
}

export function createWeatherEngine(
  ctx: CanvasRenderingContext2D,
  initialWidth: number,
  initialHeight: number,
  initialWeatherCode: number,
): WeatherEngineController | null {
  const currentScene: WeatherScene | null = getWeatherScene(initialWeatherCode);
  const config = getSceneConfig(initialWeatherCode);

  if (!currentScene || !config) return null;

  const state: WeatherEngineState = {
    ctx,
    width: initialWidth,
    height: initialHeight,
    time: 0,
    destroyed: false,
    currentScene,
    config,
    sceneRenderer: createWeatherScene(currentScene, config, initialWidth, initialHeight),
  };

  return {
    setWeatherCode: (code) => setWeatherEngineScene(state, code),
    resize: (width, height) => resizeWeatherEngine(state, width, height),
    draw: (deltaTime) => drawWeatherEngine(state, deltaTime),
    destroy: () => destroyWeatherEngine(state),
  };
}
