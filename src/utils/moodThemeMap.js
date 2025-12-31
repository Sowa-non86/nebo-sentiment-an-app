export const moodThemes = {
  neutral: {
    // Dark-friendly defaults (works with Iridescence + veil)
    bg: "bg-transparent",
    text: "text-white",
    subtext: "text-white/70",
    accent: "bg-indigo-600 text-white",
    glass: "bg-white/10 border-white/20 shadow-xl backdrop-blur-xl",
    input: "bg-white/10 border-white/20 text-white placeholder-white/40",
    animation: "animate-none"
  },
  happy: {
    bg: "bg-transparent",
    text: "text-white",
    subtext: "text-white/70",
    accent: "bg-orange-600 text-white",
    glass: "bg-white/10 border-white/20 shadow-orange-500/15 backdrop-blur-xl",
    input: "bg-white/10 border-white/20 text-white placeholder-white/40",
    animation: "animate-pulse-subtle"
  },
  sad: {
    bg: "bg-transparent",
    text: "text-white",
    subtext: "text-white/70",
    accent: "bg-stone-700 text-white",
    glass: "bg-white/10 border-white/20 shadow-xl backdrop-blur-xl",
    input: "bg-white/10 border-white/20 text-white placeholder-white/40",
    animation: "grayscale"
  },
  anxious: {
    // DARK MODE (Deep Ocean) - High Contrast Light Text
    bg: "bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900",
    text: "text-indigo-50", // Light text
    subtext: "text-indigo-300",
    accent: "bg-indigo-500 text-white",
    glass: "bg-slate-800/60 border-slate-600 shadow-indigo-500/10 backdrop-blur-xl",
    input: "bg-slate-900/50 border-slate-600 text-white placeholder-slate-400",
    animation: "animate-pulse-slow"
  }
};