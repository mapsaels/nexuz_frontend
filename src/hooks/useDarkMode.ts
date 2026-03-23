import { useState, useEffect } from "react";

export const useDarkMode = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("nexuz-dark-mode");
    return saved ? saved === "true" : false;
  });

  useEffect(() => {
    localStorage.setItem("nexuz-dark-mode", String(darkMode));
  }, [darkMode]);

  return [darkMode, setDarkMode] as const;
};
