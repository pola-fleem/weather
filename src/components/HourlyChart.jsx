import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { describe } from "../lib/wmo.js";
import { hoursOfDay } from "../lib/forecast.js";
import { prefersReduced } from "../lib/motion.js";
import WeatherIcon from "./ui/WeatherIcon.jsx";
import { useLanguage } from "../lib/LanguageContext.jsx";

const H = 150, TOP = 34, BOT = 12, MIN_COL = 46;
const deg = (v) => `${Math.round(v)}°`;
const pct = (v) => `${Math.round(v)}%`;

const METRICS = [
  { id: "temp", key: "temperature", get: (h) => h.temp, fmt: deg },
  { id: "feels", key: "feelsLike", get: (h) => h.feels, fmt: deg },
  { id: "rain", key: "rainChance", get: (h) => h.pop ?? 0, fmt: pct, domain: [0, 100] },
  { id: "wind", key: "wind", get: (h) => h.wind, fmt: (v) => `${Math.round(v)}`, zero: true },
  { id: "hum", key: "humidity", get: (h) => h.hum, fmt: pct, domain: [0, 100] },
];

export default function HourlyChart({ data, day, summary, metric }) {
  const { lang, t, locale } = useLanguage();
  const [mid, setMid] = useState("temp");
  const m = METRICS.find((x) => x.id === mid);
  const hours = hoursOfDay(data, day);
  const n = hours.length;

  const wrap = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const COL = Math.max(MIN_COL, w ? w / n : MIN_COL);
  const width = COL * n;
  const step = COL < 52 ? 2 : 1;

  const vals = hours.map(m.get);
  let [lo, hi] = m.domain || [Math.min(...vals), Math.max(...vals)];
  if (m.zero) lo = 0;
  const span = hi - lo || 1;
  const x = (i) => i * COL + COL / 2;
  const y = (v) => TOP + (1 - (v - lo) / span) * (H - TOP - BOT);

  let line = `M ${x(0)} ${y(vals[0])}`;
  for (let i = 1; i < n; i++) {
    const mx = (x(i - 1) + x(i)) / 2;
    line += ` C ${mx} ${y(vals[i - 1])}, ${mx} ${y(vals[i])}, ${x(i)} ${y(vals[i])}`;
  }
  const area = `${line} L ${x(n - 1)} ${H} L ${x(0)} ${H} Z`;

  const root = useRef(null);
  useGSAP(() => {
    const d = (s) => (prefersReduced() ? 0 : s);
    gsap.fromTo("[data-curve]", { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: d(0.8), ease: "power2.out", overwrite: "auto" });
    gsap.fromTo("[data-area]", { autoAlpha: 0 }, { autoAlpha: 1, duration: d(0.5), delay: d(0.25), overwrite: "auto" });
  }, { dependencies: [mid, day, data], scope: root });

  const unit = mid === "wind" ? (metric ? "km/h" : "mph") : "";

  return (
    <section ref={root} data-panel className="panel">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{day === 0 ? t("next24") : `${summary.dateText}، ${t("hourByHour")}`}</h2>
          {unit && <p className="text-sm text-ink3">{t("windSpeed")} {unit}</p>}
        </div>
        <div role="group" aria-label={t("chartMetric")} className="flex max-w-full gap-1.5 overflow-x-auto pb-1">
          {METRICS.map((item) => (
            <button key={item.id} onClick={() => setMid(item.id)} aria-pressed={item.id === mid}
              className={`press shrink-0 rounded-full px-3.5 py-1.5 text-sm ${item.id === mid ? "bg-white/25 font-medium" : "bg-white/[0.07]"}`}>
              {t(item.key)}
            </button>
          ))}
        </div>
      </div>

      <div ref={wrap} className="overflow-x-auto pb-2" tabIndex={0} aria-label={t("hourlyForecast")}>
        <div className="relative" style={{ width }}>
          <svg width={width} height={H} className="block" role="img"
            aria-label={`${t(m.key)} · ${day === 0 ? t("next24") : summary.label} · ${m.fmt(Math.min(...vals))}–${m.fmt(Math.max(...vals))}`}>
            <defs>
              <linearGradient id="hc-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0.26" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path data-area d={area} fill="url(#hc-fill)" />
            <path data-curve d={line} pathLength="100" strokeDasharray="100" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
            {day === 0 && <circle cx={x(0)} cy={y(vals[0])} r="5" fill="#ffd27a" />}
          </svg>
          {hours.map((h, i) => (i % step === 0 || i === n - 1) && (
            <span key={h.time} className="absolute -translate-x-1/2 text-sm font-medium" style={{ left: x(i), top: y(vals[i]) - 28 }}>
              {m.fmt(vals[i])}
            </span>
          ))}
          <div className="flex">
            {hours.map((h, i) => (
              <div key={h.time} className="flex flex-col items-center gap-1.5 py-2" style={{ width: COL }}>
                <WeatherIcon kind={describe(h.code)[1]} night={!h.day} size={22} />
                <span className="text-xs text-cool">{h.pop > 0 ? `${h.pop}%` : "\u00A0"}</span>
                <span className="whitespace-nowrap text-xs text-ink2">
                  {i % step === 0 ? (day === 0 && i === 0 ? (lang === "ar" ? "الآن" : "Now") : new Date(h.time).toLocaleTimeString(locale, { hour: "numeric" })) : "\u00A0"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
