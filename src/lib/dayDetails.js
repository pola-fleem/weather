import { nowIndex } from "./forecast.js";
import { tr } from "./i18n.js";

const average = (values) => {
  const availableValues = values.filter((value) => value != null);
  if (availableValues.length === 0) return null;
  return availableValues.reduce((total, value) => total + value, 0) / availableValues.length;
};

export function summarizeDay(forecast, dayIndex, language = "en") {
  const { current, daily, hourly } = forecast;
  const isToday = dayIndex === 0;
  const date = daily.time[dayIndex];
  const dayHourIndexes = hourly.time
    .map((time, index) => (time.startsWith(date) ? index : -1))
    .filter((index) => index >= 0);
  const averageFor = (field) => average(dayHourIndexes.map((index) => hourly[field]?.[index]));
  const currentHourIndex = nowIndex(forecast);
  const currentHourValue = (field) => hourly[field]?.[currentHourIndex] ?? null;
  const toKilometres = (value) => {
    if (value == null) return null;
    const metres = forecast.hourly_units?.visibility === "ft" ? value * 0.3048 : value;
    return metres / 1000;
  };

  const sunrise = new Date(daily.sunrise[dayIndex]);
  const sunset = new Date(daily.sunset[dayIndex]);
  let progress = null;
  if (isToday) {
    const daylightProgress = (new Date(current.time) - sunrise) / (sunset - sunrise);
    progress = daylightProgress >= 0 && daylightProgress <= 1 ? daylightProgress : null;
  }
  const day0 = new Date(`${date}T00:00`);
  const locale = language === "ar" ? "ar-EG" : "en-US";

  return {
    today: isToday,
    label: isToday ? tr(language, "today") : day0.toLocaleDateString(locale, { weekday: "long" }),
    dateText: day0.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" }),
    high: daily.temperature_2m_max[dayIndex],
    low: daily.temperature_2m_min[dayIndex],
    feels: isToday ? current.apparent_temperature : daily.apparent_temperature_max[dayIndex],
    feelsLow: daily.apparent_temperature_min[dayIndex],
    actual: isToday ? current.temperature_2m : null,
    humidity: isToday ? current.relative_humidity_2m : averageFor("relative_humidity_2m"),
    wind: {
      speed: isToday ? current.wind_speed_10m : daily.wind_speed_10m_max[dayIndex],
      dir: isToday ? current.wind_direction_10m : daily.wind_direction_10m_dominant[dayIndex],
      gust: isToday ? current.wind_gusts_10m : daily.wind_gusts_10m_max[dayIndex],
    },
    uv: daily.uv_index_max[dayIndex],
    pressure: isToday ? current.pressure_msl : averageFor("pressure_msl"),
    visKm: toKilometres(isToday ? currentHourValue("visibility") : averageFor("visibility")),
    cloud: isToday ? currentHourValue("cloud_cover") : averageFor("cloud_cover"),
    dew: isToday ? currentHourValue("dew_point_2m") : averageFor("dew_point_2m"),
    rainChance: daily.precipitation_probability_max[dayIndex] ?? 0,
    precip: daily.precipitation_sum[dayIndex] ?? 0,
    precipUnit: forecast.daily_units?.precipitation_sum || "mm",
    sunrise, sunset, progress,
    daylightMin: Math.round((daily.daylight_duration?.[dayIndex] ?? (sunset - sunrise) / 1000) / 60),
    sunshineMin: daily.sunshine_duration ? Math.round(daily.sunshine_duration[dayIndex] / 60) : null,
  };
}
