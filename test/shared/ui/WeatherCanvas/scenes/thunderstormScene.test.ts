import { describe, expect, it, vi } from 'vitest';

import { createThunderstormScene } from '@/shared/ui/weather/WeatherCanvas/scenes/thunderstormScene';
import type { SceneContext } from '@/shared/ui/weather/WeatherCanvas/types';

import {
  createMockContext,
  DEFAULT_CONFIG,
  HEIGHT,
  WIDTH,
} from './thunderstorm/thunderstormTestUtils';

describe('createThunderstormScene', () => {
  it('creates a scene with draw, resize and updateConfig methods', () => {
    const scene = createThunderstormScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene).toEqual({
      draw: expect.any(Function),
      resize: expect.any(Function),
      updateConfig: expect.any(Function),
    });
  });

  it('draws rain and lightning flash inside a saved canvas context', () => {
    const scene = createThunderstormScene({ ...DEFAULT_CONFIG, particleCount: 0 }, WIDTH, HEIGHT);

    const ctx = createMockContext();

    const context: SceneContext = {
      ctx,
      width: WIDTH,
      height: HEIGHT,
      time: 100_000,
      deltaTime: 0.016,
      config: DEFAULT_CONFIG,
    };

    scene.draw(context);

    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();

    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);

    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.moveTo).toHaveBeenCalled();
    expect(ctx.lineTo).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });

  it('recreates rain after resizing', () => {
    const scene = createThunderstormScene({ ...DEFAULT_CONFIG, particleCount: 0 }, WIDTH, HEIGHT);

    const ctx = createMockContext();

    scene.resize(500, 400);

    scene.draw({
      ctx,
      width: 500,
      height: 400,
      time: 100_000,
      deltaTime: 0.016,
      config: DEFAULT_CONFIG,
    });

    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 500, 400);
  });

  it('recreates rain after updating config', () => {
    const scene = createThunderstormScene({ ...DEFAULT_CONFIG, particleCount: 0 }, WIDTH, HEIGHT);

    const ctx = createMockContext();

    scene.updateConfig({
      ...DEFAULT_CONFIG,
      particleCount: 5,
    });

    scene.draw({
      ctx,
      width: WIDTH,
      height: HEIGHT,
      time: 0,
      deltaTime: 0.016,
      config: DEFAULT_CONFIG,
    });

    expect(ctx.stroke).toHaveBeenCalledTimes(5);
  });

  it('does not draw rain when particleCount is zero', () => {
    const scene = createThunderstormScene({ ...DEFAULT_CONFIG, particleCount: 0 }, WIDTH, HEIGHT);

    const ctx = createMockContext();
    const strokeSpy = vi.spyOn(ctx, 'stroke');

    scene.draw({
      ctx,
      width: WIDTH,
      height: HEIGHT,
      time: 0,
      deltaTime: 0.016,
      config: DEFAULT_CONFIG,
    });

    expect(strokeSpy).not.toHaveBeenCalled();
  });
});
