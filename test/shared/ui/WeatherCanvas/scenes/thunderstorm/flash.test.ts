import { describe, expect, it } from 'vitest';

import {
  createThunderstormState,
  drawThunderstormFlash,
} from '@/shared/ui/weather/WeatherCanvas/scenes/thunderstorm/flash';

import { createMockContext, HEIGHT, WIDTH } from './thunderstormTestUtils';

describe('thunderstorm flash', () => {
  it('creates the initial thunderstorm state', () => {
    const state = createThunderstormState();

    expect(state.lightning).toBeNull();
    expect(state.flashUntil).toBe(0);
    expect(state.nextStrike).toBeGreaterThanOrEqual(3000);
    expect(state.nextStrike).toBeLessThanOrEqual(7000);
  });

  it('does not create lightning before the next strike', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    drawThunderstormFlash(ctx, state, 0, WIDTH, HEIGHT);

    expect(state.lightning).toBeNull();
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });

  it('creates lightning when the strike time is reached', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    state.nextStrike = 100;

    drawThunderstormFlash(ctx, state, 100, WIDTH, HEIGHT);

    expect(state.lightning).not.toBeNull();
    expect(state.flashUntil).toBe(280);
    expect(state.nextStrike).toBeGreaterThan(100);
  });

  it('draws a flash while it is active', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    state.nextStrike = 100;

    drawThunderstormFlash(ctx, state, 100, WIDTH, HEIGHT);

    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, WIDTH, HEIGHT);
    expect(ctx.fillStyle).toContain('rgba(210, 225, 255,');
  });

  it('draws lightning during an active flash', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    state.nextStrike = 100;

    drawThunderstormFlash(ctx, state, 100, WIDTH, HEIGHT);

    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.moveTo).toHaveBeenCalled();
    expect(ctx.lineTo).toHaveBeenCalled();
    expect(ctx.stroke).toHaveBeenCalled();
  });

  it('clears lightning after the flash duration expires', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    state.nextStrike = 100;

    drawThunderstormFlash(ctx, state, 100, WIDTH, HEIGHT);

    expect(state.lightning).not.toBeNull();

    drawThunderstormFlash(ctx, state, 280, WIDTH, HEIGHT);

    expect(state.lightning).toBeNull();
  });

  it('does not draw a flash after its duration expires', () => {
    const state = createThunderstormState();
    const ctx = createMockContext();

    state.nextStrike = 100;

    drawThunderstormFlash(ctx, state, 100, WIDTH, HEIGHT);

    const fillRectSpy = vi.spyOn(ctx, 'fillRect');
    fillRectSpy.mockClear();

    drawThunderstormFlash(ctx, state, 280, WIDTH, HEIGHT);

    expect(ctx.fillRect).not.toHaveBeenCalled();
  });
});
