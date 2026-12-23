'use client';

import Image from 'next/image';
import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';

export type ReelImage = {
  src: string;
  alt: string;
  position?: { desktop: string; tablet: string; mobile: string };
};

type Props = {
  images: ReelImage[];
  label: string;
  className?: string;
  initialPaused?: boolean;
};

export default function CinematicReel({ images, label, className = '', initialPaused = false }: Props) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(!initialPaused);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => {
      setReduceMotion(media.matches);
      if (!media.matches && !initialPaused) setPlaying(true);
      if (media.matches) setPlaying(false);
    };
    syncPreference();
    media.addEventListener('change', syncPreference);
    return () => media.removeEventListener('change', syncPreference);
  }, [initialPaused]);

  useEffect(() => {
    if (!playing || reduceMotion || images.length < 2) return;
    const timer = window.setInterval(() => setActive(index => (index + 1) % images.length), 3000);
    return () => window.clearInterval(timer);
  }, [images.length, playing, reduceMotion]);

  if (!images.length) return null;

  return <div className={`cinematic-reel ${playing && !reduceMotion ? 'is-playing' : ''} ${className}`} aria-label={label}>
    <div className="cinematic-reel__slides" aria-hidden="true">
      {images.map((image, index) => <div key={image.src} className={`cinematic-reel__slide ${index === active ? 'is-active' : ''}`}>
        <Image
          src={image.src}
          alt=""
          fill
          priority={index === 0}
          sizes="(max-width: 768px) 100vw, 1920px"
          className="cinematic-reel__photo h-full w-full object-cover"
          style={{ '--reel-position-desktop': image.position?.desktop ?? 'center', '--reel-position-tablet': image.position?.tablet ?? image.position?.desktop ?? 'center', '--reel-position-mobile': image.position?.mobile ?? image.position?.tablet ?? image.position?.desktop ?? 'center' } as CSSProperties}
        />
      </div>)}
    </div>
    <button
      type="button"
      className="cinematic-reel__toggle"
      onClick={() => { if (!reduceMotion) setPlaying(value => !value); }}
      disabled={reduceMotion}
      aria-label={reduceMotion ? 'Slideshow paused by reduced motion preference' : playing ? 'Pause slideshow' : 'Play slideshow'}
      aria-pressed={playing && !reduceMotion}
      title={reduceMotion ? 'Slideshow motion is reduced by your system preference' : undefined}
    >
      {playing && !reduceMotion ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
      <span>{reduceMotion ? 'Paused' : playing ? 'Pause' : 'Play'}</span>
    </button>
  </div>;
}
