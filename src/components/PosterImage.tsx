import React, { useState } from 'react';

interface PosterImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
}

export const PosterImage: React.FC<PosterImageProps> = ({
  src,
  alt,
  title,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    const initials = title
      .split(' ')
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-light-primary/20 via-light-surface-variant to-marigold/20 dark:from-dark-primary/20 dark:via-dark-surface-container-high dark:to-dark-secondary/20 text-light-on-surface dark:text-dark-on-surface font-headline font-semibold select-none ${className}`}
        aria-label={alt}
      >
        <span>{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
