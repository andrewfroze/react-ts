import { describe, expect, it } from 'vitest';

import { createFreezingScene } from '@/shared/ui/weather/WeatherCanvas/scenes/freezingScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createFreezingScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws one ice particle per configured particle', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 3,
    };
    const scene = createFreezingScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.moveTo).toHaveBeenCalledTimes(3);
    expect(context.ctx.lineTo).toHaveBeenCalledTimes(9);
    expect(context.ctx.closePath).toHaveBeenCalledTimes(3);
    expect(context.ctx.fill).toHaveBeenCalledTimes(3);
  });

  it('draws frost using a radial gradient', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.createRadialGradient).toHaveBeenCalledWith(
      WIDTH / 2,
      HEIGHT / 2,
      Math.min(WIDTH, HEIGHT) * 0.25,
      WIDTH / 2,
      HEIGHT / 2,
      Math.max(WIDTH, HEIGHT) * 0.75,
    );
  });

  it('fills the canvas with the frost overlay', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.fillRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
  });

  it('does not draw ice particles when particle count is zero', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 0,
    };
    const scene = createFreezingScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.moveTo).not.toHaveBeenCalled();
    expect(context.ctx.closePath).not.toHaveBeenCalled();

    expect(context.ctx.fillRect).toHaveBeenCalledTimes(1);
  });

  it('updates particles on subsequent frames', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);
    scene.draw({
      ...context,
      deltaTime: 0.1,
    });

    expect(context.ctx.closePath).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount * 2);
  });

  it('recreates particles after resize', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.resize(1024, 768);

    const context = createSceneContext({
      width: 1024,
      height: 768,
    });

    scene.draw(context);

    expect(context.ctx.closePath).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount);
  });

  it('recreates particles when config changes', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const nextConfig = {
      ...DEFAULT_CONFIG,
      particleCount: 5,
      intensity: 1,
    };

    scene.updateConfig(nextConfig);

    const context = createSceneContext({ config: nextConfig });

    scene.draw(context);

    expect(context.ctx.closePath).toHaveBeenCalledTimes(5);
  });

  it('saves and restores canvas state', () => {
    const scene = createFreezingScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
