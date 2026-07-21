'use client';

import React, { useEffect, useRef, useState } from 'react';

interface GunCursorProps {
  gunImage?: string;
  lerpFactor?: number; // 0.15 - 0.25 smooth lag behind cursor
  enableAudio?: boolean;
  enableCrosshair?: boolean;
}

export default function GunCursor({
  gunImage = '/images/gun_cursor.png',
  lerpFactor = 0.18,
  enableAudio = true,
  enableCrosshair = true,
}: GunCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);

  // Refs for zero-rerender 60fps animation loop
  const containerRef = useRef<HTMLDivElement>(null);
  const gunRef = useRef<HTMLDivElement>(null);
  const crosshairRef = useRef<HTMLDivElement>(null);
  const muzzleFlashRef = useRef<HTMLDivElement>(null);
  const hitmarkerRef = useRef<HTMLDivElement>(null);
  const hoverGlowRef = useRef<HTMLDivElement>(null);

  // Audio Context ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Physics state refs
  const mousePos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const lastMousePos = useRef({ x: -100, y: -100 });
  
  const velocity = useRef({ x: 0, y: 0 });
  const swayAngle = useRef(0);
  
  const scale = useRef(1);
  const targetScale = useRef(1);
  
  const recoilOffset = useRef(0);
  const recoilPitch = useRef(0);
  
  const muzzleFlashAlpha = useRef(0);
  const hitmarkerAlpha = useRef(0);
  
  const isHovered = useRef(false);
  const animFrameId = useRef<number | null>(null);

  // 1. Initial Device & Pointer Check (Desktop only)
  useEffect(() => {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isFinePointer && !isTouchDevice) {
      setEnabled(true);
    } else {
      setEnabled(false);
    }
  }, []);

  // 2. Synthesize Procedural Gunshot SFX using Web Audio API (No external file needed)
  const playGunshotSound = () => {
    if (!enableAudio || audioMuted) return;
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const t = ctx.currentTime;

      // Noise buffer for punchy gunshot burst
      const bufferSize = ctx.sampleRate * 0.08; // 80ms duration
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      // High pass & Low pass filters for tactical suppressed sound
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, t);
      filter.frequency.exponentialRampToValueAtTime(300, t + 0.08);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.35, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      // Low frequency sub transient for punch
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.06);

      oscGain.gain.setValueAtTime(0.4, t);
      oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      noise.start(t);
      osc.start(t);
      noise.stop(t + 0.08);
      osc.stop(t + 0.08);
    } catch {
      // Audio playback safe catch
    }
  };

  // 3. Mouse Event Handlers & Hover Target Detection
  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current.x = e.clientX;
      mousePos.current.y = e.clientY;

      // Detect hover over interactive elements
      const target = e.target as HTMLElement | null;
      if (target) {
        const interactiveEl = target.closest(
          'a, button, input, select, textarea, [role="button"], [data-cursor="hover"], label, .interactive, summary, [tabindex]'
        );
        if (interactiveEl && !isHovered.current) {
          isHovered.current = true;
          targetScale.current = 1.08;
        } else if (!interactiveEl && isHovered.current) {
          isHovered.current = false;
          targetScale.current = 1.0;
        }
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return; // Primary left click

      // Recoil impulse
      recoilOffset.current = 16; // 16px backward kick
      recoilPitch.current = -12;  // 12 degree upward pitch kick
      muzzleFlashAlpha.current = 1.0;
      hitmarkerAlpha.current = 1.0;

      // Play SFX
      playGunshotSound();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, [enabled, enableAudio, audioMuted]);

  // 4. Main 60 FPS Physics & Render Loop (rAF)
  useEffect(() => {
    if (!enabled) return;

    let prevTime = performance.now();

    const renderLoop = (time: number) => {
      const dt = Math.min((time - prevTime) / 1000, 0.1);
      prevTime = time;

      // A. Lerp Position tracking
      const targetX = mousePos.current.x;
      const targetY = mousePos.current.y;

      if (currentPos.current.x === -100) {
        currentPos.current.x = targetX;
        currentPos.current.y = targetY;
        lastMousePos.current.x = targetX;
        lastMousePos.current.y = targetY;
      } else {
        currentPos.current.x += (targetX - currentPos.current.x) * lerpFactor;
        currentPos.current.y += (targetY - currentPos.current.y) * lerpFactor;
      }

      // B. Velocity & Directional Sway calculation
      const vx = targetX - lastMousePos.current.x;
      const vy = targetY - lastMousePos.current.y;
      lastMousePos.current.x = targetX;
      lastMousePos.current.y = targetY;

      velocity.current.x += (vx - velocity.current.x) * 0.2;
      velocity.current.y += (vy - velocity.current.y) * 0.2;

      // Calculate sway angle (-14 to +14 deg) based on horizontal movement
      const targetSway = Math.max(Math.min(velocity.current.x * 0.45, 14), -14);
      swayAngle.current += (targetSway - swayAngle.current) * 0.12;

      // C. Scale lerp
      scale.current += (targetScale.current - scale.current) * 0.2;

      // D. Recoil Recovery Physics (Damped decay)
      recoilOffset.current *= 0.76;
      recoilPitch.current *= 0.74;

      if (recoilOffset.current < 0.05) recoilOffset.current = 0;
      if (Math.abs(recoilPitch.current) < 0.05) recoilPitch.current = 0;

      // E. Muzzle Flash & Hitmarker fadeout
      muzzleFlashAlpha.current *= 0.55;
      if (muzzleFlashAlpha.current < 0.01) muzzleFlashAlpha.current = 0;

      hitmarkerAlpha.current *= 0.65;
      if (hitmarkerAlpha.current < 0.01) hitmarkerAlpha.current = 0;

      // F. Apply Direct GPU Transforms to DOM elements (Zero layout shift)

      // 1. Crosshair follows target mouse exactly at hotspot
      if (crosshairRef.current) {
        const speed = Math.sqrt(velocity.current.x * velocity.current.x + velocity.current.y * velocity.current.y);
        const dynamicGap = Math.min(4 + speed * 0.4 + recoilOffset.current * 0.6, 18);

        crosshairRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
        crosshairRef.current.style.setProperty('--crosshair-gap', `${dynamicGap}px`);
      }

      // 2. Gun follows lerped position with recoil & sway transform
      if (gunRef.current) {
        const totalRot = swayAngle.current + recoilPitch.current;
        // Recoil pushes gun diagonally back (down-right along barrel angle)
        const recoilX = recoilOffset.current * 0.75;
        const recoilY = recoilOffset.current * 0.75;

        // Position barrel tip right at hotspot (currentPos)
        // Gun sprite origin calibrated so barrel tip aligns at (currentPos.x, currentPos.y)
        gunRef.current.style.transform = `translate3d(${currentPos.current.x + recoilX}px, ${currentPos.current.y + recoilY}px, 0) rotate(${totalRot}deg) scale(${scale.current})`;
      }

      // 3. Muzzle flash at barrel tip
      if (muzzleFlashRef.current) {
        muzzleFlashRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) scale(${1 + recoilOffset.current * 0.05})`;
        muzzleFlashRef.current.style.opacity = muzzleFlashAlpha.current.toString();
      }

      // 4. Hitmarker effect at target point
      if (hitmarkerRef.current) {
        hitmarkerRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${1 + (1 - hitmarkerAlpha.current) * 0.5})`;
        hitmarkerRef.current.style.opacity = hitmarkerAlpha.current.toString();
      }

      // 5. Hover Glow intensity
      if (hoverGlowRef.current) {
        const glowOpacity = isHovered.current ? 1 : 0;
        hoverGlowRef.current.style.opacity = glowOpacity.toString();
        hoverGlowRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) scale(${scale.current * 1.05})`;
      }

      animFrameId.current = requestAnimationFrame(renderLoop);
    };

    animFrameId.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [enabled, lerpFactor]);

  if (!enabled) return null;

  return (
    <>
      {/* Global CSS to hide native browser cursor without layout shift or flickering */}
      <style jsx global>{`
        @media (hover: hover) and (pointer: fine) {
          html,
          body,
          body *,
          button,
          a,
          input,
          select,
          textarea,
          [role='button'],
          [data-cursor],
          iframe {
            cursor: none !important;
          }
        }
      `}</style>

      {/* Main Cursor Layer Container */}
      <div
        ref={containerRef}
        className="fixed inset-0 pointer-events-none z-[999999] overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Tactical Hover Aura Glow */}
        <div
          ref={hoverGlowRef}
          className="absolute top-0 left-0 -translate-x-[16px] -translate-y-[14px] w-[80px] h-[80px] rounded-full transition-opacity duration-200 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(0, 240, 255, 0.4) 0%, rgba(0, 162, 255, 0.15) 45%, transparent 70%)',
            opacity: 0,
            willChange: 'transform, opacity',
          }}
        />

        {/* Realistic Gun Sprite */}
        <div
          ref={gunRef}
          className="absolute top-0 left-0 -translate-x-[12px] -translate-y-[9px] pointer-events-none"
          style={{
            transformOrigin: '12px 9px', // Barrel tip hotspot origin
            willChange: 'transform',
          }}
        >
          {/* Gun Image with subtle tactical drop shadow */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={gunImage}
            alt="Tactical Cursor"
            className="w-[72px] h-[72px] object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.7)]"
            style={{
              imageRendering: 'crisp-edges',
            }}
          />
        </div>

        {/* Muzzle Flash Effect on Shot */}
        <div
          ref={muzzleFlashRef}
          className="absolute top-0 left-0 -translate-x-[16px] -translate-y-[16px] w-[32px] h-[32px] pointer-events-none"
          style={{
            opacity: 0,
            willChange: 'transform, opacity',
          }}
        >
          <div className="w-full h-full rounded-full bg-gradient-to-r from-amber-300 via-cyan-400 to-cyan-200 blur-[2px] shadow-[0_0_20px_#00f0ff,0_0_40px_#ffb700]" />
          <div className="absolute inset-2 rounded-full bg-white animate-ping opacity-75" />
        </div>

        {/* Recoil Click Hitmarker X */}
        <div
          ref={hitmarkerRef}
          className="absolute top-0 left-0 -translate-x-[12px] -translate-y-[12px] w-[24px] h-[24px] pointer-events-none"
          style={{
            opacity: 0,
            willChange: 'transform, opacity',
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center text-cyan-400 font-bold text-xs">
            ✕
          </div>
        </div>

        {/* CS2 / Valorant Tactical Crosshair at Hotspot */}
        {enableCrosshair && (
          <div
            ref={crosshairRef}
            className="absolute top-0 left-0 pointer-events-none"
            style={{
              willChange: 'transform',
              '--crosshair-gap': '4px',
            } as React.CSSProperties}
          >
            {/* Hotspot Center Aim Dot */}
            <div className="absolute -translate-x-1/2 -translate-y-1/2 w-[3px] h-[3px] rounded-full bg-cyan-300 shadow-[0_0_6px_#00f0ff] border border-black/80" />

            {/* Top Tick */}
            <div
              className="absolute -translate-x-1/2 w-[2px] h-[7px] bg-cyan-400/90 shadow-[0_0_4px_#00f0ff] border-x border-black/60"
              style={{ bottom: 'var(--crosshair-gap)' }}
            />
            {/* Bottom Tick */}
            <div
              className="absolute -translate-x-1/2 w-[2px] h-[7px] bg-cyan-400/90 shadow-[0_0_4px_#00f0ff] border-x border-black/60"
              style={{ top: 'var(--crosshair-gap)' }}
            />
            {/* Left Tick */}
            <div
              className="absolute -translate-y-1/2 h-[2px] w-[7px] bg-cyan-400/90 shadow-[0_0_4px_#00f0ff] border-y border-black/60"
              style={{ right: 'var(--crosshair-gap)' }}
            />
            {/* Right Tick */}
            <div
              className="absolute -translate-y-1/2 h-[2px] w-[7px] bg-cyan-400/90 shadow-[0_0_4px_#00f0ff] border-y border-black/60"
              style={{ left: 'var(--crosshair-gap)' }}
            />
          </div>
        )}
      </div>

      {/* Audio Mute Quick Toggle Control (Fixed at bottom-left corner to avoid WhatsApp overlay) */}
      <button
        type="button"
        onClick={() => setAudioMuted(!audioMuted)}
        className="fixed bottom-6 left-6 z-[99999] p-2.5 rounded-full bg-black/70 backdrop-blur-md border border-cyan-500/30 text-cyan-400 hover:text-white hover:border-cyan-400 transition-all shadow-xl group pointer-events-auto"
        title={audioMuted ? 'Unmute Gunshot SFX' : 'Mute Gunshot SFX'}
        aria-label="Toggle Cursor Audio"
      >
        <span className="text-[10px] font-mono tracking-wider font-semibold uppercase flex items-center gap-1.5 px-1">
          <span className={`w-2 h-2 rounded-full ${audioMuted ? 'bg-red-500' : 'bg-cyan-400 animate-pulse'}`} />
          {audioMuted ? 'SFX OFF' : 'SFX ON'}
        </span>
      </button>
    </>
  );
}
