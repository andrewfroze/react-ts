import { StrictMode } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { WeatherCanvas } from '@/shared/ui/weather/WeatherCanvas/WeatherCanvas';

import type { WeatherEngineController } from '@/shared/ui/weather/WeatherCanvas/weatherEngine';

const mocks = vi.hoisted(() => ({
  createWeatherEngine: vi.fn(),
}));

vi.mock('@/shared/ui/weather/WeatherCanvas/weatherEngine', () => ({
  createWeatherEngine: mocks.createWeatherEngine,
}));

class ResizeObserverMock {
  callback: ResizeObserverCallback;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

function createEngineMock(): WeatherEngineController {
  return {
    setWeatherCode: vi.fn(),
    resize: vi.fn(),
    draw: vi.fn(),
    destroy: vi.fn(),
  };
}

describe('WeatherCanvas', () => {
  let engine: WeatherEngineController;
  let observerInstances: ResizeObserverMock[];

  beforeEach(() => {
    vi.clearAllMocks();

    engine = createEngineMock();
    observerInstances = [];

    mocks.createWeatherEngine.mockReturnValue(engine);

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
    } as unknown as CanvasRenderingContext2D);

    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 800,
      height: 600,
      top: 0,
      left: 0,
      right: 800,
      bottom: 600,
      x: 0,
      y: 0,
      toJSON: vi.fn(),
    });

    vi.stubGlobal(
      'ResizeObserver',
      class extends ResizeObserverMock {
        constructor(callback: ResizeObserverCallback) {
          super(callback);
          observerInstances.push(this);
        }
      },
    );

    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 1),
    );
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.stubGlobal('devicePixelRatio', 1);
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders canvas for a supported weather code', () => {
    render(<WeatherCanvas weatherCode={0} />);

    expect(document.querySelector('canvas')).toBeInTheDocument();
  });

  it('does not render canvas for an unsupported weather code', () => {
    render(<WeatherCanvas weatherCode={999} />);

    expect(document.querySelector('canvas')).not.toBeInTheDocument();
    expect(mocks.createWeatherEngine).not.toHaveBeenCalled();
  });

  it('applies the default CSS class', () => {
    render(<WeatherCanvas weatherCode={0} />);

    expect(document.querySelector('canvas')).toHaveClass('shared-weather-canvas');
  });

  it('appends a custom CSS class', () => {
    render(<WeatherCanvas weatherCode={0} className="custom-canvas" />);

    expect(document.querySelector('canvas')).toHaveClass('shared-weather-canvas', 'custom-canvas');
  });

  it('forwards native canvas props', () => {
    render(
      <WeatherCanvas weatherCode={0} aria-label="Current weather" data-testid="weather-canvas" />,
    );

    expect(screen.getByTestId('weather-canvas')).toHaveAttribute('aria-label', 'Current weather');
  });

  it('initializes engine with canvas context and dimensions', () => {
    render(<WeatherCanvas weatherCode={51} />);

    expect(mocks.createWeatherEngine).toHaveBeenCalledWith(expect.anything(), 300, 150, 51);
  });

  it('starts observing canvas size', () => {
    render(<WeatherCanvas weatherCode={0} />);

    expect(observerInstances).toHaveLength(1);
    expect(observerInstances[0].observe).toHaveBeenCalledWith(document.querySelector('canvas'));
  });

  it('starts an animation frame', () => {
    render(<WeatherCanvas weatherCode={0} />);

    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);
  });

  it('destroys engine and disconnects observer on unmount', () => {
    const { unmount } = render(<WeatherCanvas weatherCode={0} />);

    unmount();

    expect(engine.destroy).toHaveBeenCalledTimes(1);
    expect(observerInstances[0].disconnect).toHaveBeenCalledTimes(1);
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
  });

  it('reinitializes engine when weather code changes', () => {
    const secondEngine = createEngineMock();
    mocks.createWeatherEngine.mockReturnValueOnce(engine).mockReturnValueOnce(secondEngine);

    const { rerender } = render(<WeatherCanvas weatherCode={0} />);

    rerender(<WeatherCanvas weatherCode={2} />);

    expect(engine.destroy).toHaveBeenCalledTimes(1);
    expect(mocks.createWeatherEngine).toHaveBeenCalledTimes(2);
    expect(secondEngine.destroy).not.toHaveBeenCalled();
  });

  it('does not initialize engine when canvas context is unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    render(<WeatherCanvas weatherCode={0} />);

    expect(mocks.createWeatherEngine).not.toHaveBeenCalled();
  });

  it('cleans up correctly when mounted in StrictMode', () => {
    const { unmount } = render(
      <StrictMode>
        <WeatherCanvas weatherCode={0} />
      </StrictMode>,
    );

    expect(mocks.createWeatherEngine).toHaveBeenCalled();

    unmount();

    expect(engine.destroy).toHaveBeenCalled();
    expect(observerInstances.every((observer) => observer.disconnect.mock.calls.length > 0)).toBe(
      true,
    );
  });
});
