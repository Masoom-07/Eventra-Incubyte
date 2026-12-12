import React, { useState } from 'react';
import { Calendar, Cpu, Music, Theater, Trophy, Users } from 'lucide-react';

interface EventImageProps {
  src: string;
  alt: string;
  category: string;
  className?: string;
}

function getCategoryIcon(category: string) {
  const normalized = category.trim().toLowerCase();
  if (normalized.startsWith('concert')) return Music;
  if (normalized.startsWith('sport')) return Trophy;
  if (normalized.startsWith('tech')) return Cpu;
  if (normalized.startsWith('theat')) return Theater;
  if (normalized.startsWith('conf')) return Users;
  return Calendar;
}

export const EventImage: React.FC<EventImageProps> = ({
  src,
  alt,
  category,
  className = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);
  const Icon = getCategoryIcon(category);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-primary/90 via-primary to-[#1a3359] text-on-primary flex flex-col items-center justify-center p-6 text-center select-none"
      >
        <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mb-3">
          <Icon className="w-6 h-6 text-champagne-tint" />
        </div>
        <span className="font-headline text-sm font-semibold tracking-tight text-white/95 line-clamp-2 max-w-xs">
          {alt}
        </span>
        <span className="font-label text-xs text-champagne-tint/90 mt-1">
          {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
