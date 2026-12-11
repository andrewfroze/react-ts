import { describe, expect, it, vi } from 'vitest';

import { createClearScene } from '@/shared/ui/weather/WeatherCanvas/scenes/clearScene';
import { DEFAULT_CONFIG, createSceneContext, WIDTH, HEIGHT } from './sceneTestUtils';

describe('createClearScene', () => {
  it('returns the scene renderer interface', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(scene.draw).toBeTypeOf('function');
    expect(scene.resize).toBeTypeOf('function');
    expect(scene.updateConfig).toBeTypeOf('function');
  });

  it('draws sun glow and sun body', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.createRadialGradient).toHaveBeenCalled();
    expect(context.ctx.arc).toHaveBeenCalled();
    expect(context.ctx.fill).toHaveBeenCalled();
    expect(context.ctx.stroke).toHaveBeenCalled();
  });

  it('draws the sun at the expected relative position', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    const expectedX = WIDTH * 0.78;
    const expectedY = HEIGHT * 0.22;

    expect(context.ctx.arc).toHaveBeenCalledWith(
      expectedX,
      expectedY,
      expect.any(Number),
      0,
      Math.PI * 2,
    );
  });

  it('uses animation time when drawing the sun', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();
    const rotateMock = vi.mocked(context.ctx.rotate);

    scene.draw(context);

    const firstRotationCount = rotateMock.mock.calls.length;

    scene.draw({
      ...context,
      time: 5000,
    });

    expect(context.ctx.rotate).toHaveBeenCalledTimes(firstRotationCount + 1);
    expect(context.ctx.createRadialGradient).toHaveBeenCalledTimes(4);
  });

  it('supports resize and config update without throwing', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);

    expect(() => scene.resize()).not.toThrow();
    expect(() => scene.updateConfig()).not.toThrow();
  });

  it('saves and restores canvas state', () => {
    const scene = createClearScene(DEFAULT_CONFIG, WIDTH, HEIGHT);
    const context = createSceneContext();

    scene.draw(context);

    expect(context.ctx.save).toHaveBeenCalled();
    expect(context.ctx.restore).toHaveBeenCalled();
  });
});
