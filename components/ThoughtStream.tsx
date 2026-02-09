import React, { useRef, useEffect } from 'react';
import { ThoughtStep } from '../types';
import { BrainCircuit, Terminal, CheckCircle2, AlertTriangle, Fingerprint, Search } from 'lucide-react';

interface ThoughtStreamProps {
  logs: ThoughtStep[];
}

const ThoughtStream: React.FC<ThoughtStreamProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getIcon = (type: ThoughtStep['type']) => {
    switch (type) {
      case 'PLAN': return <BrainCircuit size={14} className="text-purple-400" />;
      case 'REASONING': return <Search size={14} className="text-blue-400" />;
      case 'TOOL_CALL': return <Terminal size={14} className="text-yellow-400" />;
      case 'VERIFICATION': return <Fingerprint size={14} className="text-jayu-accent" />;
      case 'ERROR': return <AlertTriangle size={14} className="text-jayu-danger" />;
      case 'SUCCESS': return <CheckCircle2 size={14} className="text-green-500" />;
      default: return <Terminal size={14} />;
    }
  };

  return (
    <div className="h-full flex flex-col bg-jayu-bg">
      <div className="flex items-center justify-between px-4 py-3 border-b border-jayu-border bg-jayu-panel/50">
        <h3 className="text-sm font-bold font-mono text-gray-200 flex items-center">
          <Terminal size={16} className="mr-2 text-jayu-muted" />
          THOUGHT STREAM
        </h3>
        <span className="text-[10px] bg-jayu-border px-2 py-0.5 rounded text-gray-500 font-mono">
          SECURE LOG
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-sm">
        {logs.map((log) => (
          <div key={log.id} className="relative pl-6 border-l border-gray-800 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="absolute left-[-21px] top-0 bg-jayu-bg p-1 rounded-full border border-gray-800">
                {getIcon(log.type)}
            </div>
            <div className="flex flex-col">
                <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold ${
                        log.type === 'ERROR' ? 'text-red-400' : 
                        log.type === 'VERIFICATION' ? 'text-jayu-accent' : 'text-gray-400'
                    }`}>
                        {log.type}
                    </span>
                    <span className="text-[10px] text-gray-600">
                        {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                </div>
                <p className="text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                    {log.content}
                </p>
                {log.signatureHash && (
                    <div className="mt-1 flex items-center text-[10px] text-gray-600 bg-gray-900/50 p-1 rounded w-fit">
                        <Fingerprint size={10} className="mr-1" />
                        SIG: {log.signatureHash.substring(0, 16)}...
                    </div>
                )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ThoughtStream;