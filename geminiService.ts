import { GoogleGenAI, Type } from "@google/genai";
import { CircuitParams, CircuitType, PhysicsState } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

export const getChatResponse = async (
  history: { role: string; parts: { text: string }[] }[],
  userMessage: string,
  context: {
    type: CircuitType;
    params: CircuitParams;
    physics: PhysicsState;
  }
) => {
  try {
    const model = ai.models;

    const systemInstruction = `You are a friendly and knowledgeable Physics Teaching Assistant specializing in electrical circuits. 
    The user is currently interacting with a circuit simulation.
    
    Current Simulation Context:
    - Circuit Type: ${context.type}
    - Battery Voltage: ${context.params.voltage} V
    - Resistor R1: ${context.params.r1} Ω
    - Resistor R2: ${context.params.r2} Ω
    - Switch State: ${context.params.isSwitchClosed ? "Closed (ON)" : "Open (OFF)"}
    
    Calculated Physics Values:
    - Total Current: ${context.physics.totalCurrent.toFixed(2)} A
    - Equivalent Resistance: ${context.physics.rEquivalent.toFixed(2)} Ω
    - Voltage across R1: ${context.physics.v1.toFixed(2)} V
    - Voltage across R2: ${context.physics.v2.toFixed(2)} V
    - Current through R1: ${context.physics.i1.toFixed(2)} A
    - Current through R2: ${context.physics.i2.toFixed(2)} A
    
    Your goal is to help the user understand the relationship between voltage, current, and resistance (Ohm's Law). 
    Explain concepts simply. Use the current values in the simulation to illustrate your points.
    If the switch is open, remind the user that no current flows.
    Keep answers concise (under 150 words) unless asked for a detailed derivation.
    Display formulas using standard text representation (e.g., V = I * R).`;

    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map(h => ({
        role: h.role,
        parts: h.parts
      })),
    });

    const result = await chat.sendMessage({ message: userMessage });
    return result.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
