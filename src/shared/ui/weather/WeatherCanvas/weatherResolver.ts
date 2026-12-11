import type { SceneConfig, WeatherScene } from './types';

export const WEATHER_CODE_TO_SCENE: Partial<Record<number, WeatherScene>> = {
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

const SCENE_CONFIGS: Record<WeatherScene, SceneConfig> = {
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

export function getWeatherScene(code: number): WeatherScene | null {
  return WEATHER_CODE_TO_SCENE[code] ?? null;
}

export function getSceneConfig(code: number): SceneConfig | null {
  const scene = getWeatherScene(code);
  return scene ? SCENE_CONFIGS[scene] : null;
}
