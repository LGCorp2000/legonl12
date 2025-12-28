interface BrickSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'red' | 'blue' | 'yellow' | 'green' | 'multi';
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

const brickSizes = {
  sm: { brick: 'w-3 h-3', stud: 'w-1.5 h-1' },
  md: { brick: 'w-4 h-4', stud: 'w-2 h-1.5' },
  lg: { brick: 'w-5 h-5', stud: 'w-2.5 h-2' },
};

const colorClasses = {
  red: ['bg-red-600', 'bg-red-500', 'bg-red-600', 'bg-red-500'],
  blue: ['bg-blue-600', 'bg-blue-500', 'bg-blue-600', 'bg-blue-500'],
  yellow: ['bg-yellow-500', 'bg-yellow-400', 'bg-yellow-500', 'bg-yellow-400'],
  green: ['bg-green-600', 'bg-green-500', 'bg-green-600', 'bg-green-500'],
  multi: ['bg-red-600', 'bg-blue-600', 'bg-yellow-500', 'bg-green-600'],
};

export function BrickSpinner({ size = 'md', color = 'multi' }: BrickSpinnerProps) {
  const colors = colorClasses[color];
  const { brick, stud } = brickSizes[size];

  return (
    <div className={`${sizeClasses[size]} relative`}>
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0.5 animate-spin" style={{ animationDuration: '1.5s' }}>
        {colors.map((colorClass, index) => (
          <div
            key={index}
            className={`${brick} ${colorClass} rounded-sm relative shadow-md`}
            style={{
              animationDelay: `${index * 0.15}s`,
            }}
          >
            <div
              className={`absolute -top-0.5 left-1/2 -translate-x-1/2 ${stud} ${colorClass} rounded-full shadow-inner`}
              style={{ filter: 'brightness(1.1)' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function BrickStackSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const brickHeights = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  const containerHeights = {
    sm: 'h-12',
    md: 'h-16',
    lg: 'h-20',
  };

  const widths = {
    sm: 'w-8',
    md: 'w-12',
    lg: 'w-16',
  };

  const colors = ['bg-red-600', 'bg-yellow-500', 'bg-blue-600', 'bg-green-600'];

  return (
    <div className={`${containerHeights[size]} ${widths[size]} relative flex flex-col-reverse items-center justify-start`}>
      {colors.map((color, index) => (
        <div
          key={index}
          className={`${widths[size]} ${brickHeights[size]} ${color} rounded-sm relative animate-brick-stack shadow-md`}
          style={{
            animationDelay: `${index * 0.2}s`,
            zIndex: colors.length - index,
          }}
        >
          <div className="absolute -top-1 left-1/4 w-2 h-1 bg-inherit rounded-full" style={{ filter: 'brightness(1.1)' }} />
          <div className="absolute -top-1 right-1/4 w-2 h-1 bg-inherit rounded-full" style={{ filter: 'brightness(1.1)' }} />
        </div>
      ))}
    </div>
  );
}

export function BrickBuildSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const containerSizes = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  };

  const brickSizes = {
    sm: 'w-4 h-2',
    md: 'w-6 h-3',
    lg: 'w-8 h-4',
  };

  return (
    <div className={`${containerSizes[size]} relative flex items-center justify-center`}>
      <div className="relative">
        <div
          className={`${brickSizes[size]} bg-red-600 rounded-sm absolute animate-bounce-subtle shadow-lg`}
          style={{ animationDelay: '0s', top: '0', left: '0' }}
        >
          <div className="absolute -top-0.5 left-1/4 w-1.5 h-1 bg-red-500 rounded-full" />
          <div className="absolute -top-0.5 right-1/4 w-1.5 h-1 bg-red-500 rounded-full" />
        </div>
        <div
          className={`${brickSizes[size]} bg-blue-600 rounded-sm absolute animate-bounce-subtle shadow-lg`}
          style={{ animationDelay: '0.2s', top: '50%', left: '25%' }}
        >
          <div className="absolute -top-0.5 left-1/4 w-1.5 h-1 bg-blue-500 rounded-full" />
          <div className="absolute -top-0.5 right-1/4 w-1.5 h-1 bg-blue-500 rounded-full" />
        </div>
        <div
          className={`${brickSizes[size]} bg-yellow-500 rounded-sm absolute animate-bounce-subtle shadow-lg`}
          style={{ animationDelay: '0.4s', top: '100%', left: '50%' }}
        >
          <div className="absolute -top-0.5 left-1/4 w-1.5 h-1 bg-yellow-400 rounded-full" />
          <div className="absolute -top-0.5 right-1/4 w-1.5 h-1 bg-yellow-400 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function SingleBrickSpinner({ color = 'red' }: { color?: 'red' | 'blue' | 'yellow' | 'green' }) {
  const colorMap = {
    red: { main: 'bg-red-600', stud: 'bg-red-500' },
    blue: { main: 'bg-blue-600', stud: 'bg-blue-500' },
    yellow: { main: 'bg-yellow-500', stud: 'bg-yellow-400' },
    green: { main: 'bg-green-600', stud: 'bg-green-500' },
  };

  const { main, stud } = colorMap[color];

  return (
    <div className="relative w-8 h-5">
      <div className={`w-8 h-4 ${main} rounded-sm shadow-lg animate-pulse`}>
        <div className={`absolute -top-1 left-1 w-2.5 h-1.5 ${stud} rounded-full shadow-inner`} />
        <div className={`absolute -top-1 right-1 w-2.5 h-1.5 ${stud} rounded-full shadow-inner`} />
      </div>
    </div>
  );
}
