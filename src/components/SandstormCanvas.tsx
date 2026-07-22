'use client';

import { useEffect, useRef } from 'react';

export default function SandstormCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    const isMobile = window.innerWidth < 768;

    // --- SUBTLE ATMOSPHERIC DUST DRIFT ---
    const PARTICLE_COUNT = isMobile ? 25 : 55;
    const particles = Array.from({ length: PARTICLE_COUNT }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.8 + 0.5,
      speedX: Math.random() * 0.4 + 0.1,
      speedY: (Math.random() - 0.5) * 0.2,
      alpha: Math.random() * 0.25 + 0.05,
      color: Math.random() > 0.5 ? '#D7A54D' : '#A9A9A9',
      pulse: Math.random() * Math.PI * 2,
    }));

    // --- FLOATING ANCIENT STONE DEBRIS ---
    const DEBRIS_COUNT = isMobile ? 6 : 14;
    const debrisList = Array.from({ length: DEBRIS_COUNT }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 18 + 8,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
      speedY: Math.sin(Math.random() * Math.PI) * 0.2,
      speedX: Math.random() * 0.3 + 0.1,
      sides: Math.floor(Math.random() * 3) + 4,
      alpha: Math.random() * 0.35 + 0.15,
    }));

    let rayAngle = 0;

    const render = () => {
      // Lerp mouse
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // --- 1. VOLUMETRIC GOD RAYS (Warm Golden Sunlight from Top Left) ---
      rayAngle += 0.005;
      const rayGlow = ctx.createLinearGradient(0, 0, width * 0.8, height * 0.9);
      rayGlow.addColorStop(0, 'rgba(200, 155, 60, 0.12)');
      rayGlow.addColorStop(0.3, 'rgba(255, 154, 47, 0.06)');
      rayGlow.addColorStop(0.7, 'rgba(168, 131, 82, 0.02)');
      rayGlow.addColorStop(1, 'transparent');

      ctx.save();
      ctx.fillStyle = rayGlow;
      ctx.beginPath();
      ctx.moveTo(-100, -100);
      ctx.lineTo(width * 0.6 + Math.sin(rayAngle) * 30, 0);
      ctx.lineTo(width * 0.9 + Math.cos(rayAngle) * 40, height + 100);
      ctx.lineTo(-100, height + 100);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // --- 2. RENDER FLOATING STONE DEBRIS ---
      debrisList.forEach((d) => {
        d.x += d.speedX + (mouseX - width / 2) * 0.0002;
        d.y += d.speedY + Math.sin(Date.now() * 0.001 + d.x) * 0.2;
        d.rotation += d.rotSpeed;

        if (d.x > width + 50) d.x = -50;
        if (d.y > height + 50) d.y = -50;
        if (d.y < -50) d.y = height + 50;

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rotation);
        ctx.fillStyle = `rgba(76, 68, 61, ${d.alpha})`;
        ctx.strokeStyle = `rgba(200, 155, 60, ${d.alpha * 0.5})`;
        ctx.lineWidth = 1;

        ctx.beginPath();
        for (let i = 0; i < d.sides; i++) {
          const angle = (i * 2 * Math.PI) / d.sides;
          const r = d.size * (0.8 + Math.sin(i * 1.5) * 0.2);
          const px = r * Math.cos(angle);
          const py = r * Math.sin(angle);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      // --- 3. RENDER GOLDEN DUST & EMBER PARTICLES ---
      particles.forEach((p) => {
        p.pulse += 0.02;
        const currentAlpha = p.alpha + Math.sin(p.pulse) * 0.2;

        p.x += p.speedX + (mouseX - width / 2) * 0.0004;
        p.y += p.speedY + Math.cos(p.pulse) * 0.3;

        if (p.x > width + 20) p.x = -10;
        if (p.y > height + 20) p.y = -10;
        if (p.y < -10) p.y = height + 10;

        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, currentAlpha));

        // Glow ring around larger embers
        if (p.size > 2) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-80"
    />
  );
}
