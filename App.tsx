import React, { useState, useMemo, useEffect } from 'react';
import { CircuitType, CircuitParams, PhysicsState } from './types';
import CircuitVisualizer from './components/CircuitVisualizer';
import ControlPanel from './components/ControlPanel';
import InfoPanel from './components/InfoPanel';
import ChatAssistant from './components/ChatAssistant';
import { Settings, Lock, User, KeyRound, ArrowRight, AlertCircle, Zap, LogOut, Share2, Check, Link as LinkIcon } from 'lucide-react';

const LoginScreen: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === '123' && password === '123') {
      onLogin();
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 dark:border-slate-700 transition-all">
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-blue-600/30">
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Circuit Lab AI</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Interactive Physics Simulation & Assistant</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-3 rounded-lg text-sm flex items-center gap-2 animate-pulse">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-500" />
              Username
            </label>
            <div className="relative">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
                placeholder="Enter ID"
              />
              <div className="absolute left-3 top-3.5 text-slate-400">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-500" />
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-4 py-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
                placeholder="Enter Password"
              />
              <div className="absolute left-3 top-3.5 text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all transform active:scale-95 shadow-lg hover:shadow-blue-600/25 flex items-center justify-center gap-2 group"
          >
            Enter Laboratory
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
        
        <div className="mt-8 text-center">
           <p className="text-xs text-slate-400">Authorized Personnel Only</p>
        </div>
      </div>
    </div>
  );
};

interface CircuitLabProps {
  onLogout: () => void;
}

const CircuitLab: React.FC<CircuitLabProps> = ({ onLogout }) => {
  // Initialize state from URL params if available
  const [circuitType, setCircuitType] = useState<CircuitType>(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get('type');
    if (typeParam === CircuitType.PARALLEL) return CircuitType.PARALLEL;
    return CircuitType.SERIES;
  });

  const [params, setParams] = useState<CircuitParams>(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return {
      voltage: Number(urlParams.get('v')) || 12,
      r1: Number(urlParams.get('r1')) || 10,
      r2: Number(urlParams.get('r2')) || 10,
      isSwitchClosed: urlParams.get('on') === 'true',
    };
  });

  const [copyFeedback, setCopyFeedback] = useState(false);

  // Physics Engine
  const physics: PhysicsState = useMemo(() => {
    const { voltage, r1, r2, isSwitchClosed } = params;

    if (!isSwitchClosed) {
      return {
        totalCurrent: 0,
        rEquivalent: circuitType === CircuitType.SERIES ? r1 + r2 : (r1 * r2) / (r1 + r2),
        v1: 0,
        v2: 0,
        i1: 0,
        i2: 0,
        p1: 0,
        p2: 0,
        totalPower: 0
      };
    }

    if (circuitType === CircuitType.SERIES) {
      const req = r1 + r2;
      const i = voltage / req;
      return {
        totalCurrent: i,
        rEquivalent: req,
        v1: i * r1,
        v2: i * r2,
        i1: i,
        i2: i,
        p1: i * i * r1,
        p2: i * i * r2,
        totalPower: voltage * i
      };
    } else {
      // Parallel
      const req = (r1 * r2) / (r1 + r2);
      const totalI = voltage / req;
      const i1 = voltage / r1;
      const i2 = voltage / r2;
      return {
        totalCurrent: totalI,
        rEquivalent: req,
        v1: voltage,
        v2: voltage,
        i1: i1,
        i2: i2,
        p1: voltage * i1,
        p2: voltage * i2,
        totalPower: voltage * totalI
      };
    }
  }, [params, circuitType]);

  const handleShare = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('type', circuitType);
    url.searchParams.set('v', params.voltage.toString());
    url.searchParams.set('r1', params.r1.toString());
    url.searchParams.set('r2', params.r2.toString());
    url.searchParams.set('on', params.isSwitchClosed.toString());

    navigator.clipboard.writeText(url.toString()).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
      
      // Optionally update current URL without reload so user sees it changed
      window.history.replaceState({}, '', url.toString());
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors font-sans">
      {/* Navbar */}
      <header className="bg-white dark:bg-slate-800 shadow-sm sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-2 rounded-lg">
               <Settings className="w-5 h-5 text-white" />
             </div>
             <h1 className="text-xl font-bold tracking-tight hidden sm:block">Circuit Lab AI</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Mode Switcher */}
            <div className="flex bg-slate-200 dark:bg-slate-700 p-1 rounded-lg">
              <button
                onClick={() => setCircuitType(CircuitType.SERIES)}
                className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  circuitType === CircuitType.SERIES
                    ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Series
              </button>
              <button
                onClick={() => setCircuitType(CircuitType.PARALLEL)}
                className={`px-3 sm:px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  circuitType === CircuitType.PARALLEL
                    ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-blue-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Parallel
              </button>
            </div>

            <div className="h-6 w-px bg-slate-300 dark:bg-slate-600"></div>

            <button 
              onClick={handleShare}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              title="Copy Link to Clipboard"
            >
              {copyFeedback ? <Check className="w-5 h-5 text-green-500" /> : <Share2 className="w-5 h-5" />}
              <span className="hidden sm:inline">{copyFeedback ? 'Copied!' : 'Share'}</span>
            </button>

            <div className="h-6 w-px bg-slate-300 dark:bg-slate-600"></div>

            <button 
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              title="Log Out"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Visualizer */}
          <div className="lg:col-span-2 space-y-6">
            <section className="aspect-video w-full">
               <CircuitVisualizer 
                 type={circuitType} 
                 params={params} 
                 physics={physics} 
               />
            </section>
            
            <section>
              <InfoPanel type={circuitType} physics={physics} />
            </section>
          </div>

          {/* Right Column: Controls */}
          <div className="space-y-6">
             <ControlPanel params={params} onParamChange={setParams} />
             
             {/* Instructions / Hints */}
             <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4 rounded-xl">
               <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">Quick Tips:</h4>
               <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-2 list-disc list-inside">
                 <li>Close the switch (green) to start the current flow.</li>
                 <li>Adjust R1 and R2 to see how current changes.</li>
                 <li>In <strong>Series</strong>, adding resistance lowers total current.</li>
                 <li>In <strong>Parallel</strong>, adding branches increases total current.</li>
                 <li>Click <strong>Share</strong> to create a link for this specific setup!</li>
               </ul>
             </div>
          </div>

        </div>
      </main>

      <ChatAssistant circuitType={circuitType} params={params} physics={physics} />
    </div>
  );
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  return <CircuitLab onLogout={() => setIsLoggedIn(false)} />;
};

export default App;