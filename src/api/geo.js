import { getJson } from "./http.js";

const NOMINATIM = "https://nominatim.openstreetmap.org";
const unique = (arr) => arr.filter((v, i) => v && arr.indexOf(v) === i);

const KINDS = {
  neighbourhood: "Neighbourhood", suburb: "Suburb", quarter: "Quarter", city_district: "District", district: "District",
  borough: "Borough", village: "Village", hamlet: "Hamlet", town: "Town", city: "City", municipality: "Municipality",
  county: "County", state: "Region", road: "Street", residential: "Street", amenity: "Place", building: "Building",
};

function fromNominatim(a = {}, lat, lon, forcedName) {
  const local = a.neighbourhood || a.suburb || a.quarter || a.city_district || a.borough || a.village || a.hamlet || a.town || "";
  const name = forcedName || local || a.city || a.county || a.state || "Your location";
  const chain = unique([a.neighbourhood, a.suburb, a.quarter, a.city_district, a.borough, a.village, a.hamlet, a.city || a.town || a.municipality, a.county, a.state, a.country])
    .filter((v) => v !== name)
    .slice(0, 4);
  return { name, subtitle: chain.join(", "), latitude: Number(lat), longitude: Number(lon) };
}

export async function reverseGeocode(latitude, longitude, signal, language = "en") {
  try {
    const q = new URLSearchParams({ format: "jsonv2", lat: latitude, lon: longitude, zoom: 18, addressdetails: 1, "accept-language": language });
    const d = await getJson(`${NOMINATIM}/reverse?${q}`, signal);
    if (d.address) return fromNominatim(d.address, latitude, longitude);
  } catch (e) { if (signal?.aborted) throw e; }

  try {
    const q = new URLSearchParams({ latitude, longitude, localityLanguage: language });
    const d = await getJson(`https://api.bigdatacloud.net/data/reverse-geocode-client?${q}`, signal);
    const name = d.locality || d.city || d.principalSubdivision || "Your location";
    const subtitle = unique([d.locality ? d.city : "", d.principalSubdivision, d.countryName]).filter((v) => v !== name).join(", ");
    return { name, subtitle, latitude, longitude };
  } catch (e) { if (signal?.aborted) throw e; }

  return { name: "Your location", subtitle: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`, latitude, longitude };
}

export async function searchPlaces(query, signal, near, language = "en") {
  let results = [];
  let failures = 0;

  try {
    const p = { format: "jsonv2", q: query, limit: 8, addressdetails: 1, "accept-language": language };
    if (near) p.viewbox = [near.longitude - 1.2, near.latitude + 1.2, near.longitude + 1.2, near.latitude - 1.2].join(",");
    const d = await getJson(`${NOMINATIM}/search?${new URLSearchParams(p)}`, signal);
    results = d.map((r) => ({
      id: `n${r.place_id}`,
      kind: KINDS[r.addresstype] || KINDS[r.type] || "",
      ...fromNominatim(r.address, r.lat, r.lon, r.name || undefined),
    }));
    const seen = new Set();
    results = results.filter((r) => { const k = `${r.name}|${r.subtitle}`; if (seen.has(k)) return false; seen.add(k); return true; });
  } catch (e) { if (signal?.aborted) throw e; failures++; }

  if (results.length === 0) {
    try {
      const q = new URLSearchParams({ name: query, count: 8, language, format: "json" });
      const d = await getJson(`https://geocoding-api.open-meteo.com/v1/search?${q}`, signal);
      results = (d.results || []).map((r) => ({
        id: `o${r.id}`, kind: "",
        name: r.name,
        subtitle: unique([r.admin3, r.admin2, r.admin1, r.country]).filter((v) => v !== r.name).join(", "),
        latitude: r.latitude, longitude: r.longitude,
      }));
    } catch (e) { if (signal?.aborted) throw e; failures++; }
  }

  if (results.length === 0 && failures === 2) throw new Error("Search services are unreachable. Check your internet connection.");
  return results;
}
