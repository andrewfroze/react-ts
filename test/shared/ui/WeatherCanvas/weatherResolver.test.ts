import { describe, expect, it } from 'vitest';

import {
  getSceneConfig,
  getWeatherScene,
  WEATHER_CODE_TO_SCENE,
} from '@/shared/ui/weather/WeatherCanvas/weatherResolver';

import type { SceneConfig, WeatherScene } from '@/shared/ui/weather/WeatherCanvas/types';

const EXPECTED_SCENES: Record<number, WeatherScene> = {
  0: 'clear',
  1: 'clear',
  2: 'cloudy',
  3: 'cloudy',
  45: 'foggy',
  48: 'foggy',
  51: 'rainy',
  53: 'rainy',
  55: 'rainy',
  56: 'freezing',
  57: 'freezing',
  61: 'rainy',
  63: 'rainy',
  65: 'rainy',
  66: 'freezing',
  67: 'freezing',
  71: 'snowy',
  73: 'snowy',
  75: 'snowy',
  77: 'snowy',
  80: 'rainy',
  81: 'rainy',
  82: 'rainy',
  85: 'snowy',
  86: 'snowy',
  95: 'thunderstorm',
  96: 'thunderstorm',
  97: 'thunderstorm',
  99: 'thunderstorm',
};

const EXPECTED_CONFIGS: Record<WeatherScene, SceneConfig> = {
  clear: {
    intensity: 0.2,
    particleCount: 0,
    particleSpeed: 0,
    cloudSpeed: 4,
  },
  cloudy: {
    intensity: 0.5,
    particleCount: 0,
    particleSpeed: 0,
    cloudSpeed: 12,
  },
  rainy: {
    intensity: 0.7,
    particleCount: 100,
    particleSpeed: 550,
    cloudSpeed: 25,
  },
  snowy: {
    intensity: 0.7,
    particleCount: 85,
    particleSpeed: 40,
    cloudSpeed: 10,
  },
  foggy: {
    intensity: 0.65,
    particleCount: 0,
    particleSpeed: 0,
    cloudSpeed: 5,
  },
  thunderstorm: {
    intensity: 1,
    particleCount: 170,
    particleSpeed: 950,
    cloudSpeed: 35,
  },
  freezing: {
    intensity: 0.7,
    particleCount: 100,
    particleSpeed: 420,
    cloudSpeed: 15,
  },
};

describe('weatherResolver', () => {
  describe('getWeatherScene', () => {
    it.each(Object.entries(EXPECTED_SCENES))(
      'resolves weather code %s to scene "%s"',
      (code, expectedScene) => {
        expect(getWeatherScene(Number(code))).toBe(expectedScene);
      },
    );

    it.each([-1, 4, 49, 50, 58, 60, 68, 70, 78, 79, 83, 84, 87, 94, 98, 100, 999])(
      'returns null for unsupported code %i',
      (code) => {
        expect(getWeatherScene(code)).toBeNull();
      },
    );

    it('returns null for NaN', () => {
      expect(getWeatherScene(Number.NaN)).toBeNull();
    });

    it('returns null for Infinity', () => {
      expect(getWeatherScene(Number.POSITIVE_INFINITY)).toBeNull();
    });
  });

  describe('getSceneConfig', () => {
    it.each(Object.entries(EXPECTED_SCENES))(
      'returns the expected config for weather code %s',
      (code, scene) => {
        expect(getSceneConfig(Number(code))).toEqual(EXPECTED_CONFIGS[scene]);
      },
    );

    it.each([-1, 4, 44, 49, 50, 58, 60, 68, 70, 78, 79, 83, 84, 87, 94, 98, 100])(
      'returns null for unsupported code %i',
      (code) => {
        expect(getSceneConfig(code)).toBeNull();
      },
    );

    it('returns the same configuration for codes mapped to the same scene', () => {
      expect(getSceneConfig(0)).toEqual(getSceneConfig(1));
      expect(getSceneConfig(2)).toEqual(getSceneConfig(3));
      expect(getSceneConfig(51)).toEqual(getSceneConfig(65));
      expect(getSceneConfig(71)).toEqual(getSceneConfig(86));
    });
  });

  it('contains exactly the expected weather-code mappings', () => {
    expect(WEATHER_CODE_TO_SCENE).toEqual(EXPECTED_SCENES);
  });

  it('maps every supported code to a known scene', () => {
    const knownScenes = new Set(
      Object.values(EXPECTED_CONFIGS).map((_, index) => {
        return Object.keys(EXPECTED_CONFIGS)[index];
      }),
    );

    Object.values(WEATHER_CODE_TO_SCENE).forEach((scene) => {
      if (scene !== undefined) {
        expect(knownScenes.has(scene)).toBe(true);
      }
    });
  });
});
