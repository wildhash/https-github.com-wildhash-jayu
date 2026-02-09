import React from 'react';
import { AgentState } from '../types';
import { Activity, Eye, Cpu, MousePointer2, ShieldCheck, AlertOctagon } from 'lucide-react';

interface StateVisualizerProps {
  currentState: AgentState;
}

const StateVisualizer: React.FC<StateVisualizerProps> = ({ currentState }) => {
  const states = [
    { key: AgentState.IDLE, label: 'IDLE', icon: Activity, color: 'text-gray-400', bg: 'bg-gray-400/10' },
    { key: AgentState.PERCEIVING, label: 'PERCEIVING', icon: Eye, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { key: AgentState.THINKING, label: 'DEEP THINK', icon: Cpu, color: 'text-purple-400', bg: 'bg-purple-400/10' },
    { key: AgentState.ACTING, label: 'ACTING', icon: MousePointer2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { key: AgentState.VERIFYING, label: 'VERIFYING (VAV)', icon: ShieldCheck, color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { key: AgentState.AWAITING_CONFIRMATION, label: 'SAFETY HALT', icon: AlertOctagon, color: 'text-red-500', bg: 'bg-red-500/10' },
  ];

  return (
    <div className="flex items-center space-x-2 p-2 bg-jayu-panel border border-jayu-border rounded-lg mb-4 overflow-x-auto">
      {states.map((s) => {
        const isActive = currentState === s.key;
        return (
          <div
            key={s.key}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-mono transition-all duration-300 ${
              isActive 
                ? `${s.bg} ${s.color} border border-current shadow-[0_0_10px_rgba(0,0,0,0.3)]` 
                : 'text-gray-600 opacity-50 grayscale'
            }`}
          >
            <s.icon size={14} />
            <span className="font-bold whitespace-nowrap">{s.label}</span>
            {isActive && <span className="flex h-2 w-2 rounded-full bg-current animate-pulse ml-2"></span>}
          </div>
        );
      })}
    </div>
  );
};

export default StateVisualizer;