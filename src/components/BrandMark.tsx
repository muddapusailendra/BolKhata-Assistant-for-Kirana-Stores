import React from 'react';
import { motion } from 'framer-motion';
import { Mic } from 'lucide-react';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'light', size = 'md' }) => {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-9 w-9 rounded-xl';
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-md shadow-blue-900/40 ring-1 ring-blue-400/40`}
      >
        <Mic size={iconSize} className="text-white" strokeWidth={2.4} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-extrabold tracking-tight ${
            variant === 'light' ? 'text-white' : 'text-slate-900'
          }`}
        >
          Bol<span className={variant === 'light' ? 'text-blue-400' : 'text-blue-600'}>Khata</span>
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-widest mt-0.5 ${
            variant === 'light' ? 'text-blue-200/75' : 'text-slate-400'
          }`}
        >
          Voice Kirana OS
        </span>
      </div>
    </div>
  );
};

interface AudioWaveformProps {
  active: boolean;
  bars?: number;
  colorClass?: string;
  heightClass?: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = ({
  active,
  bars = 14,
  colorClass = 'bg-blue-400',
  heightClass = 'h-7',
}) => {
  const heights = [0.4, 0.75, 1, 0.6, 0.9, 0.5, 0.85, 0.95, 0.55, 0.8, 0.65, 1, 0.7, 0.45];

  return (
    <div className={`flex items-center gap-1 ${heightClass}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => {
        const peak = heights[i % heights.length];
        return (
          <motion.span
            key={i}
            className={`w-1 rounded-full ${colorClass}`}
            animate={
              active
                ? {
                    height: ['22%', `${Math.round(peak * 100)}%`, '28%', `${Math.round(peak * 80)}%`],
                    opacity: [0.65, 1, 0.75, 1],
                  }
                : { height: '24%', opacity: 0.4 }
            }
            transition={
              active
                ? {
                    duration: 0.75,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    delay: (i % 5) * 0.08,
                    ease: 'easeInOut',
                  }
                : { duration: 0.25 }
            }
          />
        );
      })}
    </div>
  );
};
