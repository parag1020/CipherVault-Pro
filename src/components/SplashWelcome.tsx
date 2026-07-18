import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Cpu, Key, Database, Cpu as Chip, HardDrive, ShieldAlert, Clock, ChevronRight } from "lucide-react";

interface SplashWelcomeProps {
  onEnter: () => void;
  developerName: string;
}

export default function SplashWelcome({ onEnter, developerName }: SplashWelcomeProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [progress, setProgress] = useState(0);
  const [initStage, setInitStage] = useState("Initializing kernel components...");
  const [typedQuote, setTypedQuote] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  const fullQuote = "“Security is not a product, but a process.” — Bruce Schneier";

  // System clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulated typing effect for quote
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < fullQuote.length) {
        setTypedQuote(fullQuote.substring(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 35);
    return () => clearInterval(interval);
  }, []);

  // Multi-stage loading simulation
  useEffect(() => {
    const stages = [
      { max: 15, msg: "Connecting to secure local entropy pool..." },
      { max: 35, msg: "Allocating 256-bit AES-GCM matrix caches..." },
      { max: 60, msg: "Verifying RSA-2048 high-entropy key containers..." },
      { max: 80, msg: "Calibrating SHA-512 cryptographic digests..." },
      { max: 95, msg: "Wiping registers & preparing secure workspace..." },
      { max: 100, msg: "All secure cryptographic pipelines ONLINE." }
    ];

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + Math.floor(Math.random() * 8) + 2, 100);
        
        // Update stage messages
        const matchingStage = stages.find(s => next <= s.max);
        if (matchingStage) {
          setInitStage(matchingStage.msg);
        }
        
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => setHasLoaded(true), 400);
        }
        return next;
      });
    }, 120);

    return () => clearInterval(timer);
  }, []);

  // Generate randomized floating particles
  const particles = Array.from({ length: 22 }).map((_, i) => ({
    id: i,
    size: Math.random() * 4 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 12 + 10,
    delay: Math.random() * -10
  }));

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050B14] flex items-center justify-center crt-screen select-none font-sans text-slate-100">
      
      {/* 1. Cyber Network Grid Overlay */}
      <div className="absolute inset-0 grid-bg-overlay opacity-20 pointer-events-none z-0" />

      {/* 2. Scanning Matrix Bar */}
      <div className="absolute inset-x-0 h-40 matrix-scanner opacity-10 pointer-events-none z-0" />

      {/* 3. Floating Ambient Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-[#00E676]/20"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              top: `${p.y}%`,
            }}
            animate={{
              y: ["0%", "100%", "0%"],
              x: ["0%", "3%", "-3%", "0%"],
              opacity: [0.1, 0.5, 0.1]
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              delay: p.delay,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* 4. Moving Gradient Lights in Background */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-tr from-[#00E676]/10 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-gradient-to-bl from-cyan-500/10 to-transparent blur-[120px] pointer-events-none" />

      {/* Welcome Screen Box */}
      <div className="relative z-10 w-full max-w-lg px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="bg-slate-950/85 border border-[#00E676]/30 rounded-2xl p-8 glow-green glass-panel shadow-2xl relative"
        >
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#00E676]" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00E676]" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00E676]" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#00E676]" />

          {/* Top Line Tech Info */}
          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 mb-6 border-b border-slate-900 pb-3">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-ping" />
              CIPHERVAULT SECURE OS V4.2
            </span>
            <span>SECURE REGION: INTEL_S2</span>
          </div>

          {/* Animated Main Logo Reveal */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              {/* Outer Pulsing Glow */}
              <motion.div
                className="absolute inset-0 rounded-2xl bg-[#00E676]/10 blur-md"
                animate={{
                  scale: [0.95, 1.1, 0.95],
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              {/* Spinning tech borders */}
              <motion.div
                className="absolute inset-0 border border-[#00E676]/40 rounded-2xl"
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              />
              <motion.div
                className="absolute inset-1.5 border border-dashed border-[#00E676]/20 rounded-xl"
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              />
              
              {/* Main Shield Icon */}
              <div className="relative w-16 h-16 bg-gradient-to-br from-[#121E14] to-[#0D150F] rounded-2xl flex items-center justify-center border border-[#00E676]/40 shadow-inner">
                <Shield className="w-8 h-8 text-[#00E676]" />
              </div>
            </div>

            <h1 className="mt-4 font-display font-extrabold text-2xl tracking-tight text-white flex items-center gap-1.5">
              CipherVault<span className="text-[#00E676] font-normal tracking-wide text-lg bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">PRO</span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-widest uppercase mt-1">
              Enterprise Cryptographic Console
            </p>
          </div>

          {/* Live Clock Dashboard widget */}
          <div className="grid grid-cols-2 gap-4 bg-[#070D18] border border-slate-900 rounded-xl p-3 mb-6 font-mono text-center">
            <div>
              <span className="text-[8px] text-slate-500 block">SYSTEM TIME (LOCAL)</span>
              <span className="text-xs font-bold text-[#00E676] flex items-center justify-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {currentDate.toLocaleTimeString()}
              </span>
            </div>
            <div className="border-l border-slate-900">
              <span className="text-[8px] text-slate-500 block">COORDINATED TIME (UTC)</span>
              <span className="text-xs font-bold text-cyan-400 flex items-center justify-center gap-1 mt-0.5">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {currentDate.toUTCString().slice(17, 25)} UTC
              </span>
            </div>
          </div>

          {/* Dynamic Typographic Quote */}
          <div className="h-10 text-center flex items-center justify-center mb-6 px-4">
            <p className="text-xs font-mono italic text-slate-300">
              {typedQuote}
              <span className="inline-block w-1.5 h-3.5 bg-[#00E676] ml-1 animate-pulse" />
            </p>
          </div>

          {/* Interactive Loading Phase Screen */}
          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
              <span className="truncate max-w-[80%] uppercase tracking-wider">{initStage}</span>
              <span className="text-[#00E676] font-bold">{progress}%</span>
            </div>
            
            {/* Real Progress Bar */}
            <div className="h-2 bg-slate-900 rounded-full border border-slate-800/60 overflow-hidden relative p-0.5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#009624] via-[#00C853] to-[#00E676]"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:16px_16px] opacity-10 animate-[pulse_2s_infinite]" />
            </div>
          </div>

          {/* System Environment Stats list */}
          <div className="bg-[#070D18] border border-slate-900 rounded-xl p-3.5 space-y-2 mb-8 font-mono text-[10px] text-slate-400">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1"><Cpu className="w-3 h-3 text-slate-500" /> Host Cryptographic Kernel</span>
              <span className="text-[#00E676]">WebCrypto API v2.0</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1"><Key className="w-3 h-3 text-slate-500" /> AES-256 Engine</span>
              <span className="text-cyan-400">PBKDF2 SHA-256 / 100k Iterations</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1"><Database className="w-3 h-3 text-slate-500" /> Persistent Storage</span>
              <span className="text-purple-400">Isolated Session Memory</span>
            </div>
          </div>

          {/* Action Trigger Button */}
          <AnimatePresence>
            {hasLoaded && (
              <motion.button
                onClick={onEnter}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full relative group cursor-pointer"
              >
                {/* Button shadow glow */}
                <div className="absolute -inset-1 rounded-xl bg-gradient-to-r from-[#00C853] to-[#00E676] opacity-30 blur-md group-hover:opacity-70 transition-all duration-300" />
                <div className="relative w-full py-4 rounded-xl bg-gradient-to-r from-[#00C853] to-[#00E676] text-[#050B14] font-display font-extrabold tracking-widest text-xs uppercase flex items-center justify-center gap-2">
                  Initialize Security Terminal
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Footer info block */}
        <p className="mt-6 text-center text-[10px] font-mono text-slate-500">
          DEVELOPER VERIFIED: <span className="text-slate-400 font-semibold">{developerName}</span> • LICENSED TO: PINNACLE LABS SECURE LABS
        </p>
      </div>
    </div>
  );
}
