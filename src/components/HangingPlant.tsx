import { FC } from 'react';

interface HangingPlantProps {
  className?: string;
  variant?: 'left' | 'right';
}

const HangingPlant: FC<HangingPlantProps> = ({ className = '', variant = 'left' }) => {
  return (
    <svg 
      viewBox="0 0 100 200" 
      className={`${className} ${variant === 'right' ? 'scale-x-[-1]' : ''}`}
      fill="none"
    >
      {/* Hanging rope */}
      <path 
        d="M50 0 L50 30" 
        stroke="hsl(var(--wood))" 
        strokeWidth="2"
        strokeLinecap="round"
      />
      
      {/* Pot */}
      <path 
        d="M35 30 L40 60 L60 60 L65 30 Z" 
        fill="hsl(var(--secondary))"
        stroke="hsl(var(--primary))"
        strokeWidth="1"
      />
      
      {/* Trailing vines */}
      <g className="animate-sway" style={{ transformOrigin: '50px 60px' }}>
        <path 
          d="M42 60 Q30 90 35 130 Q40 150 30 180" 
          stroke="hsl(var(--primary))" 
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="35" cy="80" r="4" fill="hsl(var(--secondary))" />
        <circle cx="32" cy="100" r="5" fill="hsl(var(--secondary))" />
        <circle cx="38" cy="120" r="4" fill="hsl(var(--secondary))" />
        <circle cx="33" cy="145" r="5" fill="hsl(var(--secondary))" />
        <circle cx="30" cy="170" r="4" fill="hsl(var(--secondary))" />
      </g>
      
      <g className="animate-sway" style={{ transformOrigin: '50px 60px', animationDelay: '0.5s' }}>
        <path 
          d="M50 60 Q55 100 45 140 Q40 170 50 200" 
          stroke="hsl(var(--primary))" 
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="52" cy="85" r="4" fill="hsl(var(--secondary))" />
        <circle cx="48" cy="110" r="5" fill="hsl(var(--secondary))" />
        <circle cx="45" cy="135" r="4" fill="hsl(var(--secondary))" />
        <circle cx="47" cy="160" r="5" fill="hsl(var(--secondary))" />
        <circle cx="50" cy="190" r="4" fill="hsl(var(--secondary))" />
      </g>
      
      <g className="animate-sway" style={{ transformOrigin: '50px 60px', animationDelay: '1s' }}>
        <path 
          d="M58 60 Q70 95 65 130 Q60 160 70 190" 
          stroke="hsl(var(--primary))" 
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="67" cy="90" r="4" fill="hsl(var(--secondary))" />
        <circle cx="66" cy="115" r="5" fill="hsl(var(--secondary))" />
        <circle cx="63" cy="140" r="4" fill="hsl(var(--secondary))" />
        <circle cx="68" cy="165" r="5" fill="hsl(var(--secondary))" />
      </g>
    </svg>
  );
};

export default HangingPlant;
