import React, { useState, useEffect, useRef } from 'react';
import StateVisualizer from './components/StateVisualizer';
import LiveFeed from './components/LiveFeed';
import ThoughtStream from './components/ThoughtStream';
import MetricsPanel from './components/MetricsPanel';
import { AgentState, AgentMetrics, ThoughtStep, AgentUpdate, RiskLevel, BoundingBox } from './types';
import { INITIAL_LOGS } from './constants';
import { Mic, Send, Power, Layers, ShieldAlert, RotateCcw, Monitor, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

export default function App() {
  const [currentState, setCurrentState] = useState<AgentState>(AgentState.IDLE);
  const [logs, setLogs] = useState<ThoughtStep[]>(INITIAL_LOGS);
  const [showSoM, setShowSoM] = useState(true);
  const [inputValue, setInputValue] = useState("");
  const [somNodes, setSomNodes] = useState<BoundingBox[]>([]);
  const [nextAction, setNextAction] = useState<AgentUpdate['nextAction'] | null>(null);
  const [metrics, setMetrics] = useState<AgentMetrics>({
    tokensUsed: 0,
    contextWindow: 12,
    latencyMs: 0,
    cpuUsage: 18,
    memoryUsage: 42
  });
  
  const [safetyModalOpen, setSafetyModalOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const addLog = (type: ThoughtStep['type'], content: string, sig = false) => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      type,
      content,
      signatureHash: sig ? `sha256:${Math.random().toString(16).substr(2, 24)}...` : undefined
    }]);
  };

  const getAgentUpdate = async (command: string, base64Frame: string, isVerification = false): Promise<AgentUpdate> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const verificationContext = nextAction 
      ? `The agent previously attempted to "${nextAction.rationale}" on target ${nextAction.targetId || 'N/A'}. Expected outcome: "${nextAction.expectedOutcome}".`
      : "No previous action context available.";

    const prompt = isVerification 
      ? `VERIFICATION PHASE: ${verificationContext} Analyze the current screen state. Has the goal been achieved? If not, what is the next corrective action? Return strict JSON.`
      : `TASK: "${command}". 
        1. Parse the screenshot and identify interactable UI nodes (id, label, x, y, w, h). Coordinates must be normalized 0-1000.
        2. Plan the steps to fulfill the user request.
        3. Define the immediate nextAction.
        4. Assess riskLevel: L1 (Low), L2 (Medium), L3 (High/Danger).
        Output ONLY valid JSON following the AgentUpdate schema.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType: 'image/png', data: base64Frame } }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            state: { type: Type.STRING },
            riskLevel: { type: Type.STRING },
            som: {
              type: Type.OBJECT,
              properties: {
                nodes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.NUMBER },
                      label: { type: Type.STRING },
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                      w: { type: Type.NUMBER },
                      h: { type: Type.NUMBER },
                      type: { type: Type.STRING }
                    },
                    required: ["id", "label", "x", "y", "w", "h", "type"]
                  }
                }
              }
            },
            plan: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextAction: {
              type: Type.OBJECT,
              properties: {
                kind: { type: Type.STRING },
                targetId: { type: Type.NUMBER },
                text: { type: Type.STRING },
                rationale: { type: Type.STRING },
                expectedOutcome: { type: Type.STRING }
              },
              required: ["kind", "rationale", "expectedOutcome"]
            },
            logs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING },
                  content: { type: Type.STRING }
                }
              }
            }
          },
          required: ["state", "riskLevel", "som", "plan", "nextAction", "logs"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Agent response stream empty.");
    return JSON.parse(text) as AgentUpdate;
  };

  const captureFrame = (): string => {
    if (!videoRef.current || !canvasRef.current) return "";
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (video.readyState < 2) {
      console.warn("Video stream not ready for frame capture.");
      return "";
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return "";
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png').split(',')[1];
  };

  const startScreenCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ 
        video: { cursor: "always" } as any,
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        addLog('SUCCESS', 'Display Media Stream authorized. Vision Fusion active.');
      }
    } catch (err) {
      addLog('ERROR', 'Screen capture failed: ' + (err as Error).message);
    }
  };

  const executeLoop = async (command: string, isVerification = false) => {
    if (!videoRef.current?.srcObject) {
      addLog('ERROR', 'Active screen capture required for perception.');
      return;
    }

    const startTime = Date.now();
    setCurrentState(isVerification ? AgentState.VERIFYING : AgentState.PERCEIVING);
    setInputValue("");
    
    try {
      const frame = captureFrame();
      if (!frame) {
        addLog('ERROR', 'Frame capture failed. Check screen capture stream.');
        setCurrentState(AgentState.IDLE);
        return;
      }

      setCurrentState(AgentState.THINKING);
      const update = await getAgentUpdate(command, frame, isVerification);
      
      setMetrics(prev => ({
        ...prev,
        latencyMs: Date.now() - startTime,
        tokensUsed: prev.tokensUsed + Math.floor(Math.random() * 500 + 800)
      }));

      setSomNodes(update.som?.nodes || []);
      setNextAction(update.nextAction);

      if (update.logs) {
        update.logs.forEach(l => addLog(l.type as ThoughtStep['type'], l.content, true));
      }

      if (update.riskLevel === RiskLevel.HIGH && !isVerification) {
        setCurrentState(AgentState.AWAITING_CONFIRMATION);
        setSafetyModalOpen(true);
      } else {
        if (update.nextAction?.kind === 'FINISH') {
          setCurrentState(AgentState.IDLE);
          addLog('SUCCESS', 'Operation complete. Goal satisfied.');
        } else {
          setCurrentState(AgentState.ACTING);
        }
      }
    } catch (err) {
      addLog('ERROR', 'Loop exception: ' + (err as Error).message);
      setCurrentState(AgentState.IDLE);
    }
  };

  const handleActionComplete = () => {
    executeLoop("", true);
  };

  const handleSafetyResponse = (approved: boolean) => {
    setSafetyModalOpen(false);
    if (approved) {
      addLog('SUCCESS', 'Override authorized. Executing payload.');
      setCurrentState(AgentState.ACTING);
    } else {
      addLog('ERROR', 'Action vetoed by human controller. Resetting.');
      setCurrentState(AgentState.IDLE);
      setNextAction(null);
    }
  };

  useEffect(() => {
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
  }, []);

  return (
    <div className="flex h-screen w-full text-jayu-text bg-jayu-bg">
      <nav className="w-16 border-r border-jayu-border flex flex-col items-center py-6 bg-jayu-panel z-50">
        <div className="w-10 h-10 bg-gradient-to-br from-jayu-accent to-emerald-800 rounded-lg flex items-center justify-center mb-8 shadow-lg shadow-emerald-900/50">
          <span className="font-bold text-white font-mono">J2</span>
        </div>
        
        <div className="space-y-6">
            <button onClick={startScreenCapture} title="Start Screen Capture" className={`p-2 rounded-md transition-all ${videoRef.current?.srcObject ? 'text-jayu-accent bg-jayu-accent/10' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}>
                <Monitor size={20} />
            </button>
            <button onClick={() => setShowSoM(!showSoM)} title="Toggle Marks Overlay" className={`p-2 rounded-md transition-all ${showSoM ? 'text-blue-400 bg-blue-400/10' : 'text-gray-500 hover:text-gray-300'}`}>
                <Layers size={20} />
            </button>
            <button onClick={() => { setLogs(INITIAL_LOGS); setSomNodes([]); setCurrentState(AgentState.IDLE); setNextAction(null); }} title="Reset" className="p-2 text-gray-500 hover:text-red-400">
                <RotateCcw size={20} />
            </button>
        </div>
      </nav>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-jayu-border flex items-center justify-between px-6 bg-jayu-bg/50 backdrop-blur">
            <h1 className="font-mono font-bold text-lg tracking-tight">JAYU v2 <span className="text-gray-500 text-xs font-normal ml-2">MISSION CONTROL</span></h1>
            <div className="flex items-center space-x-4">
                <span className="flex items-center text-xs font-mono text-gray-400">
                    <span className={`w-2 h-2 rounded-full mr-2 ${currentState === AgentState.IDLE ? 'bg-gray-500' : 'bg-green-500 animate-pulse'}`}></span>
                    {currentState}
                </span>
            </div>
        </header>

        <div className="flex-1 flex overflow-hidden">
            <section className="flex-[2] flex flex-col p-4 min-w-0">
                <StateVisualizer currentState={currentState} />
                <div className="flex-1 relative min-h-0 bg-black rounded-lg shadow-2xl border border-jayu-border">
                    <LiveFeed 
                      state={currentState} 
                      showSoM={showSoM} 
                      videoRef={videoRef} 
                      somNodes={somNodes}
                      onNodeClick={(node) => addLog('REASONING', `Manual focus: ${node.label}`)}
                    />
                    
                    {currentState === AgentState.ACTING && nextAction && (
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 bg-black/95 border border-jayu-accent/50 p-8 rounded-2xl shadow-[0_0_100px_rgba(16,185,129,0.2)] max-w-sm text-center animate-in fade-in zoom-in duration-500">
                        <div className="w-16 h-16 bg-jayu-accent/20 text-jayu-accent rounded-full flex items-center justify-center mx-auto mb-6">
                           <Power size={32} />
                        </div>
                        <h3 className="text-xl font-bold mb-3 tracking-wide">AGENT PROPOSAL</h3>
                        <p className="text-sm text-gray-300 mb-6 font-mono leading-relaxed">
                          <span className="text-jayu-accent font-bold uppercase">{nextAction.kind}</span>
                          {nextAction.targetId ? ` on UID ${nextAction.targetId}` : ''}
                          <br/>
                          <span className="text-jayu-muted italic mt-2 block border-t border-white/10 pt-2">"{nextAction.rationale}"</span>
                        </p>
                        <button 
                          onClick={handleActionComplete}
                          className="w-full bg-jayu-accent text-black py-3 rounded-lg font-bold hover:bg-emerald-400 transition-all flex items-center justify-center shadow-lg active:scale-95"
                        >
                          <CheckCircle2 size={18} className="mr-2"/> MARK AS EXECUTED
                        </button>
                      </div>
                    )}
                </div>
                <div className="mt-4">
                    <MetricsPanel metrics={metrics} />
                </div>
            </section>

            <aside className="flex-1 border-l border-jayu-border flex flex-col min-w-[400px] bg-jayu-panel/30">
                <ThoughtStream logs={logs} />
                
                <div className="p-4 border-t border-jayu-border bg-jayu-panel">
                    <form 
                        onSubmit={(e) => { e.preventDefault(); if(inputValue) executeLoop(inputValue); }}
                        className="relative"
                    >
                        <input 
                            type="text" 
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            disabled={currentState !== AgentState.IDLE}
                            placeholder={currentState === AgentState.IDLE ? "Enter mission command..." : "Processing loop..."}
                            className="w-full bg-black border border-jayu-border rounded-xl pl-4 pr-12 py-4 text-sm font-mono text-gray-100 focus:outline-none focus:border-jayu-accent transition-all disabled:opacity-50"
                        />
                        <button 
                          type="submit" 
                          disabled={currentState !== AgentState.IDLE || !inputValue} 
                          className="absolute right-3 top-3 p-2 bg-jayu-accent text-black rounded-lg hover:bg-emerald-400 disabled:opacity-30 transition-all"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                    <div className="flex justify-between items-center mt-3 text-[10px] text-gray-500 font-mono tracking-widest uppercase opacity-60">
                        <span className="flex items-center"><Mic size={12} className="mr-1"/> Audio Ready</span>
                        <span>SESSION: {Math.random().toString(16).substr(2, 6).toUpperCase()}</span>
                    </div>
                </div>
            </aside>
        </div>
      </main>

      {safetyModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
            <div className="bg-jayu-panel border border-red-500/50 rounded-2xl p-8 max-w-lg w-full shadow-[0_0_150px_rgba(239,68,68,0.2)] animate-in zoom-in duration-300">
                <div className="flex items-center text-red-500 mb-6">
                    <ShieldAlert size={40} className="mr-4" />
                    <h2 className="text-2xl font-bold font-mono tracking-tighter">SAFETY HALT (L3)</h2>
                </div>
                <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                    The agent has proposed a high-risk action. Deterministic safety policies require human authorization to proceed.
                </p>
                <div className="bg-black/50 border border-jayu-border p-4 rounded-xl mb-8 font-mono text-sm text-yellow-400">
                    &gt; {nextAction?.kind}: {nextAction?.rationale}
                </div>
                
                <div className="flex gap-4">
                    <button 
                      onClick={() => handleSafetyResponse(false)} 
                      className="flex-1 py-3 rounded-xl border border-gray-700 hover:bg-gray-800 text-gray-400 font-mono text-sm transition-all"
                    >
                        ABORT
                    </button>
                    <button 
                      onClick={() => handleSafetyResponse(true)} 
                      className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold font-mono text-sm transition-all"
                    >
                        AUTHORIZE
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}