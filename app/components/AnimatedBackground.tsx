'use client';

import { motion } from 'framer-motion';
import { useEffect, useState, useRef, useCallback } from 'react';
import { getCurrentSeason, seasonConfigs } from '@/app/lib/date-utils';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  rotation?: number;
  rotationVelocity?: number;
  color?: string;
  life?: number;
}

interface AnimatedBackgroundProps {
  isDarkMode?: boolean;
  manualSeason?: string;
}

export default function AnimatedBackground({ isDarkMode = true, manualSeason }: AnimatedBackgroundProps) {
  const [mounted, setMounted] = useState(false);
  const [season, setSeason] = useState('spring');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationIdRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    setMounted(true);
    const seasonName = manualSeason || getCurrentSeason(new Date());
    setSeason(seasonName);
  }, [manualSeason]);

  // Canvas drawing functions
  const drawWinterSnow = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, particles: Particle[]) => {
      // Initialize particles if needed
      if (particles.length === 0) {
        for (let i = 0; i < 120; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: Math.random() * 0.5 + 0.3,
            size: Math.random() * 2.5 + 1.5,
            opacity: Math.random() * 0.3 + 0.6,
          });
        }
      }

      // Update and draw particles
      particles.forEach((p, i) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(timeRef.current * 0.01 + i) * 0.2;

        if (p.y > height) {
          p.y = -10;
          p.x = Math.random() * width;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    },
    []
  );

  const drawSpringPetals = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, particles: Particle[]) => {
      const colors = ['#F9A8D4', '#FCA5A5', '#FDE68A', '#86EFAC'];

      if (particles.length === 0) {
        for (let i = 0; i < 40; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: Math.random() * 0.3 + 0.15,
            size: Math.random() * 8 + 6,
            opacity: Math.random() * 0.3 + 0.5,
            rotation: Math.random() * Math.PI * 2,
            rotationVelocity: (Math.random() - 0.5) * 0.02,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
      }

      particles.forEach((p, i) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(timeRef.current * 0.005 + i) * 0.15;
        p.rotation! += p.rotationVelocity!;

        if (p.y > height) {
          p.y = -20;
          p.x = Math.random() * width;
          p.rotation = 0;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation!);
        ctx.fillStyle = `${p.color}${Math.round(p.opacity * 255)
          .toString(16)
          .padStart(2, '0')}`;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
    },
    []
  );

  const drawSummerParticles = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, particles: Particle[]) => {
      if (particles.length === 0) {
        for (let i = 0; i < 60; i++) {
          particles.push({
            x: Math.random() * width,
            y: height + Math.random() * 100,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -Math.random() * 0.4 - 0.1,
            size: 2,
            opacity: Math.random() * 0.3 + 0.3,
            color: Math.random() > 0.5 ? '#FDE68A' : '#FFFFFF',
          });
        }
      }

      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(timeRef.current * 0.002) * 0.1;

        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
          p.opacity = Math.random() * 0.3 + 0.3;
        }

        ctx.fillStyle = `${p.color}${Math.round(p.opacity * 255)
          .toString(16)
          .padStart(2, '0')}`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    },
    []
  );

  const drawAutumnLeaves = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, particles: Particle[]) => {
      const colors = ['#DC2626', '#EA580C', '#D97706', '#92400E'];

      if (particles.length === 0) {
        for (let i = 0; i < 35; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height - height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: Math.random() * 0.4 + 0.2,
            size: Math.random() * 10 + 10,
            opacity: Math.random() * 0.4 + 0.5,
            rotation: Math.random() * Math.PI * 2,
            rotationVelocity: (Math.random() - 0.5) * 0.04,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 0,
          });
        }
      }

      particles.forEach((p, i) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(timeRef.current * 0.003 + i) * 0.3;
        p.rotation! += p.rotationVelocity!;
        p.life! = (p.life! + 1) % 80;

        if (p.life === 0) {
          p.rotationVelocity = (Math.random() - 0.5) * 0.04;
        }

        if (p.y > height) {
          p.y = -30;
          p.x = Math.random() * width;
          p.rotation = 0;
          p.life = 0;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation!);
        ctx.fillStyle = `${p.color}${Math.round(p.opacity * 255)
          .toString(16)
          .padStart(2, '0')}`;

        // Draw leaf shape (irregular polygon)
        ctx.beginPath();
        ctx.moveTo(0, -p.size / 2);
        ctx.quadraticCurveTo(p.size / 3, -p.size / 3, p.size / 2, 0);
        ctx.quadraticCurveTo(p.size / 3, p.size / 3, 0, p.size / 2);
        ctx.quadraticCurveTo(-p.size / 3, p.size / 3, -p.size / 2, 0);
        ctx.quadraticCurveTo(-p.size / 3, -p.size / 3, 0, -p.size / 2);
        ctx.fill();

        ctx.restore();
      });

      // Draw ember particles (rising)
      if (!particles[120]) {
        for (let i = 0; i < 25; i++) {
          particles.push({
            x: Math.random() * width,
            y: height + Math.random() * 50,
            vx: (Math.random() - 0.5) * 0.15,
            vy: -Math.random() * 0.3 - 0.1,
            size: Math.random() * 1.5 + 1.5,
            opacity: 0.8,
            color: Math.random() > 0.5 ? '#FCA5A5' : '#FDBA74',
            life: 0,
          });
        }
      }

      particles.slice(120).forEach((p) => {
        p.y += p.vy;
        p.x += p.vx;
        p.opacity = Math.max(0, p.opacity - 0.01);

        if (p.y < -10 || p.opacity <= 0) {
          p.y = height + Math.random() * 50;
          p.x = Math.random() * width;
          p.opacity = 0.8;
        }

        ctx.fillStyle = `${p.color}${Math.round(p.opacity * 255)
          .toString(16)
          .padStart(2, '0')}`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    },
    []
  );

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      timeRef.current += 1;

      if (season === 'winter') {
        drawWinterSnow(ctx, canvas.width, canvas.height, particlesRef.current);
      } else if (season === 'spring') {
        drawSpringPetals(ctx, canvas.width, canvas.height, particlesRef.current);
      } else if (season === 'summer') {
        drawSummerParticles(ctx, canvas.width, canvas.height, particlesRef.current);
      } else if (season === 'autumn') {
        drawAutumnLeaves(ctx, canvas.width, canvas.height, particlesRef.current);
      }

      animationIdRef.current = requestAnimationFrame(animate);
    };

    animationIdRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationIdRef.current !== null) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [season, drawWinterSnow, drawSpringPetals, drawSummerParticles, drawAutumnLeaves]);

  // Handle canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  // Clear particles on season change
  useEffect(() => {
    particlesRef.current = [];
  }, [season]);

  if (!mounted) return null;

  const config = seasonConfigs[season as keyof typeof seasonConfigs];
  const bgGradient = isDarkMode ? config.bgGradientDark : config.bgGradient;

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Animated background gradient */}
      <motion.div
        key={`bg-${season}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 2 }}
        className="absolute inset-0"
        style={{
          background: bgGradient,
        }}
      />

      {/* Grid pattern overlay */}
      <div
        className={`absolute inset-0 ${isDarkMode ? 'opacity-[0.02]' : 'opacity-[0.03]'}`}
        style={{
          backgroundImage: `
            linear-gradient(${isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'} 1px, transparent 1px),
            linear-gradient(90deg, ${isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'} 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* Animated orbs */}
      {[0, 1, 2, ...(season === 'spring' ? [3] : [])].map((idx) => {
        const colors = [config.orb1, config.orb2, config.orb3, config.orb1];
        const sizes = season === 'spring' ? ['w-[500px]', 'w-[400px]', 'w-[600px]', 'w-[350px]'] : ['w-[500px]', 'w-[400px]', 'w-[600px]'];
        const durations = season === 'winter' ? [35, 32, 38, 0] : season === 'spring' ? [22, 25, 28, 24] : season === 'summer' ? [18, 20, 22, 0] : [28, 30, 32, 0];
        const delays = [0, 2, 4, 6];
        const opacity = season === 'winter' ? 0.25 : season === 'spring' ? 0.3 : season === 'summer' ? 0.35 : 0.28;
        const blur = season === 'winter' ? 140 : season === 'spring' ? 120 : season === 'summer' ? 160 : 130;

        const initialPositions = [
          { x: -100, y: -100 },
          { x: typeof window !== 'undefined' ? window.innerWidth - 200 : 1000, y: 100 },
          { x: typeof window !== 'undefined' ? window.innerWidth / 2 : 500, y: typeof window !== 'undefined' ? window.innerHeight - 300 : 500 },
          { x: typeof window !== 'undefined' ? window.innerWidth - 300 : 800, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 400 },
        ];

        return (
          <motion.div
            key={`orb-${season}-${idx}`}
            className={`absolute rounded-full ${sizes[idx]}`}
            style={{
              background: `radial-gradient(circle, ${colors[idx]}, transparent 70%)`,
              filter: `blur(${blur}px)`,
            }}
            initial={{
              x: initialPositions[idx].x,
              y: initialPositions[idx].y,
              opacity: 0,
              scale: 0.8,
            }}
            animate={{
              x: [
                initialPositions[idx].x,
                initialPositions[idx].x + (Math.random() * 200 - 100),
                initialPositions[idx].x + (Math.random() * 200 - 100),
                initialPositions[idx].x,
              ],
              y: [
                initialPositions[idx].y,
                initialPositions[idx].y + (Math.random() * 200 - 100),
                initialPositions[idx].y + (Math.random() * 200 - 100),
                initialPositions[idx].y,
              ],
              opacity: [0, opacity, opacity, opacity],
              scale: [0.8, 1, 0.9, 1],
            }}
            transition={{
              duration: durations[idx],
              repeat: Infinity,
              ease: 'easeInOut',
              delay: delays[idx],
            }}
          />
        );
      })}

      {/* Canvas for particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Summer-specific: Sun rays SVG */}
      {season === 'summer' && (
        <svg
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          viewBox="0 0 1920 1080"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`ray-${i}`}
              x1="960"
              y1="0"
              x2={960 + Math.cos((i / 12) * Math.PI * 2 - Math.PI / 2) * 600}
              y2={Math.sin((i / 12) * Math.PI * 2 - Math.PI / 2) * 600}
              stroke="#FDE68A"
              strokeWidth="60"
            />
          ))}
        </svg>
      )}

      {/* Winter-specific: Ice crystal grid */}
      {season === 'winter' && (
        <svg
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern id="hexGrid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M10,0 L20,5.77 L20,17.32 L10,23.09 L0,17.32 L0,5.77 Z" fill="none" stroke="#BAE6FD" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexGrid)" />
        </svg>
      )}

      {/* Spring-specific: Vine border */}
      {season === 'spring' && (
        <svg className="absolute bottom-0 left-0 right-0 pointer-events-none opacity-[0.06]" height="80" viewBox="0 0 1920 80" preserveAspectRatio="none">
          <path d="M0,60 Q80,40 160,60 T320,60 T480,60 T640,60 T800,60 T960,60 T1120,60 T1280,60 T1440,60 T1600,60 T1760,60 T1920,60" stroke="#86EFAC" strokeWidth="2" fill="none" />
        </svg>
      )}

      {/* Gradient overlay for depth */}
      <motion.div
        key={`overlay-${season}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 2 }}
        className={`absolute inset-0 pointer-events-none transition-all ${
          isDarkMode
            ? 'bg-gradient-to-t from-slate-950/40 via-transparent to-slate-950/30'
            : season === 'winter'
              ? 'bg-gradient-to-t from-blue-50/30 via-transparent to-blue-50/20'
              : season === 'spring'
                ? 'bg-gradient-to-t from-green-50/25 via-transparent to-green-50/15'
                : season === 'summer'
                  ? 'bg-gradient-to-t from-yellow-50/35 via-transparent to-yellow-50/20'
                  : 'bg-gradient-to-t from-orange-50/30 via-transparent to-orange-50/20'
        }`}
      />

      {/* Heat shimmer effect for summer */}
      {season === 'summer' && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background: 'linear-gradient(0deg, rgba(253, 230, 138, 0.05) 0%, transparent 50%, rgba(253, 230, 138, 0.05) 100%)',
            backdropFilter: 'blur(0.5px)',
          }}
        />
      )}
    </div>
  );
}
