import React from 'react';
import { StreamingService } from '../types';

interface ServiceLogoProps {
  service: StreamingService;
  className?: string;
}

const SERVICE_LOGO_PATHS: Record<StreamingService, string> = {
  Netflix: '/services/netflix.png',
  Max: '/services/max.png',
  'Apple TV+': '/services/apple-tv.png',
  'Prime Video': '/services/prime-video.png',
  'Disney+': '/services/disney-plus.png',
  Hulu: '/services/hulu.png',
  'Paramount+': '/services/paramount-plus.png',
};

export const ServiceLogo: React.FC<ServiceLogoProps> = ({
  service,
  className = 'w-8 h-8',
}) => {
  return (
    <img
      src={SERVICE_LOGO_PATHS[service]}
      alt={`${service} logo`}
      className={`${className} rounded-lg object-contain shrink-0 shadow-sm`}
    />
  );
};
