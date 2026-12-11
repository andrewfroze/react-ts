import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  clearCanvas,
  destroyWeatherEngine,
  drawBackground,
  drawWeatherEngine,
  drawWeatherScene,
  resizeWeatherEngine,
  setWeatherEngineScene,
  type WeatherEngineState,
} from '@/shared/ui/weather/WeatherCanvas/weatherEngineHelpers';

import { createWeatherScene } from '@/shared/ui/weather/WeatherCanvas/scenes';
import { getSceneConfig } from '@/shared/ui/weather/WeatherCanvas/weatherResolver';
import { createCanvasContextMock } from './test-utils/canvasMock';

vi.mock('@/shared/ui/weather/WeatherCanvas/scenes', () => ({
  createWeatherScene: vi.fn(),
}));

const WIDTH = 800;
const HEIGHT = 600;

function createRenderer() {
  return {
    draw: vi.fn(),
    resize: vi.fn(),
    updateConfig: vi.fn(),
  };
}

function createState(): {
  state: WeatherEngineState;
  ctx: CanvasRenderingContext2D;
  renderer: ReturnType<typeof createRenderer>;
} {
  const ctx = createCanvasContextMock();
  const renderer = createRenderer();

  const state = {
    ctx,
    width: WIDTH,
    height: HEIGHT,
    time: 0,
    destroyed: false,
    currentScene: 'rainy' as const,
    config: getSceneConfig(51),
    sceneRenderer: renderer,
  };

  return { state, ctx, renderer };
}

