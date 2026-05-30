/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import MobileSimulator from './components/MobileSimulator';
import CodeExporter from './components/CodeExporter';
import { 
  Building, Hammer, Code, Smartphone, Info, Send, CheckCircle, 
  ExternalLink, Mail, Phone, MapPin, Layers, Crown, Cpu, ShieldCheck 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationToast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning';
}

export default function App() {
  const [notifications, setNotifications] = useState<NotificationToast[]>([]);
  const [activeMainTab, setActiveMainTab] = useState<'simulator' | 'flutter'>('simulator');

  const addNotification = (message: string, type: 'success' | 'info' | 'warning') => {
    const id = `toast-${Date.now()}`;
    const newNotif = { id, message, type };
    setNotifications(prev => [newNotif, ...prev.slice(0, 3)]); // Keep max 4 toasts
    
    // Auto remove
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 font-sans selection:bg-blue-600/30 selection:text-blue-200">
      
      {/* Dynamic Floating Toast Notifications Layer */}
      <div className="fixed bottom-6 right-6 z-55 flex flex-col gap-2 max-w-sm pointer-events-none select-none">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 15, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -5 }}
              className={`p-4 rounded-xl border shadow-xl flex items-start gap-3 backdrop-blur-md pointer-events-auto w-80 text-xs font-sans ${
                n.type === 'success' 
                  ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' 
                  : n.type === 'warning' 
                    ? 'bg-rose-950/90 border-rose-500/30 text-rose-300' 
                    : 'bg-blue-950/90 border-blue-500/30 text-blue-300'
              }`}
            >
              <div className="mt-0.5">
                {n.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-400" />}
                {n.type === 'warning' && <ShieldCheck className="w-4 h-4 text-rose-400" />}
                {n.type === 'info' && <Info className="w-4 h-4 text-blue-400" />}
              </div>
              <div className="flex-1">
                <span className="font-extrabold block text-[10px] tracking-wider uppercase opacity-75">
                  {n.type === 'success' ? 'SUCCESS FEEDBACK' : n.type === 'warning' ? 'SYSTEM ADVISORY' : 'PORTAL NOTICE'}
                </span>
                <p className="mt-0.5 leading-relaxed font-medium text-slate-205">{n.message}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Decorative Grid Line Patterns of Aluminum Grid Architectures */}
      <div className="absolute inset-x-0 top-0 h-[500px] pointer-events-none select-none bg-[linear-gradient(to_bottom,rgba(30,41,59,0.3)_1px,transparent_1px),linear-gradient(to_right,rgba(30,41,59,0.3)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_top,white_40%,transparent_75%)]"></div>

      {/* Primary Header Section */}
      <header className="relative py-8 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1 rounded bg-blue-600 text-white shadow-lg shadow-blue-500/10">
                <Hammer className="w-5 h-5" />
              </div>
              <span className="font-mono text-xs font-bold text-blue-400 tracking-widest uppercase">
                Enterprise Portfolio Suite
              </span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight uppercase select-none">
              Maramas <span className="text-blue-500">Aluminium</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              High-fidelity interactive Android/iOS simulator and production Flutter source code exporter. Created for professional aluminum workshops to stream dynamic door and window catalogs fully cached offline.
            </p>
          </div>

          {/* Quick contact and coordinate badges */}
          <div className="flex flex-wrap gap-2.5 items-center font-mono text-[10px]">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/85 border border-slate-705 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-blue-500" />
              <span>Sahab industrial, Amman</span>
            </div>
            <a 
              href="https://wa.me/962792508888" 
              target="_blank" 
              rel="noreferrer" 
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-bold transition-all"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Contact Workshop</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-20">
        
        {/* Toggle Bar for Mobile View Responsive Layout */}
        <div className="flex lg:hidden mb-6 bg-slate-800/60 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveMainTab('simulator')}
            className={`flex-1 py-3.5 rounded-lg text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2 ${
              activeMainTab === 'simulator' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-slate-400'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Interactive App</span>
          </button>
          <button
            onClick={() => setActiveMainTab('flutter')}
            className={`flex-1 py-3.5 rounded-lg text-xs font-black tracking-widest uppercase flex items-center justify-center gap-2 ${
              activeMainTab === 'flutter' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-slate-400'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Flutter Codebase</span>
          </button>
        </div>

        {/* Desktop Side-By-Side Workspace Panel */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Block: Smartphone Applet Simulator (ColSpan: 5) */}
          <div className="col-span-5 lg:sticky lg:top-6 flex flex-col justify-start">
            <div className="mb-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-500" /> Interactive App Simulator
              </h3>
              <p className="text-xs text-slate-550 mt-1">
                Explore the complete customer workflow, browse offline cached items, check geographic markers and test secure admin catalog submissions inside real-time phone layout.
              </p>
            </div>
            <MobileSimulator onNotify={addNotification} />
          </div>

          {/* Right Block: Flutter Source Code exporter (ColSpan: 7) */}
          <div className="col-span-7 flex flex-col justify-start">
            <div className="mb-4">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Code className="w-4 h-4 text-blue-500" /> Full Setup & Dart Boilerplate Exporter
              </h3>
              <p className="text-xs text-slate-550 mt-1">
                Copy fully typed, compilable structures integrating Firebase Firestore, Auth, and Storage caching widgets directly into your mobile build platform.
              </p>
            </div>
            <CodeExporter onNotify={addNotification} />
          </div>

        </div>

        {/* Mobile Grid Layout (Show active tab selection only) */}
        <div className="block lg:hidden">
          {activeMainTab === 'simulator' ? (
            <div className="flex flex-col gap-4">
              <MobileSimulator onNotify={addNotification} />
              <div className="p-4 bg-slate-800/40 rounded-xl border border-slate-700/60 text-xs text-slate-409 flex items-start gap-2.5">
                <Info className="w-4.5 h-4.5 text-blue-400 flex-shrink-0 mt-0.5" />
                <p>
                  This simulator runs a complete local mock of the Flutter features on standard React runtime. Added aluminum posts, customized specifications, and mock customer inquires are fully editable and persistent throughout your preview session!
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <CodeExporter onNotify={addNotification} />
            </div>
          )}
        </div>

      </main>

      {/* Visual Workspace Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/40 py-10 text-center text-xs text-slate-500 relative z-20">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Maramas Aluminium Workshop Co. All Rights Reserved.</p>
          <div className="flex gap-4 font-mono">
            <span>Powered by Google Flutter & Firebase</span>
            <span className="text-slate-700">|</span>
            <span>Made in Amman, Jordan</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
