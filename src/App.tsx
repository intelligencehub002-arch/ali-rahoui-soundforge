/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Square, Circle, Music, Settings, Download } from 'lucide-react';
import { engine } from './lib/audioEngine';
import { AppState, Genre } from './types';
import { ToneGrid } from './components/ToneGrid';
import { Keyboard } from './components/Keyboard';
import { FXRack } from './components/FXRack';

export default function App() {
  const [state, setState] = useState<AppState>({
    isPlaying: false,
    bpm: 120,
    genre: 'electronic',
    isRecording: false,
    recordingUrl: null,
    masterVolume: 0.7,
    fx: { delay: 0, reverb: 0, distortion: 0 }
  });

  const [grid, setGrid] = useState<boolean[][]>(engine.grid);
  const [currentStep, setCurrentStep] = useState(0);
  const [showExport, setShowExport] = useState(false);

  useEffect(() => {
    // Connect engine callbacks
    engine.onStepChange = (step) => setCurrentStep(step);
    engine.onRecordingComplete = (url) => {
      setState(s => ({ ...s, recordingUrl: url }));
      setShowExport(true);
    };

    return () => {
      engine.onStepChange = null;
      engine.onRecordingComplete = null;
    };
  }, []);

  useEffect(() => {
    engine.bpm = state.bpm;
    engine.genre = state.genre;
    engine.setVolume(state.masterVolume);
    engine.setFx('delay', state.fx.delay);
    engine.setFx('reverb', state.fx.reverb);
    engine.setFx('distortion', state.fx.distortion);
  }, [state]);

  const togglePlayback = () => {
    engine.togglePlayback();
    setState(s => ({ ...s, isPlaying: engine.isPlaying }));
  };

  const toggleRecording = () => {
    if (!state.isRecording) {
      engine.startRecording();
      setState(s => ({ ...s, isRecording: true, recordingUrl: null }));
      setShowExport(false);
    } else {
      engine.stopRecording();
      setState(s => ({ ...s, isRecording: false }));
    }
  };

  const toggleGrid = (row: number, col: number) => {
    setGrid(prev => {
      const g = [...prev.map(r => [...r])];
      g[row][col] = !g[row][col];
      engine.grid = g;
      return g;
    });
  };

  return (
    <div className="flex flex-col h-screen bg-[#0F172A] text-slate-200 font-sans selection:bg-indigo-500/30 overflow-hidden relative select-none">
      {/* Top Bar */}
      <header className="h-16 flex-none bg-[#1E293B] border-b border-slate-700 flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center font-bold text-white text-sm tracking-tighter shadow-sm">SF</div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              SOUND<span className="text-indigo-400">FORGE</span>
            </h1>
          </div>
          
          <div className="h-8 w-px bg-slate-700" />
          
          <div className="flex items-center gap-3">
            <button 
              onClick={togglePlayback}
              className="w-10 h-10 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded-full transition-colors outline-none"
            >
              {state.isPlaying ? <Square className="w-4 h-4 fill-white text-white" /> : <Play className="w-4 h-4 ml-0.5 fill-white text-white" />}
            </button>
            <button 
              onClick={toggleRecording}
              className={`px-4 py-2 rounded-full flex items-center gap-2 transition-colors border ${
                state.isRecording 
                  ? 'bg-red-600/20 text-red-500 border-red-500/50 hover:bg-red-600/30' 
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-slate-300'
              }`}
            >
              <div className={`w-3 h-3 rounded-full ${state.isRecording ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-pulse' : 'bg-slate-500'}`} />
              <span className="text-xs font-bold uppercase tracking-wider">{state.isRecording ? 'REC' : 'Record'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 mb-1">Tempo</span>
            <div className="flex items-center gap-3">
              <input 
                type="range" min="60" max="200" step="1" value={state.bpm}
                onChange={e => setState(s => ({ ...s, bpm: parseInt(e.target.value) }))}
                className="w-20 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-400"
              />
              <span className="font-mono text-xl text-indigo-400 leading-none">{state.bpm.toFixed(2)}</span>
              <span className="text-[10px] text-slate-500 font-bold uppercase">BPM</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 mb-1">Preset</span>
            <select
              value={state.genre}
              onChange={e => setState(s => ({ ...s, genre: e.target.value as Genre }))}
              className="bg-slate-800 px-4 py-1.5 rounded border border-slate-700 text-sm font-medium uppercase text-white outline-none cursor-pointer hover:border-slate-500 focus:border-indigo-500 appearance-none"
            >
              <option value="electronic">⚡ Electronic</option>
              <option value="rock">🎸 Rock</option>
              <option value="pop">🎤 Pop</option>
            </select>
          </div>
          
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold text-slate-500 mb-1">Status</span>
            <span className="font-mono text-sm text-emerald-500 tracking-widest mt-1">READY</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar (FX Rack & Master) */}
        <aside className="w-64 flex-none bg-[#0F172A] border-r border-slate-700 flex flex-col p-4 gap-4 overflow-y-auto">
          <FXRack 
            delay={state.fx.delay} 
            reverb={state.fx.reverb} 
            distortion={state.fx.distortion}
            onChange={(type, val) => setState(s => ({ ...s, fx: { ...s.fx, [type]: val } }))} 
          />
          
          <section className="mt-8">
            <h2 className="text-[11px] uppercase font-bold text-slate-500 mb-3 tracking-widest">Master Levels</h2>
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-slate-500">
                   <span>VOL</span>
                   <span className="font-mono text-slate-400">{Math.round(state.masterVolume * 100)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.01" value={state.masterVolume}
                  onChange={(e) => setState(s => ({ ...s, masterVolume: parseFloat(e.target.value) }))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400"
                />
              </div>
            </div>
          </section>
        </aside>

        {/* Center Grid Area */}
        <section className="flex-1 flex flex-col bg-[#111827] relative min-w-0">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none" style={{ backgroundImage: "radial-gradient(#6366f1 1px, transparent 0)", backgroundSize: "24px 24px" }} />
          
          <div className="flex-1 overflow-auto flex items-center justify-center p-6 z-10">
            <ToneGrid grid={grid} currentStep={currentStep} onToggle={toggleGrid} />
          </div>
          
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-4 text-xs font-bold text-slate-500 z-10">
             <span className="flex items-center gap-2"><div className="w-2 h-2 bg-indigo-500 rounded-sm" /> ACTIVE TONE</span>
             <span className="flex items-center gap-2"><div className="w-2 h-2 bg-slate-800 border border-slate-700 rounded-sm" /> EMPTY SLOT</span>
          </div>
        </section>
      </main>

      {/* Bottom Keyboard */}
      <footer className="h-[180px] flex-none bg-[#1E293B] border-t border-slate-700 flex flex-col relative z-20">
         <Keyboard onPlayNote={(f) => engine.playNote(f, false, undefined)} />
      </footer>

      {/* Export Modal Overlay */}
      {showExport && state.recordingUrl && (
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
               <Download className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Track Rendered!</h2>
            <p className="text-slate-400 mb-8 text-sm">Your live session has been encoded successfully.</p>
            <div className="flex gap-4 w-full">
              <button 
                onClick={() => setShowExport(false)}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-colors"
              >
                Close
              </button>
              <a 
                href={state.recordingUrl} 
                download="soundforge-session.webm"
                onClick={() => setShowExport(false)}
                className="flex-1 px-4 py-3 rounded-xl bg-indigo-500 text-white hover:bg-indigo-400 font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
              >
                Save Audio
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
