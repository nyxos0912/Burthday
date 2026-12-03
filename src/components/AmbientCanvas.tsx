import {useEffect, useRef} from 'react';
import type {ParticleKind} from '../data/poemSteps';

interface AmbientCanvasProps {
  particleType: ParticleKind;
  primaryColor: string;
  secondaryColor: string;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  color: string;
  phase: number;
}

export function AmbientCanvas({
  particleType,
  primaryColor,
  secondaryColor,
}: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isMobile = width < 640;
    const count = reducedMotion ? 16 : isMobile ? 32 : 52;

    const createParticle = (randomY = true): Particle => {
      const useSecondary = Math.random() > 0.65;
      const color = useSecondary ? secondaryColor : primaryColor;
      let speedX = (Math.random() - 0.5) * 0.45;
      let speedY = (Math.random() - 0.5) * 0.45 - 0.15;
      let size = Math.random() * 2.4 + 1;

      if (particleType === 'cyanFeathers') {
        speedY = Math.random() * 0.4 + 0.12;
        speedX = (Math.random() - 0.5) * 0.55;
      } else if (particleType === 'goldenSparks') {
        speedY = -(Math.random() * 0.9 + 0.25);
        speedX = (Math.random() - 0.5) * 0.35;
      } else if (particleType === 'raindrops') {
        speedY = Math.random() * 2.4 + 1.8;
        speedX = -0.2;
        size = Math.random() * 1.5 + 1;
      } else if (particleType === 'starlight') {
        speedX = (Math.random() - 0.5) * 0.12;
        speedY = (Math.random() - 0.5) * 0.12;
        size = Math.random() * 2.2 + 0.6;
      } else if (particleType === 'breeze') {
        speedX = Math.random() * 0.9 + 0.3;
        speedY = (Math.random() - 0.5) * 0.25;
      } else if (particleType === 'hearts' || particleType === 'celebration') {
        speedY = -(Math.random() * 0.7 + 0.2);
      }

      return {
        x: Math.random() * width,
        y: randomY
          ? Math.random() * height
          : speedY >= 0
            ? -12
            : height + 12,
        size,
        speedX,
        speedY,
        opacity: Math.random() * 0.55 + 0.18,
        color,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const particles: Particle[] = Array.from({length: count}, () =>
      createParticle(true),
    );

    let rafId = 0;
    let tick = 0;

    const render = () => {
      tick += 0.02;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.speedX;
          p.y += p.speedY;
        }

        if (
          p.y < -16 ||
          p.y > height + 16 ||
          p.x < -16 ||
          p.x > width + 16
        ) {
          particles[i] = createParticle(false);
        }

        const twinkle =
          particleType === 'starlight' || particleType === 'celebration'
            ? 0.55 + 0.45 * Math.sin(tick * 2 + p.phase)
            : 1;

        ctx.save();
        ctx.globalAlpha = p.opacity * twinkle;
        ctx.fillStyle = p.color;

        if (particleType === 'raindrops') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 1.5, p.y + p.size * 5);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [particleType, primaryColor, secondaryColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
