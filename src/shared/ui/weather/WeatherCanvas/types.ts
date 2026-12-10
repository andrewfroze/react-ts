export type WeatherScene =
  | 'clear'
  | 'cloudy'
  | 'rainy'
  | 'snowy'
  | 'foggy'
  | 'thunderstorm'
  | 'freezing';

export interface SceneConfig {
  intensity: number;
  particleCount: number;
  particleSpeed: number;
  cloudSpeed: number;
}

export interface SceneContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  deltaTime: number;
  config: SceneConfig;
}

export interface WeatherSceneRenderer {
  draw(context: SceneContext): void;
  resize(width: number, height: number): void;
  updateConfig(config: SceneConfig): void;
}

export type WeatherSceneFactory = (
  config: SceneConfig,
  width: number,
  height: number,
) => WeatherSceneRenderer;
