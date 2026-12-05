import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function useWeatherMotion(root, data) {
  const reduce = useRef(false);
  const entered = useRef(false);
  const prevTemp = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ reduce: "(prefers-reduced-motion: reduce)", ok: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      reduce.current = !!ctx.conditions.reduce;
    });
    return () => mm.revert();
  }, { scope: root });

  useGSAP(() => {
    if (!data) return;
    const r = reduce.current;
    const d = (s) => (r ? 0 : s);

    const el = root.current.querySelector("[data-temp]");
    const target = Math.round(data.current.temperature_2m);
    if (el && el.firstChild) {
      const write = (v) => { el.firstChild.nodeValue = String(Math.round(v)); };
      const counter = { v: prevTemp.current ?? (r ? target : 0) };
      write(counter.v);
      gsap.to(counter, { v: target, duration: d(0.9), ease: "power3.out", overwrite: true, onUpdate: () => write(counter.v), onComplete: () => write(target) });
    }
    prevTemp.current = target;

    gsap.fromTo("[data-range]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: d(0.6), ease: "power3.out", stagger: d(0.04), overwrite: "auto" });

    if (!entered.current) {
      entered.current = true;
      const dy = r ? 0 : 14;
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from("[data-hero]", { autoAlpha: 0, y: dy, duration: d(0.5), stagger: d(0.06), clearProps: "all" })
        .from("[data-panel]", { autoAlpha: 0, y: dy + 4, duration: d(0.5), stagger: d(0.08), clearProps: "all" }, 0.15);
    }
  }, { dependencies: [data], scope: root });
}
