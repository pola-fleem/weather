import { useEffect, useMemo, useState } from "react";
import { skyCss } from "../lib/wmo.js";

const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

function Cloud({ style, dark }) {
  return (
    <svg className="drift absolute" viewBox="0 0 200 90" style={style} fill={dark ? "#27303f" : "#ffffff"} aria-hidden="true">
      <circle cx="60" cy="52" r="26" /><circle cx="100" cy="38" r="34" /><circle cx="142" cy="52" r="26" />
      <rect x="36" y="52" width="130" height="26" rx="13" />
    </svg>
  );
}

function build(mood, night) {
  const r = rng(mood.length * 97 + (night ? 13 : 7));
  const out = [];
  const clouds = (n, opacity, dark, maxTop = 55) =>
    [...Array(n)].map((_, i) => {
      const dur = 80 + r() * 90;
      return <Cloud key={`c${i}`} dark={dark} style={{ top: `${r() * maxTop}%`, width: 240 + r() * 300, opacity: opacity * (0.6 + r() * 0.4), filter: `blur(${2 + r() * 4}px)`, animationDuration: `${dur}s`, animationDelay: `-${r() * dur}s` }} />;
    });
  const stars = (n) => [...Array(n)].map((_, i) => {
    const s = 1 + r() * 2;
    return <span key={`s${i}`} className="star" style={{ left: `${r() * 100}%`, top: `${r() * 62}%`, width: s, height: s, animationDuration: `${2 + r() * 4}s`, animationDelay: `-${r() * 4}s` }} />;
  });
  const rain = (n) => [...Array(n)].map((_, i) => (
    <span key={`r${i}`} className="drop" style={{ left: `${r() * 115 - 5}%`, height: 36 + r() * 44, opacity: 0.25 + r() * 0.45, animationDuration: `${0.55 + r() * 0.5}s`, animationDelay: `-${r() * 1.2}s` }} />
  ));
  const snow = (n) => [...Array(n)].map((_, i) => {
    const s = 3 + r() * 5;
    return <span key={`f${i}`} className="flake" style={{ left: `${r() * 100}%`, width: s, height: s, opacity: 0.5 + r() * 0.45, animationDuration: `${8 + r() * 9}s`, animationDelay: `-${r() * 16}s` }} />;
  });

  if (mood === "clear") {
    if (night) {
      out.push(...stars(80));
      out.push(<div key="moon" className="moon absolute" style={{ top: "9%", right: "12%", width: 120, height: 120 }} />);
    } else {
      out.push(<div key="sun" className="sun-glow absolute" style={{ top: -220, right: -190, width: 640, height: 640 }} />);
      out.push(...clouds(3, 0.4, false, 40));
    }
  } else if (mood === "cloud") {
    if (night) out.push(...stars(30));
    out.push(...clouds(7, night ? 0.35 : 0.6, night, 60));
  } else if (mood === "rain") {
    out.push(...clouds(5, 0.7, true, 35), ...rain(80));
  } else if (mood === "storm") {
    out.push(...clouds(6, 0.8, true, 35), ...rain(120), <div key="flash" className="flash absolute inset-0 bg-white" />);
  } else if (mood === "snow") {
    out.push(...clouds(5, night ? 0.3 : 0.55, night, 35), ...snow(55));
  } else if (mood === "fog") {
    out.push(...[0, 1, 2, 3].map((i) => <div key={`g${i}`} className="fogband" style={{ top: `${14 + i * 20}%`, height: 130, opacity: 0.8 - i * 0.1, animationDuration: `${30 + i * 12}s` }} />));
    out.push(...clouds(2, 0.3, night, 30));
  }
  return out;
}

function Layer({ k }) {
  const [mood, tod] = k.split("-");
  const items = useMemo(() => build(mood, tod === "night"), [mood, tod]);
  return <div className="scene-in absolute inset-0 overflow-hidden" style={{ background: skyCss(k) }}>{items}</div>;
}

export default function WeatherScene({ sceneKey }) {
  const [layers, setLayers] = useState([sceneKey]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setLayers((l) => (l[l.length - 1] === sceneKey ? l : [l[l.length - 1], sceneKey]));
    const t = setTimeout(() => setLayers([sceneKey]), 1500);
    return () => clearTimeout(t);
  }, [sceneKey]);

  useEffect(() => {
    const onVis = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0" data-paused={paused} aria-hidden="true">
      {layers.map((k) => <Layer key={k} k={k} />)}
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.14), rgba(0,0,0,0) 32%, rgba(0,0,0,0.24))" }} />
    </div>
  );
}
