'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';

interface VideoSlide {
  id: number;
  videoUrl: string;
  poster: string;
  title: string;
  desc: string;
}

const SLIDES: VideoSlide[] = [
  {
    id: 1,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-gaming-room-with-neon-lights-and-computers-42171-large.mp4',
    poster: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=600',
    title: 'Conqueror Lobby Showcase',
    desc: 'Inspect fully verified seasonal titles and custom avatar display frames in real-time lobby environments.'
  },
  {
    id: 2,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-cyberpunk-city-street-with-neon-lights-and-rain-42168-large.mp4',
    poster: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=600',
    title: 'M416 Glacier Max Effect',
    desc: 'Live simulation of the blue icy hit effect and custom loot crate design in high-intensity close combat.'
  },
  {
    id: 3,
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-keyboard-keys-lit-up-with-rgb-colors-41617-large.mp4',
    poster: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=600',
    title: 'Tesla Roadster Test Drive',
    desc: 'Audit check on vehicle acceleration, chassis alignment, and premium lobby custom skin mechanics.'
  }
];

export default function VideoSlider() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [progress, setProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 1. Intersection Observer for Lazy Loading
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  // 2. Play / Pause side effects based on visibility & index
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isIntersecting && isPlaying) {
      video.play().catch(() => {
        // Handle autoplay policy block
        setIsPlaying(false);
      });
    } else {
      video.pause();
    }
  }, [isIntersecting, isPlaying, currentIdx]);

  // 3. Track Video Progress timeline
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    const currentProgress = (video.currentTime / video.duration) * 100;
    setProgress(currentProgress || 0);
  };

  const handleVideoEnded = () => {
    // Autoplay next slide on video end (infinite loop)
    setCurrentIdx((prev) => (prev + 1) % SLIDES.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
    setProgress(0);
  };

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % SLIDES.length);
    setProgress(0);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  const activeSlide = SLIDES[currentIdx];

  return (
    <div
      ref={containerRef}
      className="relative rounded-3xl overflow-hidden glass-panel aspect-[16/9] md:aspect-[21/9] bg-black/60 border border-white/10 shadow-2xl flex flex-col justify-end"
      onMouseEnter={() => isPlaying && videoRef.current?.pause()}
      onMouseLeave={() => isPlaying && isIntersecting && videoRef.current?.play()}
    >
      {/* 1. Lazy loaded Video frame */}
      {isIntersecting ? (
        <video
          ref={videoRef}
          key={activeSlide.id}
          src={activeSlide.videoUrl}
          poster={activeSlide.poster}
          muted={isMuted}
          loop={false} // Trigger handleVideoEnded on end for carousel progression
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 opacity-80"
        />
      ) : (
        /* Poster fallback when offscreen */
        <div
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-500 opacity-60"
          style={{ backgroundImage: `url(${activeSlide.poster})` }}
        />
      )}

      {/* Radial shade overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-bg-void via-bg-void/45 to-transparent pointer-events-none" />

      {/* 2. Interactive text metadata (Framer Motion Staggered) */}
      <div className="relative z-10 p-6 md:p-10 text-left max-w-xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="flex flex-col gap-2"
          >
            <span className="text-[10px] font-mono text-purple-neon font-bold uppercase tracking-widest">
              Lobby Showcase · 4K 60FPS
            </span>
            <h3 className="text-lg md:text-2xl font-bold text-white font-display">
              {activeSlide.title}
            </h3>
            <p className="text-xs md:text-sm text-text-secondary leading-relaxed">
              {activeSlide.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 3. Custom Glass Theme-Matched Controller Panel */}
      <div className="relative z-10 px-6 pb-6 w-full flex items-center justify-between gap-4">
        {/* Navigation Arrows */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-2 rounded-full border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleNext}
            className="p-2 rounded-full border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Timeline Progress Bar */}
        <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden hidden sm:block relative">
          <div
            className="h-full bg-gradient-to-r from-purple-neon to-blue-glow transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Media Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            className="p-2.5 rounded-full border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] text-white transition-colors"
            title={isPlaying ? 'Pause Demo' : 'Play Demo'}
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          </button>
          <button
            onClick={toggleMute}
            className="p-2.5 rounded-full border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] text-white transition-colors"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={handleFullscreen}
            className="p-2.5 rounded-full border border-white/5 bg-white/[0.03] hover:bg-white/[0.08] text-white transition-colors"
            title="Expand Fullscreen"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
