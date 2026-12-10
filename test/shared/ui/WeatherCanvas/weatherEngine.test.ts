import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createWeatherEngine } from '@/shared/ui/weather/WeatherCanvas/weatherEngine';
import { createWeatherScene } from '@/shared/ui/weather/WeatherCanvas/scenes';
import { getSceneConfig } from '@/shared/ui/weather/WeatherCanvas/weatherResolver';

import { createCanvasContextMock } from './test-utils/canvasMock';

vi.mock('@/shared/ui/weather/WeatherCanvas/scenes', () => ({
  createWeatherScene: vi.fn(),
}));

function createRenderer() {
  return {
    draw: vi.fn(),
    resize: vi.fn(),
    updateConfig: vi.fn(),
  };
}

describe('createWeatherEngine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an engine for a supported weather code', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    expect(engine).not.toBeNull();
    expect(createWeatherScene).toHaveBeenCalledWith('rainy', getSceneConfig(51), 800, 600);
  });

  it('returns null for an unsupported initial weather code', () => {
    const ctx = createCanvasContextMock();

    const engine = createWeatherEngine(ctx, 800, 600, 999);

    expect(engine).toBeNull();
    expect(createWeatherScene).not.toHaveBeenCalled();
  });

  it('delegates drawing to the scene renderer', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.draw(0.016);

    expect(renderer.draw).toHaveBeenCalledWith(
      expect.objectContaining({
        width: 800,
        height: 600,
        time: 16,
        deltaTime: 0.016,
        config: getSceneConfig(51),
      }),
    );
  });

  it('delegates resize to the current renderer', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.resize(1024, 768);

    expect(renderer.resize).toHaveBeenCalledWith(1024, 768);
  });

  it('switches to another weather scene', () => {
    const ctx = createCanvasContextMock();
    const firstRenderer = createRenderer();
    const secondRenderer = createRenderer();

    vi.mocked(createWeatherScene)
      .mockReturnValueOnce(firstRenderer)
      .mockReturnValueOnce(secondRenderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.setWeatherCode(0);

    expect(createWeatherScene).toHaveBeenNthCalledWith(2, 'clear', getSceneConfig(0), 800, 600);
  });

  it('updates config when the new code resolves to the current scene', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.setWeatherCode(61);

    expect(createWeatherScene).toHaveBeenCalledTimes(1);
    expect(renderer.updateConfig).toHaveBeenCalledWith(getSceneConfig(61));
  });

  it('clears canvas when switching to an unsupported weather code', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.setWeatherCode(999);

    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);

    renderer.draw.mockClear();
    engine?.draw(0.016);

    expect(renderer.draw).not.toHaveBeenCalled();
  });

  it('can switch from an unsupported code back to a supported scene', () => {
    const ctx = createCanvasContextMock();
    const firstRenderer = createRenderer();
    const secondRenderer = createRenderer();

    vi.mocked(createWeatherScene)
      .mockReturnValueOnce(firstRenderer)
      .mockReturnValueOnce(secondRenderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.setWeatherCode(999);
    engine?.setWeatherCode(2);
    engine?.draw(0.016);

    expect(createWeatherScene).toHaveBeenNthCalledWith(2, 'cloudy', getSceneConfig(2), 800, 600);
    expect(secondRenderer.draw).toHaveBeenCalled();
  });

  it('destroys the engine and clears the canvas', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.destroy();

    expect(ctx.clearRect).toHaveBeenCalledWith(0, 0, 800, 600);

    renderer.draw.mockClear();
    engine?.draw(0.016);

    expect(renderer.draw).not.toHaveBeenCalled();
  });

  it('does not throw when destroy is called more than once', () => {
    const ctx = createCanvasContextMock();

    vi.mocked(createWeatherScene).mockReturnValue(createRenderer());

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    expect(() => {
      engine?.destroy();
      engine?.destroy();
    }).not.toThrow();

    expect(ctx.clearRect).toHaveBeenCalledTimes(1);
  });

  it('does not resize or draw after destruction', () => {
    const ctx = createCanvasContextMock();
    const renderer = createRenderer();

    vi.mocked(createWeatherScene).mockReturnValue(renderer);

    const engine = createWeatherEngine(ctx, 800, 600, 51);

    engine?.destroy();

    renderer.resize.mockClear();
    renderer.draw.mockClear();

    engine?.resize(1024, 768);
    engine?.draw(0.016);
    engine?.setWeatherCode(0);

    expect(renderer.resize).not.toHaveBeenCalled();
    expect(renderer.draw).not.toHaveBeenCalled();
    expect(createWeatherScene).toHaveBeenCalledTimes(1);
  });
});
