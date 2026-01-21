import { FC } from 'react';

interface EdisonBulbProps {
  className?: string;
  delay?: number;
}

const EdisonBulb: FC<EdisonBulbProps> = ({ className = '', delay = 0 }) => {
  return (
    <div 
      className={`relative ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Wire */}
      <div className="w-0.5 h-8 bg-foreground/30 mx-auto" />
      
      {/* Bulb socket */}
      <div className="w-4 h-3 bg-foreground/40 rounded-t-sm mx-auto" />
      
      {/* Bulb */}
      <div 
        className="w-6 h-8 rounded-full bg-accent mx-auto animate-glow glow-amber"
        style={{ animationDelay: `${delay}s` }}
      />
    </div>
  );
};

export default EdisonBulb;
