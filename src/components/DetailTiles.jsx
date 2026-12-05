import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { prefersReduced } from "../lib/motion.js";
import { useLanguage } from "../lib/LanguageContext.jsx";

const CARD = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
const CARD_AR = ["شمال", "شمال-شمال شرق", "شمال شرق", "شرق-شمال شرق", "شرق", "شرق-جنوب شرق", "جنوب شرق", "جنوب-جنوب شرق", "جنوب", "جنوب-جنوب غرب", "جنوب غرب", "غرب-جنوب غرب", "غرب", "غرب-شمال غرب", "شمال غرب", "شمال-شمال غرب"];
const UV_STOPS = ["#4ade80", "#facc15", "#fb923c", "#ef4444", "#a855f7"];
const time = (d, locale) => d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
const hm = (min, lang) => lang === "ar" ? `${Math.floor(min / 60)} س ${min % 60} د` : `${Math.floor(min / 60)}h ${min % 60}m`;
const r = Math.round;

function Tile({ title, tag, className = "", children }) {
  return (
    <div className={`panel flex flex-col !p-4 ${className}`}>
      <h3 className="mb-2 flex items-baseline justify-between gap-2 text-sm text-ink2">
        <span>{title}</span>{tag && <span className="text-xs text-ink3">{tag}</span>}
      </h3>
      {children}
    </div>
  );
}

const Note = ({ children }) => <p className="mt-auto pt-2 text-xs text-ink2">{children}</p>;
const Big = ({ children }) => <div className="text-4xl font-light">{children}</div>;

