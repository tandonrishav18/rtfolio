import React, { useState, useEffect, useRef } from 'react';

interface VideoPreloaderProps {
  onFadeStart: () => void;
  onComplete: () => void;
}

export const VideoPreloader: React.FC<VideoPreloaderProps> = ({ onFadeStart, onComplete }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [fontLoaded, setFontLoaded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const toggleTextRef = useRef<HTMLDivElement>(null);
  const isMutedRef = useRef(true);
  const hasEndedRef = useRef(false);

  useEffect(() => {
    // Ensure Caveat font is ready so button appears smoothly in the correct font with zero lag/FOUT
    if (document.fonts && document.fonts.load) {
      document.fonts.load('16px Caveat').then(() => {
        setFontLoaded(true);
      }).catch(() => {
        setFontLoaded(true);
      });
    } else {
      setFontLoaded(true);
    }

    // Lock scrolling on page load while preloader is active
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    const videoEl = videoRef.current;
    if (videoEl) {
      // Start muted with defaultMuted to guarantee instantaneous 0ms autoplay in all engines
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      videoEl.volume = 0;
      videoEl.play().catch(() => {});
    }

    return () => {
      document.body.style.overflow = originalOverflow || 'unset';
    };
  }, []);

  // Clicking anywhere toggles between muted and unmuted
  const handleToggleSound = (e?: React.MouseEvent) => {
    if (isFadingOut || isDone || !videoRef.current) return;
    if (e) e.stopPropagation();

    const videoEl = videoRef.current;
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;

    // Update label text synchronously in the same instant as audio state (0ms lag)
    if (toggleTextRef.current) {
      toggleTextRef.current.textContent = nextMuted ? 'click to unmute' : 'click to mute';
    }

    videoEl.muted = nextMuted;
    videoEl.defaultMuted = nextMuted;
    if (!nextMuted) {
      videoEl.volume = 1.0;
      if (videoEl.paused) {
        videoEl.play().catch(() => {});
      }
    } else {
      videoEl.volume = 0;
    }
  };

  const finishPreloader = () => {
    if (hasEndedRef.current) return;
    hasEndedRef.current = true;

    // Trigger home screen entrance animations at the exact moment fade-out begins
    setIsFadingOut(true);
    window.scrollTo(0, 0);
    onFadeStart();

    // After smooth fade-out completes, unmount preloader overlay
    setTimeout(() => {
      setIsDone(true);
      window.scrollTo(0, 0);
      onComplete();
    }, 700);
  };

  if (isDone) return null;

  return (
    <div
      id="video-preloader-overlay"
      onClick={handleToggleSound}
      className={`fixed inset-0 w-screen h-screen z-[999999] bg-black flex items-center justify-center overflow-hidden transition-opacity duration-700 ease-out select-none cursor-pointer ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Fullscreen Video Element */}
      <video
        ref={videoRef}
        src="/preload.mp4"
        autoPlay
        playsInline
        preload="auto"
        muted
        onCanPlay={() => {
          const el = videoRef.current;
          if (el && el.paused && !hasEndedRef.current) {
            el.play().catch(() => {});
          }
        }}
        onLoadedData={() => {
          const el = videoRef.current;
          if (el && el.paused && !hasEndedRef.current) {
            el.play().catch(() => {});
          }
        }}
        onEnded={finishPreloader}
        onError={finishPreloader}
        className="w-full h-full object-contain bg-black pointer-events-none"
      >
        <source src="/preload.mp4" type="video/mp4" />
      </video>

      {/* Sound Toggle Text in Bottom-Right Corner: 'click to mute' when sound on, 'click to unmute' when muted */}
      <div
        ref={toggleTextRef}
        id="preloader-sound-toggle"
        onClick={handleToggleSound}
        className={`absolute bottom-6 right-6 sm:bottom-8 sm:right-8 z-30 font-caveat font-normal text-[#c01e1e] text-[15px] sm:text-[17px] tracking-wide cursor-pointer select-none hover:brightness-125 ${
          fontLoaded ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        style={{ fontFamily: '"Caveat", cursive', fontWeight: 400 }}
      >
        click to unmute
      </div>
    </div>
  );
};
