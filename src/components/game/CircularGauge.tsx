import React from 'react';

interface CircularGaugeProps {
  title: string;
  value: number;
  maxValue: number;
  criticalThreshold: number;
  safeColor: string;
  dangerColor: string;
  size: number;
}

export const CircularGauge: React.FC<CircularGaugeProps> = ({
  title,
  value,
  maxValue,
  criticalThreshold,
  safeColor,
  dangerColor,
  size
}) => {
  const radius = size / 2 - 8;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / maxValue) * circumference;
  const isCritical = value <= criticalThreshold;

  return (
    <div className="bg-gray-800 bg-opacity-20 rounded-xl p-3 text-center">
      <div className="text-white font-bold text-sm mb-2">{title}</div>
      
      <div className="relative mx-auto" style={{ width: size, height: size }}>
        {/* SVG圆环 */}
        <svg width={size} height={size} className="transform -rotate-90">
          {/* 背景圆环 */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="rgba(128, 128, 128, 0.3)"
            strokeWidth="8"
            fill="none"
          />
          {/* 进度圆环 */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={isCritical ? dangerColor : safeColor}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            strokeLinecap="round"
            fill="none"
            className="transition-all duration-600 ease-out"
          />
        </svg>
        
        {/* 中心数值 */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
          <div 
            className="font-mono font-bold"
            style={{ 
              fontSize: size * 0.2,
              color: isCritical ? dangerColor : 'white'
            }}
          >
            {Math.round(value)}
          </div>
          <div 
            className="text-gray-400"
            style={{ fontSize: size * 0.1 }}
          >
            /100
          </div>
        </div>
      </div>
    </div>
  );
};