export enum CircuitType {
  SERIES = 'SERIES',
  PARALLEL = 'PARALLEL',
}

export interface CircuitParams {
  voltage: number; // Volts
  r1: number;      // Ohms
  r2: number;      // Ohms
  isSwitchClosed: boolean;
}

export interface PhysicsState {
  totalCurrent: number;
  rEquivalent: number;
  v1: number; // Voltage drop across R1
  v2: number; // Voltage drop across R2
  i1: number; // Current through R1
  i2: number; // Current through R2
  p1: number; // Power R1
  p2: number; // Power R2
  totalPower: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
}
