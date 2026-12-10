import { random } from '../../utils/random';

import { createLightning, drawLightning } from './lightning';
import type { ThunderstormState } from './types';

const LIGHTNING_INTERVAL_MIN = 3000;
const LIGHTNING_INTERVAL_MAX = 7000;

const FLASH_DURATION = 180;
const FLASH_COLOR = '210, 225, 255';
const FLASH_OPACITY = 0.18;

export function createThunderstormState(): ThunderstormState {
  return {
    lightning: null,
    nextStrike: random(LIGHTNING_INTERVAL_MIN, LIGHTNING_INTERVAL_MAX),
    flashUntil: 0,
  };
}

function updateLightning(
  state: ThunderstormState,
  time: number,
  width: number,
  height: number,
): void {
  if (time < state.nextStrike) return;

  state.lightning = createLightning(width, height);
  state.flashUntil = time + FLASH_DURATION;
  state.nextStrike = time + random(LIGHTNING_INTERVAL_MIN, LIGHTNING_INTERVAL_MAX);
}

function drawFlash(
  ctx: CanvasRenderingContext2D,
  state: ThunderstormState,
  time: number,
  width: number,
  height: number,
): void {
  if (time >= state.flashUntil) {
    state.lightning = null;
    return;
  }

  const progress = (state.flashUntil - time) / FLASH_DURATION;

  ctx.fillStyle = `rgba(${FLASH_COLOR}, ${progress * FLASH_OPACITY})`;
  ctx.fillRect(0, 0, width, height);

  if (state.lightning) {
    drawLightning(ctx, state.lightning, width, height);
  }
}

export function drawThunderstormFlash(
  ctx: CanvasRenderingContext2D,
  state: ThunderstormState,
  time: number,
  width: number,
  height: number,
): void {
  updateLightning(state, time, width, height);
  drawFlash(ctx, state, time, width, height);
}
