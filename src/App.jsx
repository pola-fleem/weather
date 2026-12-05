import { useCallback, useEffect, useRef, useState } from "react";
import { fetchForecast } from "./api/openMeteo.js";
import { reverseGeocode } from "./api/geo.js";
import { locateByIp } from "./api/ipLocation.js";
import { sceneKey } from "./lib/wmo.js";
import { summarizeDay } from "./lib/dayDetails.js";
import { APP_NAME } from "./config.js";
import useWeatherMotion from "./hooks/useWeatherMotion.js";
import WeatherScene from "./components/WeatherScene.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import HourlyChart from "./components/HourlyChart.jsx";
import DailyForecast from "./components/DailyForecast.jsx";
import DetailTiles from "./components/DetailTiles.jsx";
import Skeleton from "./components/Skeleton.jsx";
import { LanguageProvider } from "./lib/LanguageContext.jsx";
import { tr } from "./lib/i18n.js";

const DEFAULT_PLACE = { name: "Cairo", subtitle: "Egypt", latitude: 30.0444, longitude: 31.2357 };

const getCurrentPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject({ code: 0 });
    const requestPosition = (highAccuracy) =>
      navigator.geolocation.getCurrentPosition(
        resolve,
        (error) => (highAccuracy && error.code !== 1 ? requestPosition(false) : reject(error)),
        {
          enableHighAccuracy: highAccuracy,
          timeout: highAccuracy ? 12000 : 10000,
          maximumAge: highAccuracy ? 0 : 5 * 60 * 1000,
        }
      );
    requestPosition(true);
  });

const locationNoticeFor = (errorCode) =>
  errorCode === 1
    ? "locBlockedApprox"
    : errorCode === 2
    ? "locUnavailableApprox"
    : errorCode === 3
    ? "locTimeoutApprox"
    : "locBrowserApprox";

export default function App() {
  const [language, setLanguage] = useState(() => localStorage.getItem("weather-language") === "ar" ? "ar" : "en");
  const translate = (key) => tr(language, key);
  const [place, setPlace] = useState(null);
  const [useMetricUnits, setUseMetricUnits] = useState(true);
  const [forecast, setForecast] = useState(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [refreshToken, setRefreshToken] = useState(0);
  const root = useRef(null);
  const languageRef = useRef(language);

  useEffect(() => {
    languageRef.current = language;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.title = APP_NAME;
    localStorage.setItem("weather-language", language);
  }, [language]);

  const locate = useCallback(async () => {
    setNotice("");
    setLocating(true);
    try {
      const { coords } = await getCurrentPosition();
      const resolvedPlace = await reverseGeocode(coords.latitude, coords.longitude, undefined, languageRef.current);
      setPlace({ ...resolvedPlace, accuracy: Math.round(coords.accuracy), language: languageRef.current });
    } catch (error) {
      const noticeKey = locationNoticeFor(error?.code);
      try {
        const approximatePlace = await locateByIp();
        setPlace({ ...approximatePlace, language: null });
        setNotice(noticeKey);
      } catch {
        setPlace((currentPlace) => currentPlace || DEFAULT_PLACE);
        setNotice("locFallback");
      }
    } finally {
      setLocating(false);
    }
  }, []);

  useEffect(() => { locate(); }, [locate]);
  useEffect(() => { setSelectedDay(0); }, [place?.latitude, place?.longitude]);

  useEffect(() => {
    if (!place || !Number.isFinite(place.latitude) || !Number.isFinite(place.longitude) || place.language === language) return;
    const controller = new AbortController();
    reverseGeocode(place.latitude, place.longitude, controller.signal, language).then((localizedPlace) => {
      if (controller.signal.aborted) return;
      setPlace((currentPlace) => currentPlace && currentPlace.latitude === place.latitude && currentPlace.longitude === place.longitude
        ? { ...currentPlace, name: localizedPlace.name, subtitle: localizedPlace.subtitle, language }
        : currentPlace);
    }).catch(() => {});
    return () => controller.abort();
  }, [language, place?.latitude, place?.longitude, place?.language]);

  useEffect(() => {
    if (!place) return;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetchForecast({ ...place, metric: useMetricUnits }, controller.signal)
      .then((nextForecast) => { setForecast(nextForecast); setLoading(false); })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError("forecastError");
        setLoading(false);
      });
    return () => controller.abort();
  }, [place?.latitude, place?.longitude, useMetricUnits, refreshToken]);

  const scene = forecast ? sceneKey(forecast.current.weather_code, forecast.current.is_day) : "clear-night";
  useWeatherMotion(root, forecast);
  const daySummary = forecast ? summarizeDay(forecast, Math.min(selectedDay, forecast.daily.time.length - 1), language) : null;

  return (
    <LanguageProvider value={language}>
    <div ref={root} className="relative min-h-screen">
      <WeatherScene sceneKey={scene} />
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-5 sm:px-8 sm:py-7">
        <Header
          metric={useMetricUnits}
          onToggleUnits={() => setUseMetricUnits((current) => !current)}
          onToggleLanguage={() => setLanguage((current) => current === "en" ? "ar" : "en")}
          onLocate={locate}
          locating={locating}
          onPick={(pickedPlace) => { setNotice(""); setPlace({ ...pickedPlace, language }); }}
          near={place}
        />

        {notice && <p role="status" className="panel mt-4 !px-4 !py-3 text-sm">{translate(notice)}</p>}

        {error && (
          <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-red-300/30 bg-red-950/70 px-4 py-3">
            <span className="flex-1">{translate(error)}</span>
            <button onClick={() => setRefreshToken((current) => current + 1)} className="press rounded-full border border-line bg-white/10 px-4 py-1.5">{translate("tryAgain")}</button>
          </div>
        )}

        {forecast && place && daySummary ? (
          <main className={`transition-opacity duration-200 ${loading ? "opacity-70" : ""}`}>
            <Hero place={place} data={forecast} />
            <div className="flex flex-col gap-4 pb-3">
              <HourlyChart data={forecast} day={selectedDay} summary={daySummary} metric={useMetricUnits} />
              <div className="grid items-start gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
                <DailyForecast data={forecast} day={selectedDay} onSelect={setSelectedDay} />
                <DetailTiles s={daySummary} metric={useMetricUnits} />
              </div>
            </div>
          </main>
        ) : (
          <Skeleton message={error ? translate("weatherUnavailable") : locating ? translate("findingLocation") : translate("loadingWeather")} />
        )}
      </div>
    </div>
    </LanguageProvider>
  );
}
