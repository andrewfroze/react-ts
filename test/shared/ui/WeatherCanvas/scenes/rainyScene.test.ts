import { describe, expect, it } from 'vitest';

import { createRainyScene } from '@/shared/ui/weather/WeatherCanvas/scenes/rainyScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createRainyScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws one rain streak per particle', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 3,
    };
    const scene = createRainyScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.beginPath).toHaveBeenCalledTimes(3);
    expect(context.ctx.moveTo).toHaveBeenCalledTimes(3);
    expect(context.ctx.lineTo).toHaveBeenCalledTimes(3);
    expect(context.ctx.stroke).toHaveBeenCalledTimes(3);
  });

  it('uses the expected rain stroke style', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.strokeStyle).toBe('rgba(174, 210, 255, 0.55)');
    expect(context.ctx.lineWidth).toBe(1.2);
    expect(context.ctx.lineCap).toBe('round');
  });

  it('does not draw particles when particle count is zero', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 0,
    };
    const scene = createRainyScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.stroke).not.toHaveBeenCalled();
    expect(context.ctx.lineTo).not.toHaveBeenCalled();
  });

  it('updates particles on subsequent frames', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);
    scene.draw({
      ...context,
      deltaTime: 0.1,
    });

    expect(context.ctx.stroke).toHaveBeenCalledTimes(6);
  });

  it('recreates particles after resize', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.resize(1024, 768);

    const context = createSceneContext({
      width: 1024,
      height: 768,
    });

    scene.draw(context);

    expect(context.ctx.stroke).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount);
  });

  it('recreates particles when config changes', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    const nextConfig = {
      ...DEFAULT_CONFIG,
      particleCount: 7,
    };

    scene.updateConfig(nextConfig);

    const context = createSceneContext({
      config: nextConfig,
    });

    scene.draw(context);

    expect(context.ctx.stroke).toHaveBeenCalledTimes(7);
  });

  it('saves and restores canvas state', () => {
    const scene = createRainyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
