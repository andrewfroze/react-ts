import { useEffect, useRef, type ComponentPropsWithoutRef, type RefObject } from 'react';

import { createWeatherEngine } from './weatherEngine';
import type { WeatherEngineController } from './weatherEngine';
import './weatherCanvas.css';
import { getWeatherScene } from './weatherResolver';

type WeatherCanvasProps = ComponentPropsWithoutRef<'canvas'> & {
  weatherCode: number;
};

export function WeatherCanvas({ className, weatherCode, ...props }: WeatherCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<WeatherEngineController | null>(null);

  useEffect(() => {
    const cleanup = initCanvas(canvasRef.current, engineRef, weatherCode);
    return cleanup;
  }, [weatherCode]);

  useEffect(() => {
    engineRef.current?.setWeatherCode(weatherCode);
  }, [weatherCode]);

  return (
    getWeatherScene(weatherCode) && (
      <canvas
        ref={canvasRef}
        className={className ? `shared-weather-canvas ${className}` : 'shared-weather-canvas'}
        {...props}
      />
    )
  );
}

function initCanvas(
  canvas: HTMLCanvasElement | null,
  engineRef: RefObject<WeatherEngineController | null>,
  weatherCode: number,
): (() => void) | undefined {
  if (canvas === null) return undefined;
  const ctx = canvas.getContext('2d');
  if (!ctx) return undefined;
  let animationFrameId = 0;
  let previousTime = 0;
  let destroyed = false;
  const engine = createWeatherEngine(ctx, canvas.width, canvas.height, weatherCode);
  if (!engine) return undefined;
  engineRef.current = engine;
  function resizeCanvas(): void {
    const rect = canvas!.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (rect.width <= 0 || rect.height <= 0) return;
    canvas!.width = Math.round(rect.width * dpr);
    canvas!.height = Math.round(rect.height * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    engine!.resize(rect.width, rect.height);
  }
  function animate(timestamp: number): void {
    if (destroyed) return;
    const deltaTime = previousTime ? Math.min((timestamp - previousTime) / 1000, 0.05) : 0;
    previousTime = timestamp;
    engine!.draw(deltaTime);
    animationFrameId = requestAnimationFrame(animate);
  }
  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(canvas);
  resizeCanvas();
  animationFrameId = requestAnimationFrame(animate);
  return () => {
    destroyed = true;
    cancelAnimationFrame(animationFrameId);
    resizeObserver.disconnect();
    engine.destroy();
  };
}
