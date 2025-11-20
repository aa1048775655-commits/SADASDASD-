import React from 'react';
import { CircuitType, PhysicsState } from '../types';
import { Calculator, Zap, ArrowDown } from 'lucide-react';

interface InfoPanelProps {
  type: CircuitType;
  physics: PhysicsState;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ type, physics }) => {
  const isSeries = type === CircuitType.SERIES;

  const StatCard = ({ label, value, unit, subtext }: { label: string, value: number, unit: string, subtext?: string }) => (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">{label}</div>
      <div className="text-xl font-mono font-bold text-slate-800 dark:text-blue-400 mt-1">
        {value.toFixed(2)} <span className="text-sm text-slate-500">{unit}</span>
      </div>
      {subtext && <div className="text-[10px] text-slate-400 mt-1">{subtext}</div>}
    </div>
  );

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
        <Calculator className="w-5 h-5 text-purple-500" />
        Physics & Analysis
      </h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <StatCard label="Total Current" value={physics.totalCurrent} unit="A" subtext={isSeries ? "I = I₁ = I₂" : "I = I₁ + I₂"} />
        <StatCard label="Eq. Resistance" value={physics.rEquivalent} unit="Ω" subtext={isSeries ? "Req = R₁ + R₂" : "1/Req = 1/R₁ + 1/R₂"} />
        <StatCard label="Voltage R1" value={physics.v1} unit="V" />
        <StatCard label="Voltage R2" value={physics.v2} unit="V" />
        {!isSeries && <StatCard label="Current R1" value={physics.i1} unit="A" />}
        {!isSeries && <StatCard label="Current R2" value={physics.i2} unit="A" />}
        <StatCard label="Total Power" value={physics.totalPower} unit="W" subtext="P = V × I" />
      </div>

      <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-yellow-500" />
          Key Concepts
        </h4>
        <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
          {isSeries ? (
            <>
              <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Current:</span>
                <span>The same current flows through all components. <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">I_total = I1 = I2</code></span>
              </p>
              <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Voltage:</span>
                <span>Voltage is divided between resistors. <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">V_source = V1 + V2</code></span>
              </p>
              <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Effect:</span>
                <span>If one component fails (opens), the entire circuit stops.</span>
              </p>
            </>
          ) : (
            <>
               <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Voltage:</span>
                <span>Voltage is the same across each branch. <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">V_source = V1 = V2</code></span>
              </p>
              <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Current:</span>
                <span>Current splits into branches based on resistance. <code className="bg-slate-100 dark:bg-slate-900 px-1 rounded">I_total = I1 + I2</code></span>
              </p>
               <p className="flex gap-2">
                <span className="font-bold min-w-[60px]">Effect:</span>
                <span>If one branch fails, others continue to work.</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default InfoPanel;