describe('weatherEngineHelpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('clearCanvas', () => {
    it('clears the entire canvas area', () => {
      const ctx = createCanvasContextMock();

      clearCanvas(ctx, WIDTH, HEIGHT);

      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
    });
  });

  describe('drawBackground', () => {
    it.each(['clear', 'cloudy', 'rainy', 'snowy', 'foggy', 'thunderstorm', 'freezing'] as const)(
      'draws a gradient for the %s scene',
      (scene) => {
        const ctx = createCanvasContextMock();

        drawBackground(ctx, WIDTH, HEIGHT, scene);

        expect(ctx.createLinearGradient).toHaveBeenCalledWith(0, 0, 0, HEIGHT);
        expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
      },
    );

    it('adds three color stops to the background gradient', () => {
      const ctx = createCanvasContextMock();
      const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

      drawBackground(ctx, WIDTH, HEIGHT, 'rainy');

      expect(gradient.addColorStop).toHaveBeenCalledTimes(3);
      expect(gradient.addColorStop).toHaveBeenNthCalledWith(1, 0, '#263B52');
      expect(gradient.addColorStop).toHaveBeenNthCalledWith(2, 0.55, '#49647D');
      expect(gradient.addColorStop).toHaveBeenNthCalledWith(3, 1, '#8298AC');
    });
  });

  describe('setWeatherEngineScene', () => {
    it('creates a renderer when switching to another scene', () => {
      const { state } = createState();
      const nextRenderer = createRenderer();
      vi.mocked(createWeatherScene).mockReturnValue(nextRenderer);
      setWeatherEngineScene(state, 0);
      expect(createWeatherScene).toHaveBeenCalledWith('clear', getSceneConfig(0), WIDTH, HEIGHT);
      expect(state.currentScene).toBe('clear');
      expect(state.config).toEqual(getSceneConfig(0));
      expect(state.sceneRenderer).toBe(nextRenderer);
    });
    it('updates config without creating a new renderer for the same scene', () => {
      const { state, renderer } = createState();
      setWeatherEngineScene(state, 61);
      expect(createWeatherScene).not.toHaveBeenCalled();
      expect(renderer.updateConfig).toHaveBeenCalledWith(getSceneConfig(61));
      expect(state.currentScene).toBe('rainy');
    });
    it('clears the canvas and resets scene state for an unknown code', () => {
      const { state, ctx } = createState();
      setWeatherEngineScene(state, 999);
      expect(state.currentScene).toBeNull();
      expect(state.config).toBeNull();
      expect(state.sceneRenderer).toBeNull();
      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
    });
    it('does nothing when the engine is destroyed', () => {
      const { state, ctx, renderer } = createState();
      state.destroyed = true;
      setWeatherEngineScene(state, 0);
      expect(createWeatherScene).not.toHaveBeenCalled();
      expect(renderer.updateConfig).not.toHaveBeenCalled();
      expect(ctx.clearRect).not.toHaveBeenCalled();
    });
    it('creates a renderer when switching from an unknown scene to a supported scene', () => {
      const { state } = createState();
      state.currentScene = null;
      state.sceneRenderer = null;
      state.config = null;
      const nextRenderer = createRenderer();
      vi.mocked(createWeatherScene).mockReturnValue(nextRenderer);
      setWeatherEngineScene(state, 2);
      expect(state.currentScene).toBe('cloudy');
      expect(state.sceneRenderer).toBe(nextRenderer);
    });
  });
  describe('resizeWeatherEngine', () => {
    it('updates dimensions and resizes the renderer', () => {
      const { state, renderer } = createState();
      resizeWeatherEngine(state, 1024, 768);
      expect(state.width).toBe(1024);
      expect(state.height).toBe(768);
      expect(renderer.resize).toHaveBeenCalledWith(1024, 768);
    });
    it.each([
      [0, 600],
      [800, 0],
      [-1, 600],
      [800, -1],
    ])('ignores invalid dimensions (%i, %i)', (width, height) => {
      const { state, renderer } = createState();
      resizeWeatherEngine(state, width, height);
      expect(state.width).toBe(WIDTH);
      expect(state.height).toBe(HEIGHT);
      expect(renderer.resize).not.toHaveBeenCalled();
    });

    it('does nothing after destruction', () => {
      const { state, renderer } = createState();
      state.destroyed = true;

      resizeWeatherEngine(state, 1024, 768);

      expect(renderer.resize).not.toHaveBeenCalled();
    });

    it('does not fail when there is no renderer', () => {
      const { state } = createState();
      state.sceneRenderer = null;

      expect(() => resizeWeatherEngine(state, 1024, 768)).not.toThrow();
      expect(state.width).toBe(1024);
      expect(state.height).toBe(768);
    });
  });

  describe('drawWeatherScene', () => {
    it('clears canvas, draws background and invokes renderer', () => {
      const { state, ctx, renderer } = createState();

      drawWeatherScene(ctx, {
        width: WIDTH,
        height: HEIGHT,
        time: 1000,
        deltaTime: 0.016,
        config: state.config!,
        scene: 'rainy',
        renderer,
      });

      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
      expect(ctx.createLinearGradient).toHaveBeenCalled();
      expect(renderer.draw).toHaveBeenCalledWith({
        ctx,
        width: WIDTH,
        height: HEIGHT,
        time: 1000,
        deltaTime: 0.016,
        config: state.config,
      });
    });
  });

  describe('drawWeatherEngine', () => {
    it('updates elapsed time and draws the current scene', () => {
      const { state, renderer } = createState();

      drawWeatherEngine(state, 0.016);

      expect(state.time).toBe(16);
      expect(renderer.draw).toHaveBeenCalledWith(
        expect.objectContaining({
          time: 16,
          deltaTime: 0.016,
        }),
      );
    });

    it('accumulates elapsed time across frames', () => {
      const { state } = createState();

      drawWeatherEngine(state, 0.016);
      drawWeatherEngine(state, 0.02);

      expect(state.time).toBeCloseTo(36);
    });

    it('does nothing if the engine is destroyed', () => {
      const { state, renderer, ctx } = createState();
      state.destroyed = true;

      drawWeatherEngine(state, 0.016);

      expect(state.time).toBe(0);
      expect(renderer.draw).not.toHaveBeenCalled();
      expect(ctx.clearRect).not.toHaveBeenCalled();
    });

    it('does nothing if scene state is incomplete', () => {
      const { state, renderer } = createState();
      state.sceneRenderer = null;

      drawWeatherEngine(state, 0.016);

      expect(state.time).toBe(0);
      expect(renderer.draw).not.toHaveBeenCalled();
    });
  });

  describe('destroyWeatherEngine', () => {
    it('marks state as destroyed and clears scene references', () => {
      const { state, ctx } = createState();

      destroyWeatherEngine(state);

      expect(state.destroyed).toBe(true);
      expect(state.currentScene).toBeNull();
      expect(state.config).toBeNull();
      expect(state.sceneRenderer).toBeNull();
      expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
    });

    it('is idempotent', () => {
      const { state, ctx } = createState();

      destroyWeatherEngine(state);
      vi.mocked(ctx.clearRect).mockClear();

      destroyWeatherEngine(state);

      expect(ctx.clearRect).not.toHaveBeenCalled();
    });
  });
});
