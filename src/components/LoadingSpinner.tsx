interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'brick' | 'stack';
}

const BRICK_COLORS = ['#D01012', '#0055BF', '#FFD700', '#00852B'];

export function LoadingSpinner({ size = 'md', variant = 'brick' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: { container: 'w-8 h-8', brick: 'w-3 h-3' },
    md: { container: 'w-16 h-16', brick: 'w-6 h-6' },
    lg: { container: 'w-24 h-24', brick: 'w-9 h-9' }
  };

  if (variant === 'stack') {
    return (
      <div className="flex items-center justify-center">
        <div className={`${sizeClasses[size].container} relative`}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute left-1/2 -translate-x-1/2 rounded-sm"
              style={{
                width: size === 'sm' ? '24px' : size === 'md' ? '40px' : '56px',
                height: size === 'sm' ? '10px' : size === 'md' ? '14px' : '18px',
                backgroundColor: BRICK_COLORS[i],
                bottom: `${i * (size === 'sm' ? 8 : size === 'md' ? 12 : 16)}px`,
                animation: `brickStack 2s ease-in-out infinite`,
                animationDelay: `${i * 0.15}s`,
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              }}
            >
              <div
                className="absolute top-0 left-1/4 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: size === 'sm' ? '6px' : size === 'md' ? '8px' : '10px',
                  height: size === 'sm' ? '3px' : size === 'md' ? '4px' : '5px',
                  backgroundColor: BRICK_COLORS[i],
                  filter: 'brightness(1.2)',
                }}
              />
              <div
                className="absolute top-0 left-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: size === 'sm' ? '6px' : size === 'md' ? '8px' : '10px',
                  height: size === 'sm' ? '3px' : size === 'md' ? '4px' : '5px',
                  backgroundColor: BRICK_COLORS[i],
                  filter: 'brightness(1.2)',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center">
      <div className={`${sizeClasses[size].container} relative`}>
        <div className="absolute inset-0 grid grid-cols-2 gap-1">
          {BRICK_COLORS.map((color, i) => (
            <div
              key={i}
              className={`${sizeClasses[size].brick} rounded-sm relative`}
              style={{
                backgroundColor: color,
                animation: 'brickBuild 1.5s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              }}
            >
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  width: '40%',
                  height: '25%',
                  backgroundColor: color,
                  filter: 'brightness(1.3)',
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 bg-white/90 backdrop-blur-sm z-[100] flex flex-col items-center justify-center">
      <LoadingSpinner size="lg" variant="stack" />
      <p className="mt-6 text-gray-600 font-medium animate-pulse">Building your experience...</p>
    </div>
  );
}

export function InlineLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex items-center gap-3">
      <LoadingSpinner size="sm" />
      <span className="text-gray-600 text-sm">{text}</span>
    </div>
  );
}
