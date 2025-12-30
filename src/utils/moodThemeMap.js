export const moodThemes = {
  neutral: {
    // Crisp Blue-Grey Gradient
    bg: "bg-gradient-to-br from-slate-100 to-slate-300",
    text: "text-slate-900", // Dark text for readability
    subtext: "text-slate-600",
    accent: "bg-indigo-600 text-white",
    glass: "bg-white/70 border-white/50 shadow-lg backdrop-blur-xl", // Higher opacity (70%)
    input: "bg-white border-slate-300 text-slate-800",
    animation: "animate-none"
  },
  happy: {
    // Warm Sunset (Orange/Yellow)
    bg: "bg-gradient-to-br from-orange-200 via-amber-100 to-yellow-200",
    text: "text-orange-950",
    subtext: "text-orange-800",
    accent: "bg-orange-600 text-white",
    glass: "bg-white/60 border-orange-200 shadow-orange-500/20 backdrop-blur-xl",
    input: "bg-white/80 border-orange-300 text-orange-900",
    animation: "animate-pulse-subtle"
  },
  sad: {
    // Comforting Earth Tones (Stone/Grey)
    bg: "bg-gradient-to-br from-stone-300 via-stone-400 to-stone-200",
    text: "text-stone-900",
    subtext: "text-stone-700",
    accent: "bg-stone-700 text-white",
    glass: "bg-stone-50/80 border-stone-300 shadow-xl backdrop-blur-xl",
    input: "bg-white/90 border-stone-400 text-stone-900",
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