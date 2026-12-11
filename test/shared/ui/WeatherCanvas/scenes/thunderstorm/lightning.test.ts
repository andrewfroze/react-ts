import { describe, expect, it } from 'vitest';

import {
  createLightning,
  drawLightning,
} from '../../../../../../src/shared/ui/weather/WeatherCanvas/scenes/thunderstorm/lightning';

import { createMockContext, HEIGHT, WIDTH } from './thunderstormTestUtils';

describe('thunderstorm lightning', () => {
  describe('createLightning', () => {
    it('creates lightning points starting at the top of the canvas', () => {
      const lightning = createLightning(WIDTH, HEIGHT);

      expect(lightning.points.length).toBeGreaterThan(1);
      expect(lightning.points[0].y).toBe(0);
    });

    it('creates lightning within the expected horizontal starting range', () => {
      const lightning = createLightning(WIDTH, HEIGHT);
      const firstPoint = lightning.points[0];

      expect(firstPoint.x).toBeGreaterThanOrEqual(WIDTH * 0.2);
      expect(firstPoint.x).toBeLessThanOrEqual(WIDTH * 0.8);
    });

    it('creates points extending through the upper part of the canvas', () => {
      const lightning = createLightning(WIDTH, HEIGHT);
      const lastPoint = lightning.points.at(-1);

      expect(lastPoint).toBeDefined();
      expect(lastPoint!.y).toBeGreaterThanOrEqual(HEIGHT * 0.65);
    });

    it('creates lightning with opacity within the expected range', () => {
      const lightning = createLightning(WIDTH, HEIGHT);

      expect(lightning.opacity).toBeGreaterThanOrEqual(0.7);
      expect(lightning.opacity).toBeLessThanOrEqual(1);
    });
  });

  describe('drawLightning', () => {
    it('sets lightning drawing styles', () => {
      const ctx = createMockContext();

      drawLightning(
        ctx,
        {
          points: [
            { x: 100, y: 0 },
            { x: 120, y: 100 },
            { x: 90, y: 200 },
            { x: 130, y: 300 },
          ],
          opacity: 0.8,
        },
        WIDTH,
        HEIGHT,
      );

      expect(ctx.strokeStyle).toBe('rgba(225, 235, 255, 0.8)');
      expect(ctx.lineWidth).toBe(3);
      expect(ctx.shadowColor).toBe('#A9C8FF');
      expect(ctx.shadowBlur).toBe(20);
    });

    it('draws the main lightning path', () => {
      const ctx = createMockContext();
      const points = [
        { x: 100, y: 0 },
        { x: 120, y: 100 },
        { x: 90, y: 200 },
      ];

      drawLightning(ctx, { points, opacity: 1 }, WIDTH, HEIGHT);

      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.moveTo).toHaveBeenCalledWith(100, 0);
      expect(ctx.lineTo).toHaveBeenCalledTimes(2);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
    });

    it('draws a branch when there are more than three points', () => {
      const ctx = createMockContext();
      const points = [
        { x: 100, y: 0 },
        { x: 120, y: 100 },
        { x: 90, y: 200 },
        { x: 130, y: 300 },
      ];

      drawLightning(ctx, { points, opacity: 1 }, WIDTH, HEIGHT);

      expect(ctx.beginPath).toHaveBeenCalledTimes(2);
      expect(ctx.stroke).toHaveBeenCalledTimes(2);

      // Точка ветвления — элемент с индексом floor(4 / 2) = 2.
      expect(ctx.moveTo).toHaveBeenLastCalledWith(90, 200);
      expect(ctx.lineTo).toHaveBeenLastCalledWith(90 + WIDTH * 0.08, 200 + HEIGHT * 0.1);
    });

    it('does not draw a branch when there are three or fewer points', () => {
      const ctx = createMockContext();
      const points = [
        { x: 100, y: 0 },
        { x: 120, y: 100 },
        { x: 90, y: 200 },
      ];

      drawLightning(ctx, { points, opacity: 1 }, WIDTH, HEIGHT);

      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
    });

    it('restores canvas context after drawing', () => {
      const ctx = createMockContext();

      drawLightning(
        ctx,
        {
          points: [
            { x: 100, y: 0 },
            { x: 120, y: 100 },
          ],
          opacity: 0.9,
        },
        WIDTH,
        HEIGHT,
      );

      expect(ctx.save).toHaveBeenCalledTimes(1);
      expect(ctx.restore).toHaveBeenCalledTimes(1);
    });
  });
});
