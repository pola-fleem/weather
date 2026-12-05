import { describe } from "../lib/wmo.js";
import { outlook } from "../lib/forecast.js";
import WeatherIcon from "./ui/WeatherIcon.jsx";
import { useLanguage } from "../lib/LanguageContext.jsx";
import { weatherText } from "../lib/i18n.js";

export default function Hero({ place, data }) {
  const { lang, t, locale } = useLanguage();
  const { current, daily } = data;
  const [label, kind] = describe(current.weather_code);
  const when = new Date(current.time);
  const temp = Math.round(current.temperature_2m);

  return (
    <section className="pb-8 pt-10 sm:pb-10 sm:pt-14">
      <h1 data-hero className="text-4xl font-semibold tracking-tight sm:text-5xl">{place.name}</h1>
      {place.subtitle && <p data-hero className="mt-1 text-lg text-ink2">{place.subtitle}</p>}
      <p data-hero className="mt-1 text-sm text-ink3">
        {t("localTime")} {when.toLocaleDateString(locale, { weekday: "long" })}, {when.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}
        {place.accuracy ? ` · ${t("gpsAccuracy")} ${place.accuracy} ${t("metres")}` : ""}
      </p>
      {place.approx && (
        <p data-hero className="mt-2 max-w-prose text-sm text-ink3">
          {t("approximate")}
        </p>
      )}

      <div data-hero className="mt-8 flex items-end gap-5">
        <p className="text-[5.5rem] font-light leading-[0.9] tracking-tight sm:text-[6rem]" aria-label={`${temp} degrees`}>
          <span data-temp>{temp}</span><span className="text-ink3">°</span>
        </p>
        <div className="pb-1">
          <WeatherIcon kind={kind} night={!current.is_day} size={40} />
          <p className="mt-1 text-xl font-medium">{weatherText(lang, label)}</p>
        </div>
      </div>

      <p data-hero className="mt-5 max-w-prose text-lg">{outlook(data, lang)}</p>
      <p data-hero className="mt-1 text-ink2">
        {t("feelsLike")} {Math.round(current.apparent_temperature)}°. {lang === "ar" ? "العظمى" : "High"} {Math.round(daily.temperature_2m_max[0])}°, {lang === "ar" ? "الصغرى" : "low"} {Math.round(daily.temperature_2m_min[0])}° {lang === "ar" ? "اليوم." : "today."}
      </p>
    </section>
  );
}
