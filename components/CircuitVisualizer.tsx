import React from 'react';
import { CircuitParams, CircuitType, PhysicsState } from '../types';

interface CircuitVisualizerProps {
  type: CircuitType;
  params: CircuitParams;
  physics: PhysicsState;
}

const CircuitVisualizer: React.FC<CircuitVisualizerProps> = ({ type, params, physics }) => {
  const { isSwitchClosed, r1, r2 } = params;
  const { totalCurrent, i1, i2 } = physics;

  // Visual constants
  const strokeColor = "#3b82f6"; // blue-500
  const wireColor = "#475569"; // slate-600
  const electronColor = "#fbbf24"; // amber-400
  
  // Calculate animation duration based on current (inverse relationship: higher current = faster/lower duration)
  // Base duration 2s. Clamp to reasonable limits.
  const getDuration = (current: number) => {
    if (!isSwitchClosed || current <= 0.01) return 0;
    const base = 5;
    return Math.max(0.5, base / Math.sqrt(current)); // Sqrt to make high currents not too crazy fast
  };

  const mainDuration = getDuration(totalCurrent);
  const i1Duration = getDuration(i1);
  const i2Duration = getDuration(i2);

  // SVG Paths
  // Canvas: 400x300
  
  // Symbols
  const Resistor = ({ x, y, label, rVal }: { x: number, y: number, label: string, rVal: number }) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-25" y="-10" width="50" height="20" rx="2" fill="#1e293b" stroke={wireColor} strokeWidth="2" />
      {/* Zigzag pattern */}
      <polyline points="-20,0 -15,-8 -5,8 5,-8 15,8 20,0" fill="none" stroke="#cbd5e1" strokeWidth="2" />
      <text x="0" y="-15" textAnchor="middle" fill="#94a3b8" fontSize="12" fontWeight="bold">{label}</text>
      <text x="0" y="25" textAnchor="middle" fill="#94a3b8" fontSize="10">{rVal}Ω</text>
    </g>
  );

  const Battery = ({ x, y, vVal }: { x: number, y: number, vVal: number }) => (
    <g transform={`translate(${x}, ${y})`}>
      {/* Wire gap */}
      <line x1="-10" y1="0" x2="-5" y2="0" stroke={wireColor} strokeWidth="3" />
      <line x1="5" y1="0" x2="10" y2="0" stroke={wireColor} strokeWidth="3" />
      
      {/* Plates */}
      <line x1="-5" y1="-15" x2="-5" y2="15" stroke="#cbd5e1" strokeWidth="3" /> {/* Negative/Long? Actually convention: Long is positive. Let's standard. */}
      <line x1="5" y1="-25" x2="5" y2="25" stroke="#cbd5e1" strokeWidth="3" /> {/* Positive */}
      
      <text x="-15" y="-10" textAnchor="end" fill="#ef4444" fontSize="14" fontWeight="bold">-</text>
      <text x="15" y="-10" textAnchor="start" fill="#ef4444" fontSize="14" fontWeight="bold">+</text>
      <text x="0" y="40" textAnchor="middle" fill="#ef4444" fontSize="12" fontWeight="bold">{vVal}V</text>
    </g>
  );

  const Switch = ({ x, y, isOpen }: { x: number, y: number, isOpen: boolean }) => (
    <g transform={`translate(${x}, ${y})`}>
      <circle cx="-15" cy="0" r="3" fill={wireColor} />
      <circle cx="15" cy="0" r="3" fill={wireColor} />
      <line x1="-15" y1="0" x2={isOpen ? "10" : "15"} y2={isOpen ? "-15" : "0"} stroke="#eab308" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all 0.3s ease' }} />
    </g>
  );

  // Electron Flow Animation
  // We use dashed strokes that animate the dash-offset to simulate flow.
  const FlowPath = ({ d, duration, strokeWidth = 3 }: { d: string, duration: number, strokeWidth?: number }) => (
    <>
      {/* Background wire */}
      <path d={d} stroke={wireColor} strokeWidth={strokeWidth} fill="none" />
      {/* Animated flow */}
      {duration > 0 && (
        <path 
          d={d} 
          stroke={electronColor} 
          strokeWidth={strokeWidth} 
          fill="none" 
          strokeDasharray="10,15"
          className="opacity-80"
        >
           <animate attributeName="stroke-dashoffset" from="25" to="0" dur={`${duration}s`} repeatCount="indefinite" />
        </path>
      )}
    </>
  );

  if (type === CircuitType.SERIES) {
    // Path: Rectangular loop. 
    // Battery Bottom (200, 250). Switch Top (200, 50). R1 Right (350, 150). R2 Left (50, 150).
    // Wait, convention: Battery Left usually. Let's do: Battery Left, Switch Top, R1 Top-Right, R2 Bottom-Right?
    // Standard Box:
    // Start Battery Left (50, 150). Up to (50, 50). Right to Switch (150, 50). Right to R1 (250, 50). Right to (350, 50). Down to (350, 250). Left to R2 (250, 250). Left to (50, 250). Close.
    
    // Simplified Layout:
    // Top wire: Switch, R1
    // Bottom wire: Battery
    // Side wire: R2
    
    // Let's do a simple loop:
    // (50, 250) -> (50, 50) -> (350, 50) -> (350, 250) -> (50, 250)
    const pathString = "M 50 200 L 50 50 L 350 50 L 350 250 L 50 250 L 50 200"; 

    return (
      <div className="w-full h-full bg-slate-900 rounded-xl border border-slate-700 shadow-inner flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 400 300" className="w-full max-w-[500px]">
           <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Main Loop Wire */}
          <FlowPath d={pathString} duration={mainDuration} />

          {/* Components Overlay */}
          
          {/* Battery on Left Vertical leg at x=50, y=150 */}
          <g transform="rotate(-90, 50, 150)">
             <Battery x={50} y={150} vVal={params.voltage} />
          </g>

          {/* Switch on Top Horizontal leg */}
          <Switch x={140} y={50} isOpen={!isSwitchClosed} />
          <text x={140} y={30} textAnchor="middle" fill="#cbd5e1" fontSize="10">S1</text>

          {/* R1 on Top Horizontal */}
          <Resistor x={260} y={50} label="R1" rVal={r1} />

          {/* R2 on Right Vertical leg? Or Bottom? Let's put R2 on bottom wire for classic series look */}
          <Resistor x={200} y={250} label="R2" rVal={r2} />

        </svg>
        
        {/* Labels */}
        <div className="absolute top-2 right-2 text-xs text-slate-400 font-mono bg-slate-800/50 p-1 rounded">
          I = {totalCurrent.toFixed(2)}A
        </div>
      </div>
    );
  } else {
    // Parallel
    // Outer Loop: Battery Left. Switch Top-Left. 
    // Split point (100, 50).
    // Branch 1: R1 (200, 50) -> (300, 50) -> Join (300, 250).
    // Branch 2: Split (100, 50) -> (100, 150) -> R2 (200, 150) -> (300, 150) -> Join (300, 250).
    // Actually, standard parallel visual is often ladder style.
    // Top Rail: 50,50 -> 350,50.
    // Bottom Rail: 50,250 -> 350,250.
    // Battery on far left vertical.
    // R1 on middle vertical.
    // R2 on far right vertical.
    
    // Coordinates:
    // Battery: x=80. Wire 80,250 -> 80,50.
    // Switch: on top rail after battery.
    // R1: x=200. Wire 200,50 -> 200,250.
    // R2: x=320. Wire 320,50 -> 320,250.
    
    return (
      <div className="w-full h-full bg-slate-900 rounded-xl border border-slate-700 shadow-inner flex items-center justify-center relative overflow-hidden">
        <svg viewBox="0 0 400 300" className="w-full max-w-[500px]">
          {/* Circuit Paths */}
          
          {/* 1. Main Battery Loop to Junctions */}
          {/* Bottom Rail Left part */}
          <FlowPath d="M 200 250 L 80 250 L 80 200" duration={mainDuration} />
          {/* Top Rail Left part */}
          <FlowPath d="M 80 100 L 80 50 L 200 50" duration={mainDuration} />
          
          {/* 2. R1 Branch (Middle Vertical) */}
          <FlowPath d="M 200 50 L 200 250" duration={i1Duration} />
          
          {/* 3. Connector to R2 Branch */}
          {/* Top rail continuation */}
          <FlowPath d="M 200 50 L 320 50" duration={i2Duration > 0 ? mainDuration : 0} strokeWidth={2} /> 
           {/* Note: Technically the current splits at 200,50. The segment 200-320 carries I2. */}
          
          {/* R2 Branch (Right Vertical) */}
          <FlowPath d="M 320 50 L 320 250" duration={i2Duration} />
          
          {/* Bottom rail return from R2 */}
          <FlowPath d="M 320 250 L 200 250" duration={i2Duration > 0 ? mainDuration : 0} strokeWidth={2} />


          {/* Components */}
          
          {/* Battery Left Vertical */}
          <g transform="rotate(-90, 80, 150)">
             <Battery x={80} y={150} vVal={params.voltage} />
          </g>

          {/* Switch Top Rail (Before split) */}
          <Switch x={140} y={50} isOpen={!isSwitchClosed} />
          <text x={140} y={30} textAnchor="middle" fill="#cbd5e1" fontSize="10">S1</text>

          {/* R1 Middle Vertical */}
          <g transform="rotate(90, 200, 150)">
            <Resistor x={200} y={150} label="R1" rVal={r1} />
          </g>

          {/* R2 Right Vertical */}
          <g transform="rotate(90, 320, 150)">
            <Resistor x={320} y={150} label="R2" rVal={r2} />
          </g>
          
          {/* Junction Dots */}
          <circle cx="200" cy="50" r="4" fill={wireColor} />
          <circle cx="200" cy="250" r="4" fill={wireColor} />
          
        </svg>
        
        {/* Dynamic Current Labels */}
        {isSwitchClosed && (
           <>
            <div className="absolute top-[18%] left-[48%] text-[10px] text-amber-400 bg-slate-900/80 px-1 rounded">
              {i1.toFixed(2)}A
            </div>
            <div className="absolute top-[18%] left-[78%] text-[10px] text-amber-400 bg-slate-900/80 px-1 rounded">
              {i2.toFixed(2)}A
            </div>
            <div className="absolute bottom-[20%] left-[15%] text-[10px] text-blue-400 bg-slate-900/80 px-1 rounded">
               Total: {totalCurrent.toFixed(2)}A
            </div>
           </>
        )}
      </div>
    );
  }
};

export default CircuitVisualizer;
