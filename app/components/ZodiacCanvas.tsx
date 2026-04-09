'use client';

import { useEffect, useRef, useMemo, useCallback } from 'react';
import { X } from 'lucide-react';

interface ZodiacSign {
  sign: string;
  symbol: string;
  dates: string;
  hue: number;
  stars: { x: number; y: number; r: number }[];
  lines: [number, number][];
}

interface ZodiacCanvasProps {
  month: number;
  isDarkMode: boolean;
  uploadedImage?: string | null;
  onRemoveUpload?: () => void;
}

function normalizeStars(stars: { x: number; y: number; r: number }[]) {
  const minY = Math.min(...stars.map((s) => s.y));
  const maxY = Math.max(...stars.map((s) => s.y));
  const minX = Math.min(...stars.map((s) => s.x));
  const maxX = Math.max(...stars.map((s) => s.x));
  const targetMinY = 0.15, targetMaxY = 0.85;
  const targetMinX = 0.15, targetMaxX = 0.85;
  return stars.map((s) => ({
    ...s,
    x: targetMinX + ((s.x - minX) / (maxX - minX || 1)) * (targetMaxX - targetMinX),
    y: targetMinY + ((s.y - minY) / (maxY - minY || 1)) * (targetMaxY - targetMinY),
  }));
}

