import { vi } from 'vitest';

import type { SceneConfig } from '../../../../../../src/shared/ui/weather/WeatherCanvas/types';

export const WIDTH = 1000;
export const HEIGHT = 800;

export const DEFAULT_CONFIG: SceneConfig = {
  intensity: 1,
  particleCount: 10,
  particleSpeed: 950,
  cloudSpeed: 35,
};

export function createMockContext(): CanvasRenderingContext2D {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeStyle: '',
    lineWidth: 1,
    shadowColor: '',
    shadowBlur: 0,
    fillStyle: '',
  } as unknown as CanvasRenderingContext2D;
}
