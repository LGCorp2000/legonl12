import { useEffect, useState } from 'react';

interface CheckmarkAnimationProps {
  size?: number;
  color?: string;
  duration?: number;
  onComplete?: () => void;
}

export function CheckmarkAnimation({
  size = 80,
  color = '#10B981',
  duration = 600,
  onComplete
}: CheckmarkAnimationProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsAnimating(true);
    });

    if (onComplete) {
      const timer = setTimeout(onComplete, duration + 100);
      return () => clearTimeout(timer);
    }
  }, [duration, onComplete]);

  const circleRadius = size * 0.45;
  const circleCircumference = 2 * Math.PI * circleRadius;

  const checkmarkPoints = `
    M ${size * 0.25} ${size * 0.5}
    L ${size * 0.42} ${size * 0.65}
    L ${size * 0.75} ${size * 0.35}
  `;

  return (
    <div className="flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform rotate-0"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={circleRadius}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.05}
          strokeDasharray={circleCircumference}
          strokeDashoffset={circleCircumference}
          strokeLinecap="round"
          className={`${isAnimating ? 'animate-draw-circle' : ''}`}
          style={{
            animationDuration: `${duration * 0.5}ms`,
            animationFillMode: 'forwards',
          }}
        />
        <path
          d={checkmarkPoints}
          fill="none"
          stroke={color}
          strokeWidth={size * 0.08}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="100"
          strokeDashoffset="100"
          className={`${isAnimating ? 'animate-draw-checkmark' : ''}`}
          style={{
            animationDuration: `${duration * 0.5}ms`,
            animationDelay: `${duration * 0.4}ms`,
            animationFillMode: 'forwards',
          }}
        />
      </svg>
      <style>{`
        @keyframes draw-circle {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes draw-checkmark {
          to {
            stroke-dashoffset: 0;
          }
        }

        .animate-draw-circle {
          animation: draw-circle ease-out;
        }

        .animate-draw-checkmark {
          animation: draw-checkmark ease-out;
        }
      `}</style>
    </div>
  );
}
