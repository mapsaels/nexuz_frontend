import { useState, useRef, useEffect } from "react";
import { Palette, Sun, Moon, Check } from "lucide-react";
import { useTheme, THEME_PRESETS, type ThemePreset } from "@/hooks/useTheme";

const ThemeSelector = () => {
  const { theme, setPreset, toggleDark, setConfig } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const presetKeys = Object.keys(THEME_PRESETS) as Exclude<ThemePreset, "brand">[];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-muted hover:text-foreground"
        title="Theme"
      >
        <Palette size={16} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card p-2.5 shadow-2xl animate-fade-in z-50">
          {/* Dark/Light toggle */}
          <button
            onClick={toggleDark}
            className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 mb-2 text-left transition hover:bg-muted"
          >
            {theme.darkMode ? <Moon size={13} className="text-primary" /> : <Sun size={13} className="text-nexuz-amber" />}
            <span className="text-xs font-medium text-foreground">{theme.darkMode ? "Dark" : "Light"}</span>
            <span className="ml-auto text-[9px] text-muted-foreground">Toggle</span>
          </button>

          <div className="border-t border-border pt-2">
            {/* Inline color dots */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {presetKeys.map(key => {
                const p = THEME_PRESETS[key];
                const isActive = theme.preset === key;
                return (
                  <button
                    key={key}
                    onClick={() => setPreset(key)}
                    className={`relative h-7 w-7 rounded-full border-2 transition-all hover:scale-110 ${
                      isActive ? "border-foreground scale-110 shadow-sm" : "border-transparent"
                    }`}
                    style={{ backgroundColor: `hsl(${p.primary})` }}
                    title={`${p.emoji} ${p.label}`}
                  >
                    {isActive && (
                      <Check size={11} className="absolute inset-0 m-auto text-white drop-shadow-sm" />
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[9px] text-muted-foreground mt-1.5 px-0.5">
              {THEME_PRESETS[theme.preset !== "brand" ? theme.preset : "default"]?.emoji}{" "}
              {THEME_PRESETS[theme.preset !== "brand" ? theme.preset : "default"]?.label}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSelector;
