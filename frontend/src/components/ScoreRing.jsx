import { getScoreMeta } from "../constants/options";

function ScoreRing({
  score = 0,
  size = 76,
  strokeWidth = 6,
  showSuffix = true,
  label,
}) {
  const safeScore = Math.max(0, Math.min(100, Math.round(score)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safeScore / 100) * circumference;
  const { stroke } = getScoreMeta(safeScore);

  return (
    <div
      className="relative shrink-0 inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#27272A"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`tabular-nums font-semibold text-[#FAFAFA] ${
            size >= 110 ? "text-2xl" : size >= 70 ? "text-sm" : "text-xs"
          }`}
        >
          {safeScore}
          {showSuffix ? "%" : ""}
        </span>
        {label && (
          <span className="text-[10px] uppercase tracking-wider text-zinc-400">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}

export default ScoreRing;
