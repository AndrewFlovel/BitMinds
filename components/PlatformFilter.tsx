import React from 'react';
import { Platform } from '../types';

interface PlatformFilterProps {
  selectedPlatform: Platform;
  onSelectPlatform: (platform: Platform) => void;
}

const platforms = [Platform.All, Platform.Facebook, Platform.Instagram, Platform.TikTok];

const PlatformFilter: React.FC<PlatformFilterProps> = ({ selectedPlatform, onSelectPlatform }) => {
  return (
    <div>
      <div className="flex items-center space-x-2">
        {platforms.map(platform => (
          <button
            key={platform}
            onClick={() => onSelectPlatform(platform)}
            className={`px-4 py-2 text-sm rounded-md transition-colors
              ${
                selectedPlatform === platform
                  ? 'bg-brand-primary text-white shadow-md font-bold'
                  : 'bg-gray-200 text-text-secondary hover:bg-gray-300 hover:text-text-primary font-medium'
              }`}
          >
            {platform}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PlatformFilter;