import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';

interface CustomVideoPlayerProps {
  src: string;
  poster?: string;
  category?: string;
  title?: string;
  autoPlay?: boolean;
  priorityLoad?: boolean;
  className?: string;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2];

function formatTime(timeInSeconds: number) {
  if (!Number.isFinite(timeInSeconds) || timeInSeconds < 0) return '0:00';
  const minutes = Math.floor(timeInSeconds / 60);
  const seconds = Math.floor(timeInSeconds % 60);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

export default function CustomVideoPlayer({
  src,
  poster,
  category,
  autoPlay = true,
  priorityLoad = true,
  className = '',
}: CustomVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const lastSecRef = useRef(-1);

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speed, setSpeed] = useState<number>(1);

  // Lazy-load media only when near viewport (and active/priority)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && priorityLoad) {
          setShouldLoad(true);
        }
      },
      { rootMargin: '250px 0px' }
    );

    const viewObserver = new IntersectionObserver(
      (entries) => {
        setIsInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.25 }
    );

    loadObserver.observe(container);
    viewObserver.observe(container);

    return () => {
      loadObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [priorityLoad]);

  // Keep fullscreen state synchronized when user exits via Escape
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

    const updateTime = () => {
      const dur = video.duration || 0;
      if (progressBarRef.current && dur > 0) {
        progressBarRef.current.style.width = `${(video.currentTime / dur) * 100}%`;
      }
      const sec = Math.floor(video.currentTime);
      if (sec !== lastSecRef.current) {
        lastSecRef.current = sec;
        setDisplaySeconds(sec);
      }
    };
    const updateDuration = () => setDuration(video.duration || 0);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    if (autoPlay && isInView) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => setIsPlaying(true))
          .catch(() => {
            video.muted = true;
            setIsMuted(true);
            video.play().then(() => setIsPlaying(true)).catch(() => {});
          });
      }
    } else {
      if (!video.paused) video.pause();
      setIsPlaying(false);
    }

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, [autoPlay, isInView, shouldLoad, src]);

  const togglePlay = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!shouldLoad) {
      setShouldLoad(true);
      requestAnimationFrame(() => {
        videoRef.current?.play().catch(() => {});
      });
      return;
    }
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldLoad]);

  const toggleMute = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const seekRelative = useCallback((seconds: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + seconds));
  }, []);

  const handleSeekChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video || !duration) return;

    const newPercent = parseFloat(e.target.value);
    const newTime = (newPercent / 100) * duration;
    video.currentTime = newTime;
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${newPercent}%`;
    }
    setDisplaySeconds(Math.floor(newTime));
  }, [duration]);

  const toggleFullscreen = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const cycleSpeed = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    setSpeed((prev) => {
      const currentIndex = SPEED_OPTIONS.indexOf(prev);
      const nextSpeed = SPEED_OPTIONS[(currentIndex + 1) % SPEED_OPTIONS.length];
      video.playbackRate = nextSpeed;
      return nextSpeed;
    });
  }, []);

  const progressPercent = duration > 0 ? Math.min(100, (displaySeconds / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden group border border-black/5 bg-black select-none ${className}`}
    >
      <video
        ref={videoRef}
        src={shouldLoad ? src : undefined}
        poster={poster}
        preload={shouldLoad ? 'metadata' : 'none'}
        muted={isMuted}
        loop
        playsInline
        className="w-full h-full object-cover cursor-pointer"
        onClick={togglePlay}
      />

      {/* Header Category/Title Tag */}
      {category && (
        <div className="absolute top-4 left-4 z-20 pointer-events-none">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[10px] md:text-xs font-bold uppercase tracking-widest">
            {category}
          </div>
        </div>
      )}

      {/* Play overlay icon when paused */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/30 z-20 cursor-pointer"
        >
          <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/25 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform">
            <Play className="w-6 h-6 md:w-8 md:h-8 fill-white ml-1" />
          </div>
        </div>
      )}

      {/* Custom Video Control Bar */}
      <div
        className="absolute bottom-0 left-0 right-0 z-30 p-3 md:p-4 bg-gradient-to-t from-black/90 via-black/60 to-transparent transition-opacity duration-300 opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress Bar / Scrubber */}
        <div className="relative w-full h-1.5 bg-white/30 rounded-full mb-3 cursor-pointer group/slider overflow-hidden">
          <div
            ref={progressBarRef}
            className="h-full bg-brand rounded-full relative"
            style={{ width: `${progressPercent}%` }}
          />
          <input
            type="range"
            min="0"
            max="100"
            aria-label="Seek video timeline"
            value={progressPercent}
            onChange={handleSeekChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
        </div>

        {/* Buttons Row */}
        <div className="flex items-center justify-between text-white text-xs font-medium">
          <div className="flex items-center gap-2.5 md:gap-3">
            {/* Rewind 10s */}
            <button
              type="button"
              onClick={(e) => seekRelative(-10, e)}
              className="hover:text-brand transition-colors p-1 rounded hover:bg-white/10"
              title="Rewind 10s"
              aria-label="Rewind 10 seconds"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Play / Pause */}
            <button
              type="button"
              onClick={togglePlay}
              className="hover:text-brand transition-colors p-1 rounded hover:bg-white/10"
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            {/* Fast Forward 10s */}
            <button
              type="button"
              onClick={(e) => seekRelative(10, e)}
              className="hover:text-brand transition-colors p-1 rounded hover:bg-white/10"
              title="Forward 10s"
              aria-label="Forward 10 seconds"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              onClick={toggleMute}
              className="hover:text-brand transition-colors p-1 rounded hover:bg-white/10 ml-0.5"
              title={isMuted ? 'Unmute' : 'Mute'}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-white/70" /> : <Volume2 className="w-4 h-4 text-brand" />}
            </button>

            {/* Time Display */}
            <span className="text-[10px] md:text-[11px] font-mono text-white/80 ml-1">
              {formatTime(displaySeconds)} / {formatTime(duration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Speed Toggle */}
            <button
              type="button"
              onClick={cycleSpeed}
              className="hover:text-brand transition-colors p-1 px-1.5 rounded hover:bg-white/10 text-[10px] md:text-[11px] font-bold border border-white/20"
              title="Playback Speed"
              aria-label={`Playback speed ${speed}x`}
            >
              {speed}x
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="hover:text-brand transition-colors p-1 rounded hover:bg-white/10"
              title="Fullscreen"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
