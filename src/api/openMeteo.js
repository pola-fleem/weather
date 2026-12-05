import { getJson } from "./http.js";

export function fetchForecast({ latitude, longitude, metric }, signal) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    timezone: "auto",
    forecast_days: 7,
    temperature_unit: metric ? "celsius" : "fahrenheit",
    wind_speed_unit: metric ? "kmh" : "mph",
    precipitation_unit: metric ? "mm" : "inch",
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,is_day",
    hourly: "temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,weather_code,pressure_msl,visibility,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,daylight_duration,sunshine_duration,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant",
  });
  return getJson(`https://api.open-meteo.com/v1/forecast?${params}`, signal, 15000);
}
