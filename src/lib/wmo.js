const WMO = {
  0: ["Clear sky", "sun", "clear"], 1: ["Mostly clear", "sun", "clear"], 2: ["Partly cloudy", "partly", "cloud"], 3: ["Overcast", "cloud", "cloud"],
  45: ["Fog", "fog", "fog"], 48: ["Freezing fog", "fog", "fog"],
  51: ["Light drizzle", "drizzle", "rain"], 53: ["Drizzle", "drizzle", "rain"], 55: ["Heavy drizzle", "drizzle", "rain"],
  56: ["Freezing drizzle", "drizzle", "rain"], 57: ["Freezing drizzle", "drizzle", "rain"],
  61: ["Light rain", "rain", "rain"], 63: ["Rain", "rain", "rain"], 65: ["Heavy rain", "rain", "rain"],
  66: ["Freezing rain", "rain", "rain"], 67: ["Freezing rain", "rain", "rain"],
  71: ["Light snow", "snow", "snow"], 73: ["Snow", "snow", "snow"], 75: ["Heavy snow", "snow", "snow"], 77: ["Snow grains", "snow", "snow"],
  80: ["Rain showers", "rain", "rain"], 81: ["Rain showers", "rain", "rain"], 82: ["Violent showers", "rain", "rain"],
  85: ["Snow showers", "snow", "snow"], 86: ["Snow showers", "snow", "snow"],
  95: ["Thunderstorm", "storm", "storm"], 96: ["Thunderstorm with hail", "storm", "storm"], 99: ["Thunderstorm with hail", "storm", "storm"],
};

export const describe = (code) => WMO[code] || ["Unknown", "cloud", "cloud"];
export const sceneKey = (code, isDay) => `${describe(code)[2]}-${isDay ? "day" : "night"}`;

const SKY = {
  "clear-day": ["#1565c8", "#3f93e2", "#8cc8f4"],
  "clear-night": ["#050a22", "#141c52", "#303a82"],
  "cloud-day": ["#3f5878", "#6a809c", "#97a8bd"],
  "cloud-night": ["#0f1624", "#222e44", "#3a475f"],
  "rain-day": ["#27323f", "#44566a", "#6c8095"],
  "rain-night": ["#090e17", "#18232f", "#2b3b4d"],
  "snow-day": ["#4d6683", "#7690ad", "#a9bdd4"],
  "snow-night": ["#18223a", "#323f5e", "#566b8d"],
  "fog-day": ["#586571", "#808b97", "#a8b0b9"],
  "fog-night": ["#161b22", "#2c343e", "#47515c"],
  "storm-day": ["#1f1c38", "#38335f", "#625d8c"],
  "storm-night": ["#0a0818", "#1c1738", "#342e66"],
};

export const skyCss = (key) => `linear-gradient(180deg, ${(SKY[key] || SKY["clear-night"]).join(", ")})`;
