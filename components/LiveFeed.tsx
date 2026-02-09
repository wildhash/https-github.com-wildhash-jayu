import React from 'react';
import { BoundingBox, AgentState } from '../types';
import { Scan, Layers } from 'lucide-react';

interface LiveFeedProps {
  state: AgentState;
  showSoM: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  somNodes: BoundingBox[];
  onNodeClick: (node: BoundingBox) => void;
}

const LiveFeed: React.FC<LiveFeedProps> = ({ state, showSoM, videoRef, somNodes, onNodeClick }) => {
  return (
    <div className="relative w-full h-full bg-black rounded-lg overflow-hidden border border-jayu-border group">
      {/* Header Overlay */}
      <div className="absolute top-0 left-0 right-0 p-2 bg-gradient-to-b from-black/80 to-transparent z-20 flex justify-between items-start pointer-events-none">
        <div className="flex space-x-2">
            <div className="bg-black/60 backdrop-blur border border-jayu-border px-2 py-1 rounded text-xs font-mono text-jayu-accent flex items-center">
                <div className={`w-2 h-2 rounded-full mr-2 ${videoRef.current?.srcObject ? 'bg-red-500 animate-pulse' : 'bg-gray-600'}`}></div>
                LIVE: MSS + AX FUSION
            </div>
            <div className="bg-black/60 backdrop-blur border border-jayu-border px-2 py-1 rounded text-xs font-mono text-gray-400">
                1920x1080 (Logical)
            </div>
        </div>
        {showSoM && (
            <div className="bg-blue-500/20 backdrop-blur border border-blue-500/50 px-2 py-1 rounded text-xs font-mono text-blue-300 flex items-center">
                <Layers size={12} className="mr-1" /> SoM V2 ACTIVE
            </div>
        )}
      </div>

      {/* Main Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-contain opacity-90 bg-zinc-900"
      />

      {/* Placeholder for no stream */}
      {!videoRef.current?.srcObject && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-jayu-muted">
            <Scan size={48} className="mb-4 opacity-20" />
            <p className="font-mono text-sm">AWAITING SCREEN CAPTURE SOURCE</p>
        </div>
      )}

      {/* Perception Scan Line */}
      {(state === AgentState.PERCEIVING || state === AgentState.VERIFYING) && (
        <div className="absolute left-0 w-full h-1 bg-jayu-accent shadow-[0_0_15px_rgba(16,185,129,0.8)] z-10 opacity-70 animate-scan" />
      )}

      {/* Set-of-Marks Overlay */}
      {showSoM && somNodes.length > 0 && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          {somNodes.map((node) => (
            <div
              key={node.id}
              onClick={() => onNodeClick(node)}
              className="absolute pointer-events-auto cursor-crosshair transition-all duration-200 hover:bg-jayu-accent/10 border border-yellow-500/40 hover:border-jayu-accent"
              style={{
                left: `${(node.x / 1000) * 100}%`,
                top: `${(node.y / 1000) * 100}%`,
                width: `${(node.w / 1000) * 100}%`,
                height: `${(node.h / 1000) * 100}%`,
              }}
            >
              {/* Tag Label */}
              <div className="absolute -top-5 left-0 bg-black text-white text-[10px] font-mono px-1.5 py-0.5 border border-yellow-500 rounded-sm shadow-sm flex items-center">
                <span className="text-yellow-400 font-bold mr-1">{node.id}</span>
                <span className="whitespace-nowrap text-gray-300">
                  {node.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="absolute bottom-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="bg-black/80 backdrop-blur text-xs font-mono text-gray-500 px-2 py-1 rounded border border-gray-800">
             AX NODES: {somNodes.length} | LATENCY: {state === AgentState.IDLE ? '0' : '---'}ms
          </div>
      </div>
    </div>
  );
};

export default LiveFeed;