import { clsx } from "clsx";

const KEYS = [
  { note: 'C3', freq: 130.81, isBlack: false },
  { note: 'C#3', freq: 138.59, isBlack: true },
  { note: 'D3', freq: 146.83, isBlack: false },
  { note: 'D#3', freq: 155.56, isBlack: true },
  { note: 'E3', freq: 164.81, isBlack: false },
  { note: 'F3', freq: 174.61, isBlack: false },
  { note: 'F#3', freq: 185.00, isBlack: true },
  { note: 'G3', freq: 196.00, isBlack: false },
  { note: 'G#3', freq: 207.65, isBlack: true },
  { note: 'A3', freq: 220.00, isBlack: false },
  { note: 'A#3', freq: 233.08, isBlack: true },
  { note: 'B3', freq: 246.94, isBlack: false },
  { note: 'C4', freq: 261.63, isBlack: false },
  { note: 'C#4', freq: 277.18, isBlack: true },
  { note: 'D4', freq: 293.66, isBlack: false },
  { note: 'D#4', freq: 311.13, isBlack: true },
  { note: 'E4', freq: 329.63, isBlack: false },
  { note: 'F4', freq: 349.23, isBlack: false },
  { note: 'F#4', freq: 369.99, isBlack: true },
  { note: 'G4', freq: 392.00, isBlack: false },
  { note: 'G#4', freq: 415.30, isBlack: true },
  { note: 'A4', freq: 440.00, isBlack: false },
  { note: 'A#4', freq: 466.16, isBlack: true },
  { note: 'B4', freq: 493.88, isBlack: false },
  { note: 'C5', freq: 523.25, isBlack: false },
];

interface KeyboardProps {
  onPlayNote: (freq: number) => void;
}

export function Keyboard({ onPlayNote }: KeyboardProps) {
  return (
    <>
      <div className="flex-1 flex p-1 gap-1 items-stretch max-w-full">
        <div className="w-12 h-full bg-slate-800/50 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500 flex-shrink-0 h-full" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
          OCT 3-5
        </div>
        <div className="flex-1 flex gap-px relative">
          {KEYS.map((key, i) => {
            if (key.isBlack) return null;

            const nextKey = KEYS[i + 1];
            const hasBlack = nextKey && nextKey.isBlack;

            return (
              <div key={key.note} className="flex-1 flex h-full relative">
                <button
                  onMouseDown={() => onPlayNote(key.freq)}
                  onMouseEnter={(e) => {
                     if (e.buttons === 1) onPlayNote(key.freq);
                  }}
                  className="w-full bg-slate-100 rounded-b border-x border-slate-300 shadow-inner flex items-end justify-center pb-2 text-[10px] text-slate-400 font-bold hover:bg-slate-200 cursor-pointer outline-none active:bg-slate-300"
                >
                  {i === 0 ? 'C3' : ''}
                </button>
                {hasBlack && (
                  <button
                    onMouseDown={() => onPlayNote(nextKey.freq)}
                    onMouseEnter={(e) => {
                       if (e.buttons === 1) onPlayNote(nextKey.freq);
                    }}
                    className="absolute top-0 -right-3 w-6 h-2/3 bg-slate-900 rounded-b z-10 border border-slate-700 shadow-lg hover:bg-black cursor-pointer outline-none active:bg-slate-950"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="h-8 bg-slate-900 px-4 flex items-center justify-between text-[10px] font-mono text-slate-500 tracking-wider flex-none">
        <div>STATUS: <span className="text-emerald-500">READY</span> | DRIVER: WEB AUDIO API (v2.4)</div>
        <div>LATENCY: 12ms | CPU: 14% | VOICES: 08</div>
      </div>
    </>
  );
}