const ZODIAC: Record<number, ZodiacSign> = {
  1: {
    sign: 'Capricorn', symbol: '♑', dates: 'Dec 22 – Jan 19', hue: 200,
    stars: [
      { x: 0.25, y: 0.2, r: 3.2 }, { x: 0.35, y: 0.35, r: 2.8 }, { x: 0.45, y: 0.3, r: 2.4 },
      { x: 0.55, y: 0.4, r: 3.0 }, { x: 0.65, y: 0.35, r: 2.6 }, { x: 0.5, y: 0.55, r: 2.5 },
      { x: 0.4, y: 0.65, r: 2.3 }, { x: 0.6, y: 0.65, r: 2.7 }, { x: 0.35, y: 0.75, r: 2.2 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[5,7],[6,8]],
  },
  2: {
    sign: 'Aquarius', symbol: '♒', dates: 'Jan 20 – Feb 18', hue: 210,
    stars: [
      { x: 0.3, y: 0.15, r: 2.9 }, { x: 0.45, y: 0.2, r: 3.1 }, { x: 0.6, y: 0.18, r: 2.7 },
      { x: 0.35, y: 0.35, r: 2.5 }, { x: 0.5, y: 0.4, r: 2.8 }, { x: 0.65, y: 0.38, r: 2.6 },
      { x: 0.4, y: 0.55, r: 2.4 }, { x: 0.55, y: 0.6, r: 2.3 }, { x: 0.7, y: 0.55, r: 2.5 },
      { x: 0.45, y: 0.75, r: 2.6 },
    ],
    lines: [[0,1],[1,2],[0,3],[1,4],[2,5],[3,6],[4,7],[5,8],[6,9],[7,9]],
  },
  3: {
    sign: 'Pisces', symbol: '♓', dates: 'Feb 19 – Mar 20', hue: 195,
    stars: [
      { x: 0.2, y: 0.25, r: 2.8 }, { x: 0.4, y: 0.2, r: 2.6 }, { x: 0.6, y: 0.3, r: 3.0 },
      { x: 0.75, y: 0.25, r: 2.5 }, { x: 0.3, y: 0.45, r: 2.4 }, { x: 0.5, y: 0.5, r: 2.9 },
      { x: 0.7, y: 0.5, r: 2.7 }, { x: 0.25, y: 0.65, r: 2.3 }, { x: 0.45, y: 0.7, r: 2.5 },
      { x: 0.65, y: 0.68, r: 2.4 },
    ],
    lines: [[0,1],[1,2],[2,3],[0,4],[4,5],[5,6],[6,3],[4,7],[7,8],[8,9],[9,6]],
  },
  4: {
    sign: 'Aries', symbol: '♈', dates: 'Mar 21 – Apr 19', hue: 15,
    stars: [
      { x: 0.25, y: 0.2, r: 3.1 }, { x: 0.4, y: 0.25, r: 2.7 }, { x: 0.55, y: 0.22, r: 2.9 },
      { x: 0.7, y: 0.3, r: 2.6 }, { x: 0.35, y: 0.42, r: 2.5 }, { x: 0.5, y: 0.48, r: 2.8 },
      { x: 0.65, y: 0.45, r: 2.4 }, { x: 0.3, y: 0.65, r: 2.3 }, { x: 0.55, y: 0.7, r: 2.6 },
    ],
    lines: [[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,3],[4,7],[7,8],[8,5]],
  },
  5: {
    sign: 'Taurus', symbol: '♉', dates: 'Apr 20 – May 20', hue: 35,
    stars: [
      { x: 0.2, y: 0.15, r: 2.9 }, { x: 0.35, y: 0.18, r: 3.2 }, { x: 0.5, y: 0.2, r: 2.8 },
      { x: 0.65, y: 0.25, r: 2.6 }, { x: 0.78, y: 0.3, r: 2.5 }, { x: 0.3, y: 0.38, r: 2.7 },
      { x: 0.45, y: 0.42, r: 2.4 }, { x: 0.6, y: 0.4, r: 2.9 }, { x: 0.35, y: 0.58, r: 2.5 },
      { x: 0.55, y: 0.6, r: 2.6 }, { x: 0.7, y: 0.62, r: 2.3 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,4],[5,8],[8,9],[9,10],[10,7]],
  },
  6: {
    sign: 'Gemini', symbol: '♊', dates: 'May 21 – Jun 20', hue: 55,
    stars: [
      { x: 0.25, y: 0.15, r: 3.0 }, { x: 0.4, y: 0.18, r: 2.9 }, { x: 0.25, y: 0.35, r: 2.7 },
      { x: 0.4, y: 0.38, r: 2.6 }, { x: 0.25, y: 0.55, r: 2.8 }, { x: 0.4, y: 0.58, r: 2.5 },
      { x: 0.55, y: 0.2, r: 2.9 }, { x: 0.7, y: 0.22, r: 3.1 }, { x: 0.55, y: 0.38, r: 2.7 },
      { x: 0.7, y: 0.4, r: 2.8 }, { x: 0.55, y: 0.58, r: 2.6 }, { x: 0.7, y: 0.6, r: 2.4 },
    ],
    lines: [[0,2],[2,4],[1,3],[3,5],[0,1],[6,8],[8,10],[7,9],[9,11],[6,7],[2,3],[4,5]],
  },
  7: {
    sign: 'Cancer', symbol: '♋', dates: 'Jun 21 – Jul 22', hue: 45,
    stars: [
      { x: 0.3, y: 0.2, r: 2.8 }, { x: 0.45, y: 0.25, r: 2.6 }, { x: 0.6, y: 0.22, r: 3.0 },
      { x: 0.35, y: 0.4, r: 2.9 }, { x: 0.5, y: 0.45, r: 2.7 }, { x: 0.65, y: 0.42, r: 2.5 },
      { x: 0.3, y: 0.6, r: 2.4 }, { x: 0.45, y: 0.65, r: 2.8 }, { x: 0.6, y: 0.62, r: 2.6 },
      { x: 0.5, y: 0.75, r: 2.3 },
    ],
    lines: [[0,1],[1,2],[0,3],[3,4],[4,5],[5,2],[3,6],[6,7],[7,8],[8,5],[7,9]],
  },
  8: {
    sign: 'Leo', symbol: '♌', dates: 'Jul 23 – Aug 22', hue: 40,
    stars: [
      { x: 0.2, y: 0.15, r: 3.1 }, { x: 0.35, y: 0.2, r: 2.9 }, { x: 0.5, y: 0.18, r: 2.8 },
      { x: 0.65, y: 0.22, r: 2.6 }, { x: 0.78, y: 0.25, r: 2.7 }, { x: 0.3, y: 0.35, r: 2.5 },
      { x: 0.45, y: 0.38, r: 3.0 }, { x: 0.6, y: 0.36, r: 2.8 }, { x: 0.35, y: 0.52, r: 2.6 },
      { x: 0.5, y: 0.55, r: 2.7 }, { x: 0.65, y: 0.53, r: 2.4 }, { x: 0.45, y: 0.68, r: 2.5 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,4],[5,8],[8,9],[9,10],[10,7],[9,11]],
  },
  9: {
    sign: 'Virgo', symbol: '♍', dates: 'Aug 23 – Sep 22', hue: 120,
    stars: [
      { x: 0.25, y: 0.1, r: 2.9 }, { x: 0.35, y: 0.15, r: 3.0 }, { x: 0.45, y: 0.12, r: 2.8 },
      { x: 0.55, y: 0.16, r: 2.7 }, { x: 0.65, y: 0.13, r: 2.6 }, { x: 0.75, y: 0.18, r: 2.5 },
      { x: 0.3, y: 0.3, r: 2.8 }, { x: 0.45, y: 0.32, r: 2.6 }, { x: 0.6, y: 0.3, r: 2.9 },
      { x: 0.7, y: 0.33, r: 2.4 }, { x: 0.35, y: 0.5, r: 2.7 }, { x: 0.5, y: 0.52, r: 3.1 },
      { x: 0.65, y: 0.5, r: 2.5 }, { x: 0.4, y: 0.7, r: 2.6 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[6,7],[7,8],[8,9],[9,5],[6,10],[10,11],[11,12],[12,9],[11,13]],
  },
  10: {
    sign: 'Libra', symbol: '♎', dates: 'Sep 23 – Oct 22', hue: 170,
    stars: [
      { x: 0.25, y: 0.2, r: 3.0 }, { x: 0.35, y: 0.25, r: 2.8 }, { x: 0.5, y: 0.22, r: 2.9 },
      { x: 0.65, y: 0.26, r: 2.7 }, { x: 0.78, y: 0.3, r: 2.6 }, { x: 0.3, y: 0.42, r: 2.7 },
      { x: 0.45, y: 0.44, r: 2.4 }, { x: 0.6, y: 0.42, r: 2.8 }, { x: 0.75, y: 0.46, r: 2.5 },
      { x: 0.35, y: 0.62, r: 2.6 }, { x: 0.5, y: 0.65, r: 2.7 }, { x: 0.65, y: 0.63, r: 2.4 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[8,4],[5,9],[9,10],[10,11],[11,8]],
  },
  11: {
    sign: 'Scorpio', symbol: '♏', dates: 'Oct 23 – Nov 21', hue: 355,
    stars: [
      { x: 0.2, y: 0.15, r: 2.8 }, { x: 0.35, y: 0.18, r: 2.9 }, { x: 0.5, y: 0.16, r: 3.1 },
      { x: 0.65, y: 0.2, r: 2.7 }, { x: 0.78, y: 0.25, r: 2.6 }, { x: 0.3, y: 0.35, r: 2.5 },
      { x: 0.45, y: 0.38, r: 2.8 }, { x: 0.6, y: 0.36, r: 2.9 }, { x: 0.75, y: 0.4, r: 2.7 },
      { x: 0.35, y: 0.55, r: 2.6 }, { x: 0.5, y: 0.58, r: 2.4 }, { x: 0.65, y: 0.56, r: 3.0 },
      { x: 0.45, y: 0.72, r: 2.8 }, { x: 0.55, y: 0.8, r: 2.5 },
    ],
    lines: [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[8,4],[5,9],[9,10],[10,11],[11,8],[10,12],[12,13]],
  },
  12: {
    sign: 'Sagittarius', symbol: '♐', dates: 'Nov 22 – Dec 21', hue: 280,
    stars: [
      { x: 0.25, y: 0.15, r: 2.9 }, { x: 0.4, y: 0.18, r: 2.8 }, { x: 0.55, y: 0.16, r: 3.0 },
      { x: 0.75, y: 0.2, r: 2.6 }, { x: 0.3, y: 0.38, r: 2.7 }, { x: 0.45, y: 0.4, r: 2.5 },
      { x: 0.6, y: 0.38, r: 2.8 }, { x: 0.75, y: 0.42, r: 2.9 }, { x: 0.35, y: 0.58, r: 2.6 },
      { x: 0.5, y: 0.6, r: 3.1 }, { x: 0.65, y: 0.58, r: 2.7 }, { x: 0.4, y: 0.75, r: 2.4 },
      { x: 0.55, y: 0.78, r: 2.5 },
    ],
    lines: [[0,1],[1,2],[2,3],[0,4],[4,5],[5,6],[6,7],[7,3],[4,8],[8,9],[9,10],[10,7],[9,11],[11,12]],
  },
};

export default function ZodiacCanvas({
  month,
  isDarkMode,
  uploadedImage,
  onRemoveUpload,
}: ZodiacCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const tRef = useRef<number>(0);

  const normalizedZodiac = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(ZODIAC).map(([k, v]) => [
          k,
          { ...v, stars: normalizeStars(v.stars) },
        ])
      ),
    []
  );

  const currentSign = useRef<ZodiacSign>(normalizedZodiac[month]);

  const bgStars = useMemo(
    () =>
      Array.from({ length: 250 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 0.9 + 0.2,
        a: Math.random() * 0.5 + 0.1,
        t: Math.random() * Math.PI * 2,
        speed: 0.005 + Math.random() * 0.015,
      })),
    []
  );

  const startAnimation = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      // Read dimensions each frame so they're always current after resize
      const W = canvas.width;
      const H = canvas.height;
      const z = currentSign.current;

      ctx.fillStyle = '#04080f';
      ctx.fillRect(0, 0, W, H);

      bgStars.forEach((s) => {
        s.t += s.speed;
        const alpha = s.a * (0.6 + 0.4 * Math.sin(s.t));
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
      });

      const neb1 = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.4, W * 0.7);
      neb1.addColorStop(0, `hsla(${z.hue}, 60%, 15%, ${isDarkMode ? 0.35 : 0.175})`);
      neb1.addColorStop(0.6, `hsla(${z.hue + 30}, 40%, 8%, ${isDarkMode ? 0.15 : 0.075})`);
      neb1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb1;
      ctx.fillRect(0, 0, W, H);

      const neb2 = ctx.createRadialGradient(W * 0.2, H * 0.7, 0, W * 0.2, H * 0.7, W * 0.5);
      neb2.addColorStop(0, `hsla(${z.hue + 180}, 40%, 10%, ${isDarkMode ? 0.2 : 0.1})`);
      neb2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb2;
      ctx.fillRect(0, 0, W, H);

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      z.stars.forEach((s) => {
        minX = Math.min(minX, s.x); maxX = Math.max(maxX, s.x);
        minY = Math.min(minY, s.y); maxY = Math.max(maxY, s.y);
      });

      const conWidth = maxX - minX;
      const conHeight = maxY - minY;
      const scaleX = (W * 0.6) / (conWidth * W);
      const scaleY = (H * 0.5) / (conHeight * H);
      const scale = Math.min(scaleX, scaleY);
      const offsetX = (W - conWidth * W * scale) / 2 - minX * W * scale;
      const offsetY = (H - conHeight * H * scale) / 2 - minY * H * scale;

      z.lines.forEach(([a, b]) => {
        const s1 = z.stars[a], s2 = z.stars[b];
        const x1 = s1.x * W * scale + offsetX, y1 = s1.y * H * scale + offsetY;
        const x2 = s2.x * W * scale + offsetX, y2 = s2.y * H * scale + offsetY;
        const lineGrad = ctx.createLinearGradient(x1, y1, x2, y2);
        lineGrad.addColorStop(0, `hsla(${z.hue + 40}, 80%, 70%, 0.5)`);
        lineGrad.addColorStop(0.5, `hsla(${z.hue + 20}, 90%, 80%, 0.3)`);
        lineGrad.addColorStop(1, `hsla(${z.hue + 40}, 80%, 70%, 0.5)`);
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.strokeStyle = lineGrad; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.strokeStyle = `hsla(${z.hue + 20}, 100%, 85%, 0.08)`; ctx.lineWidth = 4; ctx.stroke();
      });

      z.stars.forEach((s, i) => {
        const sx = s.x * W * scale + offsetX;
        const sy = s.y * H * scale + offsetY;
        const pulse = 0.85 + 0.15 * Math.sin(tRef.current * 0.8 + i * 1.7);
        const glowR = s.r * 6 * pulse * scale;
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, glowR);
        glow.addColorStop(0, `hsla(${z.hue + 40}, 90%, 90%, 0.9)`);
        glow.addColorStop(0.2, `hsla(${z.hue + 20}, 80%, 75%, 0.4)`);
        glow.addColorStop(0.6, `hsla(${z.hue}, 70%, 60%, 0.15)`);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(sx, sy, glowR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `hsla(${z.hue + 60}, 100%, 95%, ${0.85 + 0.15 * pulse})`;
        ctx.beginPath(); ctx.arc(sx, sy, s.r * 0.85 * scale, 0, Math.PI * 2); ctx.fill();
        if (s.r > 2.8) {
          ctx.strokeStyle = `hsla(${z.hue + 40}, 80%, 80%, 0.3)`; ctx.lineWidth = 0.5;
          [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx, dy]) => {
            ctx.beginPath();
            ctx.moveTo(sx + dx * s.r * 1.5 * scale, sy + dy * s.r * 1.5 * scale);
            ctx.lineTo(sx + dx * s.r * 4 * scale, sy + dy * s.r * 4 * scale);
            ctx.stroke();
          });
        }
      });

      tRef.current += 0.016;
      animRef.current = requestAnimationFrame(animate);
    };

    animate();
  }, [bgStars, isDarkMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const DPR = window.devicePixelRatio || 1;

    const resize = () => {
      // Use the parent's dimensions, not the canvas's own (which may report stale values)
      const parent = canvas.parentElement;
      const w = parent ? parent.offsetWidth : canvas.offsetWidth;
      const h = parent ? parent.offsetHeight : canvas.offsetHeight;
      if (w === 0 || h === 0) return;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(DPR, DPR);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (animRef.current) cancelAnimationFrame(animRef.current);
    startAnimation();

    return () => {
      window.removeEventListener('resize', resize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [startAnimation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    currentSign.current = normalizedZodiac[month];
    canvas.style.transition = 'opacity 0.4s ease';
    canvas.style.opacity = '0';
    setTimeout(() => { canvas.style.opacity = '1'; }, 400);
  }, [month, normalizedZodiac]);

  const sign = normalizedZodiac[month];

  return (
    /*
     * The wrapper is position:relative so absolute children (canvas, overlays)
     * are anchored to it. Width/height:100% fills whatever the parent gives it.
     * The parent (motion.div in ImagePanel) must have an explicit height — see ImagePanel.
     */
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',         // fills the 320px set by ImagePanel's motion.div
        overflow: 'hidden',
        borderRadius: '16px',
        background: '#04080f',  // solid fallback, no transparent gap
      }}
    >
      {/* Canvas: absolutely fills the wrapper edge-to-edge, display:block removes baseline gap */}
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',       // ← kills the inline baseline whitespace
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      />

      {/* Uploaded image overlay */}
      {uploadedImage && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '16px',
            overflow: 'hidden',
          }}
        >
          <img
            src={uploadedImage}
            alt="Uploaded"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          {onRemoveUpload && (
            <button
              onClick={onRemoveUpload}
              style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'rgba(0,0,0,0.6)',
                border: 'none',
                borderRadius: '8px',
                padding: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
              }}
            >
              <X className="w-4 h-4 text-white" />
            </button>
          )}
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '16px',
              fontSize: '12px',
              padding: '4px 8px',
              background: 'rgba(0,0,0,0.5)',
              color: 'white',
              borderRadius: '6px',
              fontFamily: 'var(--font-sans)',
              pointerEvents: 'none',
            }}
          >
            📁 Yours
          </div>
        </div>
      )}

      {/* Info overlay */}
      {!uploadedImage && (
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '16px',
            background: 'linear-gradient(transparent, rgba(4,8,15,0.95))',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--font-script)',
              fontSize: '28px',
              fontStyle: 'italic',
              color: 'white',
              letterSpacing: '0.02em',
            }}
          >
            {sign.sign}
          </div>
          <div
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: '10px',
              color: 'rgba(255,255,255,0.4)',
              marginTop: '3px',
              letterSpacing: '0.06em',
            }}
          >
            {sign.dates}
          </div>
        </div>
      )}
    </div>
  );
}
