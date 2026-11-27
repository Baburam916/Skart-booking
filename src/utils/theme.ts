// Central helpers for Light / Night Mode. The persisted value reuses the
// existing "darkMode" localStorage key ("true" | "false") read by darkModeSlice.
export const THEME_STORAGE_KEY = "darkMode";

export const applyTheme = (dark: boolean) => {
  const el = document.documentElement;
  el.classList.toggle("dark", dark);
  el.setAttribute("data-theme", dark ? "dark" : "light");
};

export const persistTheme = (dark: boolean) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, dark.toString());
  } catch (e) {
    // storage unavailable (private mode etc.) - theme still applies for the session
  }
};
