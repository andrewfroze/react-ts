import { describe, expect, it } from 'vitest';

import { createFoggyScene } from '@/shared/ui/weather/WeatherCanvas/scenes/foggyScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createFoggyScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws seven fog layers', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.createLinearGradient).toHaveBeenCalledTimes(7);
    expect(context.ctx.fillRect).toHaveBeenCalledTimes(7);
  });

  it('creates a horizontal gradient for each fog layer', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.createLinearGradient).toHaveBeenCalledWith(
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
      expect.any(Number),
    );
  });

  it('adds transparent edges and a visible center to each gradient', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    const gradient = context.ctx.createLinearGradient(0, 0, 100, 0);

    expect(gradient.addColorStop).toHaveBeenCalledTimes(21);
    expect(gradient.addColorStop).toHaveBeenCalledWith(0, 'rgba(220, 230, 240, 0)');
    expect(gradient.addColorStop).toHaveBeenCalledWith(1, 'rgba(220, 230, 240, 0)');
  });

  it('updates fog layers on subsequent frames', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);
    scene.draw({
      ...context,
      deltaTime: 0.1,
    });

    expect(context.ctx.fillRect).toHaveBeenCalledTimes(14);
  });

  it('recreates fog layers after resize', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.resize(1024, 768);

    const context = createSceneContext({
      width: 1024,
      height: 768,
    });

    scene.draw(context);

    expect(context.ctx.fillRect).toHaveBeenCalledTimes(7);
  });

  it('recreates fog layers when config changes', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.updateConfig({
      ...DEFAULT_CONFIG,
      intensity: 1,
      cloudSpeed: 20,
    });

    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.fillRect).toHaveBeenCalledTimes(7);
  });

  it('saves and restores canvas state', () => {
    const scene = createFoggyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
