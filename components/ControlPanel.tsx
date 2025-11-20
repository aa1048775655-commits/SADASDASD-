import React from 'react';
import { CircuitParams } from '../types';
import { Sliders, Power, Battery, Activity } from 'lucide-react';

interface ControlPanelProps {
  params: CircuitParams;
  onParamChange: (newParams: CircuitParams) => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ params, onParamChange }) => {
  
  const handleChange = (key: keyof CircuitParams, value: number | boolean) => {
    onParamChange({ ...params, [key]: value });
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
        <Sliders className="w-5 h-5 text-blue-500" />
        Controls
      </h3>
      
      <div className="space-y-6">
        {/* Switch Toggle */}
        <div className="flex items-center justify-between bg-slate-100 dark:bg-slate-900 p-3 rounded-lg">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <Power className={`w-4 h-4 ${params.isSwitchClosed ? 'text-green-500' : 'text-red-500'}`} />
            Main Switch
          </span>
          <button
            onClick={() => handleChange('isSwitchClosed', !params.isSwitchClosed)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
              params.isSwitchClosed ? 'bg-green-500' : 'bg-slate-400'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                params.isSwitchClosed ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Voltage Slider */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Battery className="w-4 h-4 text-red-500" />
              Voltage (V)
            </label>
            <span className="text-sm font-bold text-slate-800 dark:text-white">{params.voltage} V</span>
          </div>
          <input
            type="range"
            min="1"
            max="24"
            step="0.5"
            value={params.voltage}
            onChange={(e) => handleChange('voltage', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-blue-500"
          />
        </div>

        {/* R1 Slider */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-500" />
              Resistance R1 (Ω)
            </label>
            <span className="text-sm font-bold text-slate-800 dark:text-white">{params.r1} Ω</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            step="1"
            value={params.r1}
            onChange={(e) => handleChange('r1', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-blue-500"
          />
        </div>

        {/* R2 Slider */}
        <div className="space-y-2">
          <div className="flex justify-between">
            <label className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-500" />
              Resistance R2 (Ω)
            </label>
            <span className="text-sm font-bold text-slate-800 dark:text-white">{params.r2} Ω</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            step="1"
            value={params.r2}
            onChange={(e) => handleChange('r2', parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700 accent-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
