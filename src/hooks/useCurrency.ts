import { useState, useCallback, createContext, useContext } from "react";

export type Currency = "USD" | "ZMW";
const RATE = 18.7;

interface CurrencyContext {
  currency: Currency;
  toggleCurrency: () => void;
  convert: (usd: number) => number;
  format: (usd: number) => string;
  rate: number;
}

export const useCurrency = (): CurrencyContext => {
  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem("nexuz-currency");
    return (saved as Currency) || "USD";
  });

  const toggleCurrency = useCallback(() => {
    setCurrency((prev) => {
      const next = prev === "USD" ? "ZMW" : "USD";
      localStorage.setItem("nexuz-currency", next);
      return next;
    });
  }, []);

  const convert = useCallback(
    (usd: number) => (currency === "USD" ? usd : usd * RATE),
    [currency]
  );

  const format = useCallback(
    (usd: number) => {
      const value = convert(usd);
      const symbol = currency === "USD" ? "$" : "K";
      return `${symbol}${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
    },
    [currency, convert]
  );

  return { currency, toggleCurrency, convert, format, rate: RATE };
};
