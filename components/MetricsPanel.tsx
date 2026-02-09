import React from 'react';
import { AgentMetrics } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface MetricsPanelProps {
  metrics: AgentMetrics;
}

const MetricsPanel: React.FC<MetricsPanelProps> = ({ metrics }) => {
  const data = [
    { name: 'Used', value: metrics.contextWindow },
    { name: 'Free', value: 100 - metrics.contextWindow },
  ];
  const COLORS = ['#10b981', '#27272a'];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
      <div className="bg-jayu-panel border border-jayu-border p-3 rounded-lg flex flex-col justify-between">
        <span className="text-[10px] text-gray-500 uppercase font-mono">Token Usage</span>
        <div className="flex items-end justify-between">
            <span className="text-lg font-bold font-mono text-white">{metrics.tokensUsed.toLocaleString()}</span>
            <div className="w-8 h-8">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie data={data} innerRadius={10} outerRadius={14} paddingAngle={5} dataKey="value">
                        {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      <div className="bg-jayu-panel border border-jayu-border p-3 rounded-lg flex flex-col justify-between">
        <span className="text-[10px] text-gray-500 uppercase font-mono">VAV Latency</span>
        <span className="text-lg font-bold font-mono text-white">{metrics.latencyMs}ms</span>
      </div>

      <div className="bg-jayu-panel border border-jayu-border p-3 rounded-lg flex flex-col justify-between">
        <span className="text-[10px] text-gray-500 uppercase font-mono">Safety Tier</span>
        <span className="text-lg font-bold font-mono text-jayu-accent">L2 (Active)</span>
      </div>

      <div className="bg-jayu-panel border border-jayu-border p-3 rounded-lg flex flex-col justify-between">
        <span className="text-[10px] text-gray-500 uppercase font-mono">Memory</span>
        <div className="w-full bg-gray-800 h-1.5 rounded-full mt-2">
            <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${metrics.memoryUsage}%` }}></div>
        </div>
      </div>
    </div>
  );
};

export default MetricsPanel;