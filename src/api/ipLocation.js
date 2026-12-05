import { getJson } from "./http.js";

const unique = (arr) => arr.filter((v, i) => v && arr.indexOf(v) === i);

export async function locateByIp(signal) {
  let d;
  try {
    d = await getJson("https://get.geojs.io/v1/ip/geo.json", signal);
  } catch (e) {
    if (signal?.aborted) throw e;
    const r = await getJson("https://ipapi.co/json/", signal);
    d = { ...r, country: r.country_name };
  }
  const latitude = Number(d.latitude);
  const longitude = Number(d.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) throw new Error("No location from network");
  const name = d.city || d.region || d.country || "Your area";
  return {
    name,
    subtitle: unique([d.city ? d.region : "", d.country]).filter((v) => v !== name).join(", "),
    latitude,
    longitude,
    approx: true,
  };
}
