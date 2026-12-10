import { createCanvasContextMock } from '../test-utils/canvasMock';

import type { SceneConfig, SceneContext } from '@/shared/ui/weather/WeatherCanvas/types';

export const WIDTH = 800;
export const HEIGHT = 600;

export const DEFAULT_CONFIG: SceneConfig = {
  intensity: 0.7,
  particleCount: 3,
  particleSpeed: 100,
  cloudSpeed: 10,
};

export function createSceneContext(overrides: Partial<SceneContext> = {}): SceneContext {
  return {
    ctx: createCanvasContextMock(),
    width: WIDTH,
    height: HEIGHT,
    time: 1000,
    deltaTime: 0.016,
    config: DEFAULT_CONFIG,
    ...overrides,
  };
}
