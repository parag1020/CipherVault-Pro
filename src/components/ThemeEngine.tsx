import React from "react";
import { Monitor, Sun, Compass, Terminal, ShieldAlert } from "lucide-react";

export type AppTheme = "cyber" | "slate" | "glass" | "retro";

export interface ThemeConfig {
  id: AppTheme;
  name: string;
  icon: React.ReactNode;
  bgClass: string;
  cardClass: string;
  textPrimary: string;
  textSecondary: string;
  accentColor: string;
  accentText: string;
  accentBtn: string;
  accentBtnHover: string;
  borderClass: string;
  inputBg: string;
  fontClass: string;
  glowClass: string;
}

export function getThemeStyles(theme: AppTheme): ThemeConfig {
  switch (theme) {
    case "slate":
      return {
        id: "slate",
        name: "Slate Light",
        icon: <Sun className="w-4 h-4 text-amber-500" />,
        bgClass: "bg-slate-50 text-slate-900 grid-bg-overlay-blue",
        cardClass: "bg-white border-slate-200 shadow-md",
        textPrimary: "text-slate-900",
        textSecondary: "text-slate-500",
        accentColor: "bg-blue-600",
        accentText: "text-blue-600",
        accentBtn: "bg-blue-600 text-white hover:bg-blue-700",
        accentBtnHover: "hover:bg-blue-700",
        borderClass: "border-slate-200 focus:border-blue-600",
        inputBg: "bg-slate-100",
        fontClass: "font-sans",
        glowClass: "glow-blue"
      };
    case "glass":
      return {
        id: "glass",
        name: "Cosmic Glass",
        icon: <Compass className="w-4 h-4 text-purple-400" />,
        bgClass: "bg-gradient-to-tr from-[#0F0C1B] via-[#05020C] to-[#1E112A] text-slate-200 grid-bg-overlay-purple",
        cardClass: "glass-panel-dark border-purple-950/40 shadow-2xl backdrop-blur-xl",
        textPrimary: "text-slate-100",
        textSecondary: "text-purple-300/60",
        accentColor: "bg-purple-600",
        accentText: "text-purple-400",
        accentBtn: "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg hover:shadow-purple-500/20",
        accentBtnHover: "hover:shadow-purple-500/30",
        borderClass: "border-purple-950/60 focus:border-purple-400",
        inputBg: "bg-[#090510]/80",
        fontClass: "font-sans",
        glowClass: "glow-purple"
      };
    case "retro":
      return {
        id: "retro",
        name: "Retro Terminal",
        icon: <Terminal className="w-4 h-4 text-emerald-400" />,
        bgClass: "bg-black text-[#00FF66] crt-screen",
        cardClass: "bg-black border-2 border-[#00FF66] shadow-[0_0_15px_rgba(0,255,102,0.15)]",
        textPrimary: "text-[#00FF66] crt-flicker",
        textSecondary: "text-[#00CC52]",
        accentColor: "bg-[#00FF66]",
        accentText: "text-[#00FF66]",
        accentBtn: "bg-black border-2 border-[#00FF66] text-[#00FF66] hover:bg-[#00FF66] hover:text-black hover:shadow-[0_0_20px_rgba(0,255,102,0.5)] font-retro",
        accentBtnHover: "hover:shadow-[0_0_20px_rgba(0,255,102,0.3)]",
        borderClass: "border-[#00993D] focus:border-[#00FF66]",
        inputBg: "bg-black",
        fontClass: "font-retro tracking-wide",
        glowClass: "glow-green"
      };
    case "cyber":
    default:
      return {
        id: "cyber",
        name: "Cyber Dark (Default)",
        icon: <Monitor className="w-4 h-4 text-[#00E676]" />,
        bgClass: "bg-[#0B1220] text-slate-100 grid-bg-overlay",
        cardClass: "bg-[#131D2E] border-slate-850 shadow-xl",
        textPrimary: "text-white",
        textSecondary: "text-slate-400",
        accentColor: "bg-[#00E676]",
        accentText: "text-[#00E676]",
        accentBtn: "bg-[#00E676] text-[#0B1220] hover:bg-[#00C853]",
        accentBtnHover: "hover:bg-[#00C853]",
        borderClass: "border-slate-800 focus:border-[#00E676]",
        inputBg: "bg-[#0B1220]",
        fontClass: "font-sans",
        glowClass: "glow-green"
      };
  }
}

interface ThemeEngineSelectorProps {
  currentTheme: AppTheme;
  onChangeTheme: (theme: AppTheme) => void;
}

export function ThemeEngineSelector({ currentTheme, onChangeTheme }: ThemeEngineSelectorProps) {
  const themes: AppTheme[] = ["cyber", "slate", "glass", "retro"];

  return (
    <div className="space-y-3.5">
      <div className="flex items-center gap-1.5">
        <Monitor className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
          Visual Identity Engine
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {themes.map((t) => {
          const cfg = getThemeStyles(t);
          const isSelected = currentTheme === t;
          return (
            <button
              key={t}
              onClick={() => onChangeTheme(t)}
              className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all duration-250 ${
                isSelected
                  ? "bg-gradient-to-r from-slate-900/30 to-slate-900/50 border-[#00E676] text-[#00E676] shadow-[0_0_12px_rgba(0,230,118,0.15)]"
                  : "bg-transparent border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900/40 hover:border-slate-700"
              }`}
            >
              <div className="shrink-0">{cfg.icon}</div>
              <span className="truncate">{cfg.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
