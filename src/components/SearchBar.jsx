import { useEffect, useRef, useState } from "react";
import { searchPlaces } from "../api/geo.js";
import { useLanguage } from "../lib/LanguageContext.jsx";

const Pin = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" />
  </svg>
);
const Glass = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
  </svg>
);

export default function SearchBar({ metric, onToggleUnits, onToggleLanguage, onLocate, locating, onPick, near }) {
  const { lang, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle");
  const input = useRef(null);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); setStatus("idle"); return; }
    const ctrl = new AbortController();
    setStatus("searching");
    const timer = setTimeout(async () => {
      try {
        setResults(await searchPlaces(query.trim(), ctrl.signal, near, lang)); setStatus("done");
      } catch (e) {
        if (e.name === "AbortError") return;
        setResults([]); setStatus("error");
      }
    }, 450);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [query, near, lang]);

  const pick = (p) => { onPick(p); setQuery(""); setResults([]); setStatus("idle"); };

  return (
    <div className="relative flex w-full gap-2 sm:max-w-xl">
      <div className="relative min-w-0 flex-1">
        <button type="button" aria-label={t("searchButton")} onClick={() => (results[0] ? pick(results[0]) : input.current?.focus())}
          className={`absolute bottom-1 ${lang === "ar" ? "right-1" : "left-1"} top-1 z-10 grid w-10 place-items-center rounded-full text-white`}>
          <Glass />
        </button>
        <input
          ref={input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) pick(results[0]); if (e.key === "Escape") setQuery(""); }}
          placeholder={t("search")}
          aria-label={t("search")}
          className={`field w-full rounded-full py-3 ${lang === "ar" ? "pl-4 pr-12" : "pl-12 pr-4"} text-sm text-white placeholder-white/70 outline-none transition-shadow duration-150 focus:ring-2 focus:ring-white/50`}
        />
        {status !== "idle" && (
          <ul className="pop absolute left-0 right-0 z-30 mt-2 max-h-80 overflow-y-auto rounded-2xl border border-line bg-slate-900/95 shadow-2xl shadow-black/40">
            {status === "searching" && <li className="px-4 py-3 text-sm text-ink2">{t("searching")}</li>}
            {status === "error" && <li className="px-4 py-3 text-sm text-red-200">{t("searchFailed")}</li>}
            {status === "done" && results.length === 0 && <li className="px-4 py-3 text-sm text-ink2">{t("noPlaces")}</li>}
            {results.map((r) => (
              <li key={r.id}>
                <button onClick={() => pick(r)} className={`flex w-full items-baseline justify-between gap-3 px-4 py-3 ${lang === "ar" ? "text-right" : "text-left"} text-sm transition-colors duration-150 hover:bg-white/10 focus-visible:bg-white/10`}>
                  <span className="min-w-0">
                    <span className="font-medium">{r.name}</span>
                    {r.subtitle && <span className="block truncate text-ink3">{r.subtitle}</span>}
                  </span>
                  {r.kind && <span className="shrink-0 text-xs text-ink3">{r.kind}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button onClick={onLocate} disabled={locating} aria-label={t("useMyLocation")}
        className="field press flex items-center gap-2 rounded-full px-4 text-sm disabled:opacity-60">
        <span className={locating ? "animate-pulse" : ""}><Pin /></span>
        <span className="hidden sm:inline">{locating ? t("locating") : t("myLocation")}</span>
      </button>

      <button onClick={onToggleLanguage} aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}
        className="field press shrink-0 rounded-full px-3 text-sm font-medium">{t("langName")}</button>

      <button onClick={onToggleUnits} aria-label={`${t("units")}: ${metric ? t("celsius") : t("fahrenheit")}. ${t("switch")}`}
        className="field press relative grid w-24 shrink-0 grid-cols-2 rounded-full p-1 text-sm font-medium">
        <span className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-full bg-white/30 transition-transform duration-200"
          style={{ transform: metric ? "translateX(0)" : "translateX(100%)", transitionTimingFunction: "var(--ease-out)" }} />
        <span className="relative py-2">°C</span><span className="relative py-2">°F</span>
      </button>
    </div>
  );
}
