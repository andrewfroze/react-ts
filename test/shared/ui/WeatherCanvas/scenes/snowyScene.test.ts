import { describe, expect, it } from 'vitest';

import { createSnowyScene } from '@/shared/ui/weather/WeatherCanvas/scenes/snowyScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createSnowyScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws one snowflake per particle', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 4,
    };
    const scene = createSnowyScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.arc).toHaveBeenCalledTimes(4);
    expect(context.ctx.fill).toHaveBeenCalledTimes(4);
  });

  it('draws snowflakes as white circles', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 1,
    };
    const scene = createSnowyScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.fillStyle).toMatch(/^rgba\(255, 255, 255, /);
  });

  it('uses canvas transformations for individual snowflakes', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.translate).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount);
    expect(context.ctx.rotate).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount);
  });

  it('does not draw particles when particle count is zero', () => {
    const config = {
      ...DEFAULT_CONFIG,
      particleCount: 0,
    };
    const scene = createSnowyScene(config, WIDTH, HEIGHT);
    const context = createSceneContext({ config });

    scene.draw(context);

    expect(context.ctx.arc).not.toHaveBeenCalled();
  });

  it('updates particles on subsequent frames', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);
    scene.draw({
      ...context,
      deltaTime: 0.1,
      time: 2000,
    });

    expect(context.ctx.arc).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount * 2);
  });

  it('recreates snowflakes after resize', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.resize(1024, 768);

    const context = createSceneContext({
      width: 1024,
      height: 768,
    });

    scene.draw(context);

    expect(context.ctx.arc).toHaveBeenCalledTimes(DEFAULT_CONFIG.particleCount);
  });

  it('recreates snowflakes when config changes', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const nextConfig = {
      ...DEFAULT_CONFIG,
      particleCount: 6,
    };

    scene.updateConfig(nextConfig);

    const context = createSceneContext({ config: nextConfig });

    scene.draw(context);

    expect(context.ctx.arc).toHaveBeenCalledTimes(6);
  });

  it('saves and restores canvas state', () => {
    const scene = createSnowyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
