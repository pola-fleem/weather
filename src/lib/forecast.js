import { describe } from "./wmo.js";
import { tr, weatherText } from "./i18n.js";

const FIELDS = {
  temp: "temperature_2m", feels: "apparent_temperature", hum: "relative_humidity_2m", wind: "wind_speed_10m",
  windDir: "wind_direction_10m", gust: "wind_gusts_10m", pressure: "pressure_msl", vis: "visibility",
  cloud: "cloud_cover", dew: "dew_point_2m", precip: "precipitation", pop: "precipitation_probability",
  code: "weather_code", day: "is_day",
};

const hourAt = (forecast, index) => {
  const hour = { time: forecast.hourly.time[index] };
  for (const [shortName, apiField] of Object.entries(FIELDS)) {
    hour[shortName] = forecast.hourly[apiField]?.[index];
  }
  return hour;
};

export const nowIndex = (forecast) =>
  Math.max(0, forecast.hourly.time.findIndex((time) => time.slice(0, 13) === forecast.current.time.slice(0, 13)));

export function hoursFrom(forecast, count = 24) {
  const startIndex = nowIndex(forecast);
  return forecast.hourly.time
    .slice(startIndex, startIndex + count)
    .map((_, offset) => hourAt(forecast, startIndex + offset));
}

export function hoursOfDay(forecast, dayIndex) {
  if (dayIndex === 0) return hoursFrom(forecast, 24);
  const date = forecast.daily.time[dayIndex];
  const dayHours = [];
  forecast.hourly.time.forEach((time, index) => {
    if (time.startsWith(date)) dayHours.push(hourAt(forecast, index));
  });
  return dayHours;
}

export function outlook(forecast, language = "en") {
  const upcomingHours = hoursFrom(forecast);
  const hasWetWeather = (hour) => ["rain", "storm", "snow"].includes(describe(hour.code)[2]);
  const eventIndex = upcomingHours.findIndex((hour) => hasWetWeather(hour) || hour.pop >= 60);
  if (eventIndex < 0) return tr(language, "noRain");

  const eventHour = upcomingHours[eventIndex];
  const eventMood = describe(eventHour.code)[2];
  const eventKind = eventMood === "snow" ? "Snow" : "Rain";
  if (eventIndex === 0) {
    return hasWetWeather(eventHour)
      ? `${weatherText(language, describe(eventHour.code)[0])} ${language === "ar" ? "الآن." : "right now."}`
      : tr(language, "rainLikelyNow");
  }

  const localTime = new Date(eventHour.time).toLocaleTimeString(language === "ar" ? "ar-EG" : "en-US", { hour: "numeric" });
  return language === "ar"
    ? `${eventKind === "Snow" ? "الثلج" : "المطر"} ${tr(language, "likelyAround")} ${localTime}.`
    : `${eventKind} ${tr(language, "likelyAround")} ${localTime}.`;
}
