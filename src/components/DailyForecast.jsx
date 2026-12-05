import { describe } from "../lib/wmo.js";
import WeatherIcon from "./ui/WeatherIcon.jsx";
import { useLanguage } from "../lib/LanguageContext.jsx";

const dayName = (d, i, t, locale) => (i === 0 ? t("today") : new Date(`${d}T00:00`).toLocaleDateString(locale, { weekday: "long" }));

export default function DailyForecast({ data, day, onSelect }) {
  const { t, locale, lang } = useLanguage();
  const { daily, current } = data;
  const lo = Math.min(...daily.temperature_2m_min), hi = Math.max(...daily.temperature_2m_max), span = hi - lo || 1;
  const pct = (v) => ((v - lo) / span) * 100;

  return (
    <section data-panel className="panel">
      <h2 className="text-base font-semibold">{t("forecast7")}</h2>
      <p className="mb-2 text-sm text-ink3">{t("selectDay")}</p>
      <ul className="flex flex-col gap-1">
        {daily.time.map((d, i) => {
          const min = daily.temperature_2m_min[i], max = daily.temperature_2m_max[i];
          const on = i === day;
          return (
            <li key={d}>
              <button onClick={() => onSelect(i)} aria-pressed={on}
                className={`press grid w-full grid-cols-[4.75rem_1.75rem_2.25rem_2rem_1fr_2rem] items-center gap-2 rounded-xl px-2 py-2.5 ${lang === "ar" ? "text-right" : "text-left"} sm:gap-3 ${on ? "bg-white/20" : "bg-transparent"}`}>
                <span className={`truncate text-sm sm:text-base ${on ? "font-semibold" : ""}`}>{dayName(d, i, t, locale)}</span>
                <WeatherIcon kind={describe(daily.weather_code[i])[1]} size={22} />
                <span className="text-xs text-cool">{daily.precipitation_probability_max[i] > 0 ? `${daily.precipitation_probability_max[i]}%` : ""}</span>
                <span className="text-right text-sm text-ink2">{Math.round(min)}°</span>
                <div className="relative h-1.5 rounded-full bg-white/15">
                  <div data-range className="absolute inset-y-0 rounded-full"
                    style={{ left: `${pct(min)}%`, width: `${Math.max(pct(max) - pct(min), 4)}%`, background: "linear-gradient(90deg, var(--cool), var(--warm))" }} />
                  {i === 0 && (
                    <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900"
                      style={{ left: `${pct(current.temperature_2m)}%` }} />
                  )}
                </div>
                <span className="text-right text-sm font-semibold sm:text-base">{Math.round(max)}°</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
