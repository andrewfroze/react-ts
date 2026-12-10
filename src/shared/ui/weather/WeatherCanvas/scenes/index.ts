import type {
  SceneConfig,
  WeatherScene,
  WeatherSceneFactory,
  WeatherSceneRenderer,
} from '../types';

import { createClearScene } from './clearScene';
import { createCloudyScene } from './cloudyScene';
import { createRainyScene } from './rainyScene';
import { createSnowyScene } from './snowyScene';
import { createFoggyScene } from './foggyScene';
import { createThunderstormScene } from './thunderstormScene';
import { createFreezingScene } from './freezingScene';

const SCENE_FACTORIES: Record<WeatherScene, WeatherSceneFactory> = {
  clear: createClearScene,
  cloudy: createCloudyScene,
  rainy: createRainyScene,
  snowy: createSnowyScene,
  foggy: createFoggyScene,
  thunderstorm: createThunderstormScene,
  freezing: createFreezingScene,
};

export function createWeatherScene(
  scene: WeatherScene,
  config: SceneConfig,
  width: number,
  height: number,
): WeatherSceneRenderer {
  return SCENE_FACTORIES[scene](config, width, height);
}
