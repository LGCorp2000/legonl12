import { useEffect, useState } from 'react';

interface Brick {
  id: number;
  x: number;
  y: number;
  size: number;
  rotation: number;
  duration: number;
  delay: number;
  color: string;
  opacity: number;
}

interface FloatingBricksProps {
  count?: number;
  colors?: string[];
  className?: string;
}

const DEFAULT_COLORS = [
  '#D01012',
  '#0055BF',
  '#FFD700',
  '#237841',
  '#F5F5F5',
];

export function FloatingBricks({
  count = 12,
  colors = DEFAULT_COLORS,
  className = ''
}: FloatingBricksProps) {
  const [bricks, setBricks] = useState<Brick[]>([]);

  useEffect(() => {
    const generateBricks = () => {
      const newBricks: Brick[] = [];
      for (let i = 0; i < count; i++) {
        newBricks.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: 16 + Math.random() * 24,
          rotation: Math.random() * 360,
          duration: 15 + Math.random() * 20,
          delay: Math.random() * -20,
          color: colors[Math.floor(Math.random() * colors.length)],
          opacity: 0.03 + Math.random() * 0.05,
        });
      }
      setBricks(newBricks);
    };

    generateBricks();
  }, [count, colors]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {bricks.map((brick) => (
        <div
          key={brick.id}
          className="absolute animate-float-brick"
          style={{
            left: `${brick.x}%`,
            top: `${brick.y}%`,
            animationDuration: `${brick.duration}s`,
            animationDelay: `${brick.delay}s`,
          }}
        >
          <svg
            width={brick.size}
            height={brick.size}
            viewBox="0 0 48 48"
            style={{
              transform: `rotate(${brick.rotation}deg)`,
              opacity: brick.opacity,
            }}
          >
            <rect
              x="4"
              y="16"
              width="40"
              height="28"
              rx="2"
              fill={brick.color}
            />
            <rect
              x="4"
              y="16"
              width="40"
              height="8"
              rx="2"
              fill={brick.color}
              style={{ filter: 'brightness(1.1)' }}
            />
            <circle cx="14" cy="10" r="6" fill={brick.color} />
            <circle cx="14" cy="10" r="4" fill={brick.color} style={{ filter: 'brightness(1.2)' }} />
            <circle cx="34" cy="10" r="6" fill={brick.color} />
            <circle cx="34" cy="10" r="4" fill={brick.color} style={{ filter: 'brightness(1.2)' }} />
          </svg>
        </div>
      ))}
    </div>
  );
}
