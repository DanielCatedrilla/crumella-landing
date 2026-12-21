"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { COOKIE_PATH, SPECKLES, WAVE_PATH } from "./splash/cookieGeometry";

/**
 * "The Bite" splash. Shown once per browser session (see the inline script in
 * app/layout.tsx, which sets html[data-splash] before paint; CSS in
 * app/globals.css does the showing/hiding so there is no flash either way).
 *
 * Timeline (seconds): cookie draws 0-0.9, chunks 1.0-1.6, bite 1.6, logo
 * wipe 1.9, tagline 2.5, milk sweeps up and off the top from SEQUENCE_END once the page is ready
 * (load + fonts), never later than MAX_MS.
 */
const SEQUENCE_END_MS = 2650; // milk never starts before the animation has told its story (>= 1.8s minimum)
const MAX_MS = 4000; // milk is forced to start by here, ready or not
const MILK_COVER_MS = 1250; // front wave (0.17s late) is mid-sweep: the screen is fully covered, hide the sky
const MILK_DONE_MS = 2300; // front wave has left the top (0.17s + 2.1s sweep)
const REDUCED_MS = 700;
const SEEN_KEY = "crumella_splash_seen";

// [x, y, rotate, scale] from the prototype
const CHUNKS: ReadonlyArray<readonly [number, number, number, number]> = [
  [82, 76, 20, 1], [107, 101, -15, 0.95], [74, 104, 40, 0.85], [121, 107, 10, 1],
  [98, 70, -30, 0.9], [119, 83, 55, 0.8], [92, 93, 5, 0.7],
];
const CHUNK_POINTS = "-5,-3 2,-5.5 6,-1 3,4.5 -4,3.5";
const CRACKS = ["M84 62 q6 4 10 12", "M112 114 q-8 -2 -12 -9", "M68 90 q5 -2 9 1", "M124 96 q4 4 3 9"];
const CRUMBS: ReadonlyArray<readonly [number, number, number, number]> = [
  // cx, cy, r, extra delay
  [136, 70, 2, 0], [144, 76, 1.6, 0.1], [130, 76, 1.4, 0.05], [140, 82, 1.8, 0.17],
];

export default function SplashLoader() {
  const [done, setDone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const root = rootRef.current;
    // Hidden (returning visit, ?nosplash, or no JS before this ran): nothing to do.
    // (CSS keeps it display:none, so there is nothing to clean up.)
    if (!root || html.dataset.splash !== "on") return;

    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
    const body = document.body;
    body.setAttribute("aria-busy", "true");

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };
    const started = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      html.dataset.splash = "done";
      body.removeAttribute("aria-busy");
      setDone(true);
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ready = new Promise<void>((resolve) => {
      const afterLoad = () => {
        const fonts = document.fonts?.ready ?? Promise.resolve();
        fonts.then(() => resolve(), () => resolve());
      };
      if (document.readyState === "complete") afterLoad();
      else window.addEventListener("load", afterLoad, { once: true });
    });

    let milkStarted = false;
    const startMilk = () => {
      if (milkStarted || finished) return;
      milkStarted = true;
      if (reduced) {
        root.classList.add("splash-out");
        later(finish, 300);
        return;
      }
      root.classList.add("milk-go");
      later(() => root.classList.add("milk-covered"), MILK_COVER_MS);
      later(finish, MILK_DONE_MS);
    };

    const earliest = reduced ? REDUCED_MS : SEQUENCE_END_MS;
    // Whichever comes later of "page ready" and the minimum, but never past MAX_MS.
    later(startMilk, MAX_MS); // hard cap
    ready.then(() => {
      const elapsed = performance.now() - started;
      later(startMilk, Math.max(0, earliest - elapsed));
    });

    return () => {
      timers.forEach(clearTimeout);
      // If React unmounts us mid-flight (Strict Mode, route error), never leave the page locked.
      if (!finished && html.dataset.splash === "on") {
        html.dataset.splash = "done";
        body.removeAttribute("aria-busy");
      }
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} className="splash" aria-hidden="true">
      <div className="splash-scr">
        <svg className="splash-art" viewBox="0 0 200 170" focusable="false">
          <defs>
            <clipPath id="splash-cp"><circle cx="100" cy="92" r="50" /></clipPath>
          </defs>
          <ellipse className="sp-shadow" cx="100" cy="150" rx="42" ry="5" />
          <path className="sp-thick" d={COOKIE_PATH} transform="translate(0 6)" />
          <path className="sp-fill" d={COOKIE_PATH} />
          <g className="sp-deco">
            <path className="sp-hl" d="M64 84 Q68 60 92 51" />
            {CRACKS.map((d) => <path key={d} className="sp-crack" d={d} />)}
            {SPECKLES.map((s, i) => (
              <circle key={i} className={s.light ? "sp-spk light" : "sp-spk"} cx={s.cx} cy={s.cy} r={s.r} />
            ))}
          </g>
          <g>
            {CHUNKS.map(([x, y, rot, sc], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
                <g className="sp-chip" style={{ animationDelay: `${(1.0 + i * 0.08).toFixed(2)}s` }}>
                  <polygon className="sp-chunk" points={CHUNK_POINTS} />
                  <path className="sp-chunk-hl" d="M-3 -2.2 L0 -3.8" />
                </g>
              </g>
            ))}
          </g>
          <path className="sp-out" d={COOKIE_PATH} pathLength={1} />
          <g clipPath="url(#splash-cp)">
            <g className="sp-bite">
              <g className="sp-bite-edge"><circle cx="130" cy="54" r="12.5" /><circle cx="141" cy="65" r="12.5" /><circle cx="146" cy="79" r="11.5" /></g>
              <g className="sp-bite-in"><circle cx="130" cy="54" r="10.8" /><circle cx="141" cy="65" r="10.8" /><circle cx="146" cy="79" r="9.8" /></g>
              <g className="sp-bite-bg"><circle cx="130" cy="54" r="8.8" /><circle cx="141" cy="65" r="8.8" /><circle cx="146" cy="79" r="7.8" /></g>
            </g>
          </g>
          <g className="sp-crumbs">
            {CRUMBS.map(([cx, cy, r, d], i) => (
              <circle key={i} className="sp-crumb" cx={cx} cy={cy} r={r}
                style={d ? { animationDelay: `${(1.75 + d).toFixed(2)}s` } : undefined} />
            ))}
          </g>
        </svg>

        <div className="splash-logo">
          <Image src="/crumelladark.png" alt="" width={516} height={101} priority />
        </div>
        <div className="splash-tag">Made to remember</div>
        <div className="splash-prog"><i /></div>
      </div>

      <div className="splash-milk">
        <div className="splash-rise splash-r1">
          <div className="splash-wv"><svg viewBox="0 0 760 40"><path d={WAVE_PATH} /></svg></div>
          <div className="splash-bd" />
        </div>
        <div className="splash-rise splash-r2">
          <div className="splash-wv"><svg viewBox="0 0 760 40"><path d={WAVE_PATH} /></svg></div>
          <div className="splash-bd" />
        </div>
      </div>
    </div>
  );
}
