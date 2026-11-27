import { useEffect } from "react";
import { selectDarkMode, setDarkMode } from "../../stores/darkModeSlice";
import { useAppDispatch, useAppSelector } from "../../stores/hooks";
import Lucide from "../../base-components/Lucide";
import { applyTheme, persistTheme } from "../../utils/theme";

interface ThemeToggleProps {
  /** "menu": row for a dropdown menu. "floating": fixed corner button (login page). "inline": round icon button in the top bar. */
  variant?: "menu" | "floating" | "inline";
}

function ThemeToggle({ variant = "menu" }: ThemeToggleProps) {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector(selectDarkMode);

  // Keep <html> in sync with the store (also covers the first mount)
  useEffect(() => {
    applyTheme(darkMode);
  }, [darkMode]);

  const toggle = (event?: React.MouseEvent) => {
    event?.stopPropagation();
    const next = !darkMode;
    persistTheme(next);
    applyTheme(next);
    dispatch(setDarkMode(next));
  };

  const label = darkMode ? "Switch to Light Mode" : "Switch to Night Mode";

  if (variant === "floating" || variant === "inline") {
    return (
      <button
        type="button"
        className={variant === "inline" ? "theme-toggle-inline" : "theme-toggle-floating"}
        onClick={toggle}
        aria-label={label}
        aria-pressed={darkMode}
        title={label}
      >
        <Lucide icon={darkMode ? "Sun" : "Moon"} className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      className="flex items-center w-full text-left"
      onClick={toggle}
      aria-label={label}
      aria-pressed={darkMode}
    >
      <Lucide icon={darkMode ? "Sun" : "Moon"} className="w-4 h-4 mr-2 stroke-2" />
      <p className="font-medium text-base">
        {darkMode ? "Light Mode" : "Night Mode"}
      </p>
    </button>
  );
}

export default ThemeToggle;