export default function DetailTiles({ s, metric }) {
  const { t, lang } = useLanguage();
  const root = useRef(null);
  const unit = metric ? "km/h" : "mph";
  const deg = "°";

  const diff = s.today ? s.feels - s.actual : null;
  const feelsNote = s.today
    ? (Math.abs(diff) < 1 ? t("lowActual") : diff > 0 ? t("warmer") : t("cooler"))
    : t("lowestOvernight").replace("{n}", `${r(s.feelsLow)}${deg}`);

  const hum = s.humidity == null ? null : r(s.humidity);
  const humLabel = hum == null ? "" : hum < 30 ? t("dry") : hum < 60 ? t("comfortable") : hum < 80 ? t("humid") : t("veryHumid");
  const uv = r(s.uv);
  const uvLabel = uv < 3 ? t("low") : uv < 6 ? t("moderate") : uv < 8 ? t("high") : uv < 11 ? t("veryHigh") : t("extreme");
  const hpa = s.pressure == null ? null : r(s.pressure);
  const hpaLabel = hpa == null ? "" : hpa < 1000 ? t("low") : hpa < 1020 ? t("normal") : t("high");
  const cloud = s.cloud == null ? null : r(s.cloud);
  const cloudLabel = cloud == null ? "" : cloud < 20 ? t("clear") : cloud < 50 ? t("mostlyClear") : cloud < 80 ? t("partlyCloudy") : t("overcast");
  const dewC = s.dew == null ? null : metric ? s.dew : ((s.dew - 32) * 5) / 9;
  const dewLabel = dewC == null ? "" : dewC <= 10 ? t("dryAir") : dewC <= 16 ? t("comfortable") : dewC <= 21 ? t("sticky") : t("oppressive");
  const vis = s.visKm == null ? null : metric ? s.visKm : s.visKm * 0.621371;
  const visLabel = s.visKm == null ? "" : s.visKm < 1 ? t("veryPoor") : s.visKm < 4 ? t("poor") : s.visKm < 10 ? t("moderate") : t("excellent");
  const direction = Math.round(s.wind.dir / 22.5) % 16;
  const from = lang === "ar" ? CARD_AR[direction] : CARD[direction];

  useGSAP(() => {
    const d = (x) => (prefersReduced() ? 0 : x);
    gsap.fromTo("[data-ring]", { strokeDashoffset: 100 }, { strokeDashoffset: 100 - (hum ?? 0), duration: d(0.9), ease: "power2.out", overwrite: "auto" });
    gsap.fromTo("[data-fill]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: d(0.6), ease: "power3.out", stagger: d(0.05), overwrite: "auto" });
    gsap.fromTo("[data-marker]", { autoAlpha: 0 }, { autoAlpha: 1, duration: d(0.4), delay: d(0.3), overwrite: "auto" });
    gsap.to("[data-needle]", { rotation: `${s.wind.dir + 180}_short`, duration: d(0.8), ease: "power3.out", overwrite: "auto" });
    if (s.progress != null) gsap.fromTo("[data-arc]", { strokeDashoffset: 100 }, { strokeDashoffset: 100 - s.progress * 100, duration: d(1), ease: "power2.out", overwrite: "auto" });
  }, { dependencies: [s], scope: root });

  const p = s.progress;
  const cx = p == null ? 0 : 100 - 80 * Math.cos(Math.PI * p);
  const cy = p == null ? 0 : 100 - 80 * Math.sin(Math.PI * p);

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">{t("details")}</h2>
        <p className="text-sm text-ink3">{s.today ? t("rightNowTotals") : `${s.dateText}، ${t("dailyValues")}`}</p>
      </div>

      <div ref={root} data-panel className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Tile title={t("feelsLike")} tag={s.today ? "" : t("daytimeHigh")}>
          <Big>{r(s.feels)}{deg}</Big>
          <Note>{feelsNote}</Note>
        </Tile>

        <Tile title={t("humidity")} tag={s.today ? "" : t("average")}>
          <div className="relative mx-auto h-20 w-20">
            <svg viewBox="0 0 100 100" className="-rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="9" />
              <circle data-ring cx="50" cy="50" r="42" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round"
                pathLength="100" strokeDasharray="100" strokeDashoffset={100 - (hum ?? 0)} />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-lg font-medium">{hum ?? "–"}%</div>
          </div>
          <Note>{humLabel}</Note>
        </Tile>

        <Tile title={t("wind")} tag={s.today ? "" : t("topSpeed")} className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-4">
            <div className="relative grid h-20 w-20 shrink-0 place-items-center rounded-full border border-white/25">
              <span className="absolute left-1/2 top-1 -translate-x-1/2 text-[10px] text-ink3">{lang === "ar" ? "ش" : "N"}</span>
              <svg data-needle viewBox="0 0 24 24" width="30" height="30" role="img" aria-label={`${t("wind")} ${t("from")} ${from}`}>
                <path d="M12 3l5 14-5-3-5 3z" fill="#fff" />
              </svg>
            </div>
            <div>
              <Big>{r(s.wind.speed)}</Big>
              <div className="text-xs text-ink2">{unit} {t("from")} {from}</div>
            </div>
          </div>
          <Note>{t("gusts")} {r(s.wind.gust)} {unit}</Note>
        </Tile>

        <Tile title={t("uv")} tag={t("dailyMax")}>
          <Big>{uv}</Big>
          <p className="text-sm">{uvLabel}</p>
          <div className="relative mt-3 grid h-1.5 grid-cols-5 gap-0.5">
            {UV_STOPS.map((c) => <span key={c} className="rounded-full" style={{ background: c }} />)}
            <span data-marker className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-slate-900"
              style={{ left: `${Math.min(uv / 11, 1) * 100}%` }} />
          </div>
        </Tile>

        <Tile title={t("pressure")} tag={s.today ? "" : t("average")}>
          <Big>{hpa ?? "–"}</Big>
          <div className="text-xs text-ink2">hPa</div>
          <Note>{hpaLabel} {t("pressure")}</Note>
        </Tile>

        <Tile title={t("visibility")} tag={s.today ? "" : t("average")}>
          <Big>{vis == null ? "–" : vis >= 10 ? r(vis) : vis.toFixed(1)}</Big>
          <div className="text-xs text-ink2">{metric ? "km" : "mi"}</div>
          <Note>{visLabel}</Note>
        </Tile>

        <Tile title={t("cloudCover")} tag={s.today ? "" : t("average")}>
          <Big>{cloud ?? "–"}%</Big>
          <div className="relative mt-2 h-1.5 rounded-full bg-white/15">
            <div data-fill className="absolute inset-y-0 left-0 rounded-full bg-white" style={{ width: `${cloud ?? 0}%` }} />
          </div>
          <Note>{cloudLabel}</Note>
        </Tile>

        <Tile title={t("dewPoint")} tag={s.today ? "" : t("average")}>
          <Big>{s.dew == null ? "–" : `${r(s.dew)}${deg}`}</Big>
          <Note>{dewLabel}</Note>
        </Tile>

        <Tile title={t("rainChance")}>
          <Big>{s.rainChance}%</Big>
          <div className="relative mt-2 h-1.5 rounded-full bg-white/15">
            <div data-fill className="absolute inset-y-0 left-0 rounded-full bg-cool" style={{ width: `${s.rainChance}%` }} />
          </div>
          <Note>{t("highestRain")}</Note>
        </Tile>

        <Tile title={t("precipitation")} tag={t("dailyTotal")}>
          <Big>{s.precip.toFixed(s.precip >= 10 ? 0 : 1)}</Big>
          <div className="text-xs text-ink2">{s.precipUnit}</div>
          <Note>{s.precip === 0 ? t("noPrecipitation") : t("rainSnow")}</Note>
        </Tile>

        <Tile title={t("sun")} className="col-span-2">
          <svg viewBox="0 0 200 110" className="mx-auto w-full max-w-xs" aria-hidden="true">
            <path d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
            {p != null && <path data-arc d="M20 100A80 80 0 0 1 180 100" fill="none" stroke="#ffd27a" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - p * 100} />}
            {p != null && <circle data-marker cx={cx} cy={cy} r="6" fill="#ffd27a" />}
            <line x1="8" y1="100" x2="192" y2="100" stroke="rgba(255,255,255,.3)" />
          </svg>
          <div className="mt-1 flex justify-between text-sm">
            <span>{t("sunrise")} {time(s.sunrise, lang === "ar" ? "ar-EG" : "en-US")}</span><span>{t("sunset")} {time(s.sunset, lang === "ar" ? "ar-EG" : "en-US")}</span>
          </div>
          <Note>
            {hm(s.daylightMin, lang)} {t("daylight")}{s.sunshineMin != null ? `، ${t("sunshine")} ${hm(s.sunshineMin, lang)}` : ""}
            {s.today && p == null ? `. ${t("sunDown")}` : ""}
          </Note>
        </Tile>
      </div>
    </section>
  );
}
