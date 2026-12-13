export function FlowerProgress({ percent }: { percent: number }) {
  return (
    <svg className="flower-progress" viewBox="0 0 80 80" data-progress={percent} aria-hidden="true">
      <circle className="flower-ring-track" cx="40" cy="40" r="34" />
      <circle className="flower-ring-fill" cx="40" cy="40" r="34" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - percent} transform="rotate(-90 40 40)" />
      {Array.from({ length: 6 }, (_, index) => (
        <g key={index} transform={`rotate(${index * 60} 40 40)`}>
          <ellipse className="progress-petal" cx="40" cy="25" rx="7" ry="13"
            style={{ opacity: Math.max(0.2, Math.min(1, percent / 100 * 6 - index)), transform: `scale(${0.6 + percent / 250})` }} />
        </g>
      ))}
      <circle className="progress-pollen" cx="40" cy="40" r="7" />
    </svg>
  );
}
