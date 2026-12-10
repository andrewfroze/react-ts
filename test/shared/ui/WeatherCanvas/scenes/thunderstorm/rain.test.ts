import { describe, expect, it, vi } from 'vitest';

import { createRain, drawRain } from '@/shared/ui/weather/WeatherCanvas/scenes/thunderstorm/rain';

import { createMockContext, DEFAULT_CONFIG, HEIGHT, WIDTH } from './thunderstormTestUtils';

describe('thunderstorm rain', () => {
  describe('createRain', () => {
    it('creates the configured number of raindrops', () => {
      const rain = createRain(DEFAULT_CONFIG, WIDTH, HEIGHT);

      expect(rain).toHaveLength(DEFAULT_CONFIG.particleCount);
    });

    it('creates no raindrops when particleCount is zero', () => {
      const rain = createRain({ ...DEFAULT_CONFIG, particleCount: 0 }, WIDTH, HEIGHT);

      expect(rain).toHaveLength(0);
    });

    it('creates raindrops within expected bounds', () => {
      const rain = createRain(DEFAULT_CONFIG, WIDTH, HEIGHT);

      rain.forEach((drop) => {
        expect(drop.x).toBeGreaterThanOrEqual(0);
        expect(drop.x).toBeLessThanOrEqual(WIDTH);

        expect(drop.y).toBeGreaterThanOrEqual(0);
        expect(drop.y).toBeLessThanOrEqual(HEIGHT);

        expect(drop.speed).toBeGreaterThanOrEqual(DEFAULT_CONFIG.particleSpeed * 0.7);
        expect(drop.speed).toBeLessThanOrEqual(DEFAULT_CONFIG.particleSpeed * 1.3);

        expect(drop.length).toBeGreaterThanOrEqual(14);
        expect(drop.length).toBeLessThanOrEqual(28);
      });
    });
  });

  describe('drawRain', () => {
    it('draws every raindrop', () => {
      const ctx = createMockContext();
      const rain = [
        { x: 100, y: 100, speed: 100, length: 20 },
        { x: 200, y: 200, speed: 200, length: 25 },
      ];

      drawRain(ctx, rain, 0, WIDTH, HEIGHT);

      expect(ctx.beginPath).toHaveBeenCalledTimes(2);
      expect(ctx.moveTo).toHaveBeenCalledTimes(2);
      expect(ctx.lineTo).toHaveBeenCalledTimes(2);
      expect(ctx.stroke).toHaveBeenCalledTimes(2);
    });

    it('updates raindrop position according to deltaTime', () => {
      const ctx = createMockContext();
      const rain = [{ x: 100, y: 100, speed: 100, length: 20 }];

      drawRain(ctx, rain, 0.5, WIDTH, HEIGHT);

      expect(rain[0].y).toBe(150);
      expect(rain[0].x).toBe(90);
    });

    it('resets a raindrop when it moves below the canvas', () => {
      const ctx = createMockContext();
      const rain = [{ x: 100, y: 790, speed: 100, length: 20 }];

      drawRain(ctx, rain, 0.2, WIDTH, HEIGHT);

      expect(rain[0].y).toBe(-20);
      expect(rain[0].x).toBeGreaterThanOrEqual(0);
      expect(rain[0].x).toBeLessThanOrEqual(WIDTH);
    });

    it('wraps a raindrop horizontally when it moves outside the canvas', () => {
      const ctx = createMockContext();
      const rain = [{ x: 5, y: 100, speed: 100, length: 20 }];

      drawRain(ctx, rain, 1, WIDTH, HEIGHT);

      expect(rain[0].x).toBe(WIDTH);
    });

    it('sets rain drawing styles', () => {
      const ctx = createMockContext();

      drawRain(ctx, [{ x: 100, y: 100, speed: 100, length: 20 }], 0, WIDTH, HEIGHT);

      expect(ctx.strokeStyle).toBe('rgba(170, 195, 230, 0.55)');
      expect(ctx.lineWidth).toBe(1.4);
    });

    it('does not draw anything for an empty rain array', () => {
      const ctx = createMockContext();

      drawRain(ctx, [], 0.016, WIDTH, HEIGHT);

      expect(ctx.beginPath).not.toHaveBeenCalled();
      expect(ctx.stroke).not.toHaveBeenCalled();
    });
  });
});
