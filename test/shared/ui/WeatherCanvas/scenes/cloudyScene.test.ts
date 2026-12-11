import { describe, expect, it } from 'vitest';

import { createCloudyScene } from '@/shared/ui/weather/WeatherCanvas/scenes/cloudyScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createCloudyScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createCloudyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws three ellipses for each cloud', () => {
    const scene = createCloudyScene({ ...DEFAULT_CONFIG, intensity: 0 }, WIDTH, HEIGHT);
    const context = createSceneContext({
      config: { ...DEFAULT_CONFIG, intensity: 0 },
    });

    scene.draw(context);

    expect(context.ctx.ellipse).toHaveBeenCalledTimes(15);
    expect(context.ctx.fill).toHaveBeenCalledTimes(5);
  });

  it('draws more clouds when intensity increases', () => {
    const lowIntensityScene = createCloudyScene({ ...DEFAULT_CONFIG, intensity: 0 }, WIDTH, HEIGHT);
    const highIntensityScene = createCloudyScene(
      { ...DEFAULT_CONFIG, intensity: 1 },
      WIDTH,
      HEIGHT,
    );

    const lowContext = createSceneContext();
    const highContext = createSceneContext();

    lowIntensityScene.draw(lowContext);
    highIntensityScene.draw(highContext);

    expect(highContext.ctx.fill).toHaveBeenCalledTimes(12);
    expect(lowContext.ctx.fill).toHaveBeenCalledTimes(5);
  });

  it('updates clouds on subsequent frames', () => {
    const scene = createCloudyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);
    scene.draw({
      ...context,
      deltaTime: 0.1,
    });

    expect(context.ctx.ellipse).toHaveBeenCalled();
  });

  it('recreates clouds after resize', () => {
    const scene = createCloudyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(() => scene.resize(1024, 768)).not.toThrow();

    const context = createSceneContext({
      width: 1024,
      height: 768,
    });

    expect(() => scene.draw(context)).not.toThrow();
  });

  it('recreates clouds when config changes', () => {
    const scene = createCloudyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    scene.updateConfig({
      ...DEFAULT_CONFIG,
      intensity: 1,
    });

    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.fill).toHaveBeenCalledTimes(12);
  });

  it('saves and restores canvas state', () => {
    const scene = createCloudyScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
