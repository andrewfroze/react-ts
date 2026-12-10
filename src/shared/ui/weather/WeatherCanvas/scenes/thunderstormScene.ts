import type { SceneConfig, SceneContext, WeatherSceneRenderer } from '../types';

import { createRain, drawRain } from './thunderstorm/rain';
import { createThunderstormState, drawThunderstormFlash } from './thunderstorm/flash';

export function createThunderstormScene(
  initialConfig: SceneConfig,
  initialWidth: number,
  initialHeight: number,
): WeatherSceneRenderer {
  let config = initialConfig;
  let width = initialWidth;
  let height = initialHeight;

  let rain = createRain(config, width, height);
  const thunderstormState = createThunderstormState();

  function resize(nextWidth: number, nextHeight: number): void {
    width = nextWidth;
    height = nextHeight;
    rain = createRain(config, width, height);
  }

  function updateConfig(nextConfig: SceneConfig): void {
    config = nextConfig;
    rain = createRain(config, width, height);
  }

  function draw({ ctx, deltaTime, time }: SceneContext): void {
    ctx.save();

    drawRain(ctx, rain, deltaTime, width, height);
    drawThunderstormFlash(ctx, thunderstormState, time, width, height);

    ctx.restore();
  }

  return {
    draw,
    resize,
    updateConfig,
  };
}
