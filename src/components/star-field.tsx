"use client";

import { useEffect, useRef } from "react";
import { LIGHT_SPEED_DURATION, LIGHT_SPEED_EVENT } from "@/lib/light-speed";

const STAR_COUNT = 600;
const STAR_RADIUS = 0.17;
const SPREAD = 300;
const FAR = 200;
const NEAR = 0.5;

// Speeds are in units per 1/60 of a second
const CRUISE_SPEED = 0.2;
const MAX_SPEED = 7;
const ACCELERATION = 0.06;
const SLOWDOWN = 0.05;
const STRETCH = 0.1;
const SHRINK = 0.15;
const MAX_LENGTH = 12;

const randomOffset = () => Math.random() * 2 * SPREAD - SPREAD;

/** Stars flying towards the viewer, behind every page. */
export function StarField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: randomOffset(),
      y: randomOffset(),
      depth: NEAR + Math.random() * (FAR - NEAR),
    }));

    let width = 0;
    let height = 0;
    let speed = CRUISE_SPEED;
    let length = STAR_RADIUS;
    let lightSpeedUntil = 0;
    let lastTime = 0;
    let frame = 0;

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const focal = height / 2;

      for (const { x, y, depth } of stars) {
        const front = Math.max(depth - length, NEAR);
        const back = depth + length;
        const frontX = width / 2 + (x * focal) / front;
        const frontY = height / 2 + (y * focal) / front;
        const backX = width / 2 + (x * focal) / back;
        const backY = height / 2 + (y * focal) / back;
        if (backX < 0 || backX > width || backY < 0 || backY > height) continue;

        context.globalAlpha = 1 - (depth / FAR) * 0.6;
        context.lineWidth = Math.max((2 * STAR_RADIUS * focal) / depth, 1.25);
        context.beginPath();
        context.moveTo(backX, backY);
        // A line with no length draws nothing, even with round ends
        context.lineTo(frontX + 0.01, frontY);
        context.stroke();
      }
    };

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      // Resizing a canvas resets its settings
      context.scale(scale, scale);
      context.strokeStyle = "white";
      context.lineCap = "round";
      draw();
    };

    const animate = (time: number) => {
      // The same speed on every screen, with no jump after a background tab
      const step = Math.min((time - lastTime) / (1000 / 60), 3);
      lastTime = time;

      if (time < lightSpeedUntil) {
        speed = Math.min(speed + ACCELERATION * step, MAX_SPEED);
        length = Math.min(length + STRETCH * step, MAX_LENGTH);
      } else {
        speed = Math.max(speed - SLOWDOWN * step, CRUISE_SPEED);
        length = Math.max(length - SHRINK * step, STAR_RADIUS);
      }

      for (const star of stars) {
        star.depth -= speed * step;
        if (star.depth < NEAR) {
          star.x = randomOffset();
          star.y = randomOffset();
          star.depth += FAR - NEAR;
        }
      }

      draw();
      frame = requestAnimationFrame(animate);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion.matches) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    };

    const engage = () => {
      lightSpeedUntil = performance.now() + LIGHT_SPEED_DURATION;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener(LIGHT_SPEED_EVENT, engage);
    reducedMotion.addEventListener("change", start);
    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener(LIGHT_SPEED_EVENT, engage);
      reducedMotion.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 -z-10 h-full w-full"
    />
  );
}
