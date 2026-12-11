import { vi } from 'vitest';

export function createCanvasContextMock() {
  const gradient = {
    addColorStop: vi.fn(),
  };

  const ctx = {
    canvas: document.createElement('canvas'),

    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),

    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),

    fill: vi.fn(),
    stroke: vi.fn(),

    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    setTransform: vi.fn(),

    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),

    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',

    globalAlpha: 1,
    shadowBlur: 0,
    shadowColor: '',
  };

  return ctx as unknown as CanvasRenderingContext2D;
}

export function mockCanvasContext(ctx = createCanvasContextMock()): CanvasRenderingContext2D {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  );

  return ctx;
}
