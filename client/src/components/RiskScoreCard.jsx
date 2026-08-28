import React from 'react';

function RiskScoreCard({ score = 0 }) {
  const roundedScore = Math.min(Math.max(Math.round(score), 0), 100);
  
  // Circle progress calculations
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (roundedScore / 100) * circumference;

  // Determine color matching risk severity
  const getRiskColor = (val) => {
    if (val >= 70) return '#ef4444'; // Crimson
    if (val >= 40) return '#f59e0b'; // Amber Orange
    if (val >= 15) return '#fbbf24'; // Yellow
    return '#10b981'; // Emerald Green
  };

  const currentColor = getRiskColor(roundedScore);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', position: 'relative' }}>
      <div style={{ position: 'relative', width: '150px', height: '150px' }}>
        {/* SVG gauge */}
        <svg width="150" height="150" style={{ transform: 'rotate(-90deg)' }}>
          {/* Background circle */}
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth={strokeWidth}
          />
          {/* Progress circle */}
          <circle
            cx="75"
            cy="75"
            r={radius}
            fill="transparent"
            stroke={currentColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
          />
        </svg>
        {/* Core display text */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          fontFamily: 'Outfit, sans-serif'
        }}>
          <span style={{ fontSize: '2.25rem', fontWeight: '800', color: '#ffffff' }}>
            {roundedScore}
          </span>
          <span style={{ fontSize: '0.8rem', color: '#9ca3af', fontWeight: '500', marginTop: '-4px' }}>
            Threat Index
          </span>
        </div>
      </div>
    </div>
  );
}

export default RiskScoreCard;
