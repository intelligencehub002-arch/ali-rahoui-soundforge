import { clsx } from "clsx";

interface ToneGridProps {
  grid: boolean[][];
  currentStep: number;
  onToggle: (row: number, col: number) => void;
}

export function ToneGrid({ grid, currentStep, onToggle }: ToneGridProps) {
  return (
    <div className="flex flex-col gap-1 z-10 w-full max-w-4xl mx-auto items-center">
      <div className="flex mb-2 px-1 gap-1" style={{ width: 'fit-content' }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <span 
            key={i} 
            className={clsx(
              "text-[10px] font-mono w-8 text-center transition-colors", 
              currentStep === i ? "text-indigo-400 font-bold" : "text-slate-500"
            )}
          >
            {(i + 1).toString().padStart(2, '0')}
          </span>
        ))}
      </div>
      <div 
        className="grid gap-1 bg-slate-900/50 p-2 border border-slate-700/50 rounded-lg"
        style={{ gridTemplateColumns: "repeat(16, minmax(0, 1fr))" }}
      >
        {grid.map((row, rowIdx) =>
          row.map((isActive, colIdx) => {
            const isPlaying = currentStep === colIdx;
            return (
              <button
                key={`${rowIdx}-${colIdx}`}
                onClick={() => onToggle(rowIdx, colIdx)}
                className={clsx(
                  "w-8 h-8 rounded-sm transition-all duration-100 outline-none cursor-pointer",
                  isActive
                    ? "bg-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.6)] border border-transparent"
                    : "bg-slate-800/40 border border-slate-700/50 hover:bg-slate-700/50",
                  isPlaying && !isActive && "bg-slate-700/80 shadow-[0_0_8px_rgba(255,255,255,0.1)] border-slate-600",
                  isPlaying && isActive && "bg-indigo-400 scale-110 saturate-150 shadow-[0_0_16px_rgba(129,140,248,1)] z-10 relative"
                )}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
