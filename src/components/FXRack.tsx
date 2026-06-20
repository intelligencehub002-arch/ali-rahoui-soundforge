import { Sliders } from "lucide-react";

interface FXRackProps {
  delay: number;
  reverb: number;
  distortion: number;
  onChange: (type: 'delay' | 'reverb' | 'distortion', val: number) => void;
}

export function FXRack({ delay, reverb, distortion, onChange }: FXRackProps) {
  return (
    <section>
      <h2 className="text-[11px] uppercase font-bold text-slate-500 mb-6 tracking-widest">Audio FX Rack</h2>
      
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-bold text-slate-300">ECHO / DELAY</label>
            <div className={`w-10 h-5 rounded-full relative p-0.5 flex transition-colors ${delay > 0 ? 'bg-indigo-500 justify-end' : 'bg-slate-700 justify-start'}`}>
              <div className="w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
          <input 
            type="range" min="0" max="1" step="0.01" value={delay}
            onChange={(e) => onChange('delay', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-bold text-slate-300">REVERB</label>
            <div className={`w-10 h-5 rounded-full relative p-0.5 flex transition-colors ${reverb > 0 ? 'bg-indigo-500 justify-end' : 'bg-slate-700 justify-start'}`}>
              <div className="w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
          <input 
            type="range" min="0" max="1" step="0.01" value={reverb}
            onChange={(e) => onChange('reverb', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
          />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-bold text-slate-300">DISTORTION</label>
            <div className={`w-10 h-5 rounded-full relative p-0.5 flex transition-colors ${distortion > 0 ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'}`}>
              <div className="w-4 h-4 bg-white rounded-full"></div>
            </div>
          </div>
          <input 
            type="range" min="0" max="1" step="0.01" value={distortion}
            onChange={(e) => onChange('distortion', parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500 hover:accent-amber-400"
          />
        </div>
      </div>
    </section>
  );
}
