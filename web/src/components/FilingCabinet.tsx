"use client";

// The home page filing cabinet: every page is a file in a drawer. The file
// facing you is the current one; the rest stand behind it, each showing only
// its top strip and tab. The arrow buttons or arrow keys flip through them in
// an endless loop (swiping, dragging and the scroll wheel don't, so the order
// never spins by accident); pick one and it lifts out of the drawer,
// grows to fill the screen, and the page opens. Coming back plays it in
// reverse and leaves the same file in front.
//
// Each file is a real link (new tabs, crawlers and screen readers work as
// normal). The stack's geometry is in globals.css ("Filing cabinet"); this
// file only moves one number per file (--d) plus hover and lift, with GSAP.
// The list of files is src/data/cabinet.ts. Two of them are personal: once
// someone has searched, they show that search ("Books, Brighton"); see
// src/lib/recent.ts.

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { gsap } from "gsap";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CABINET, type CabinetColor, type CabinetFile } from "@/data/cabinet";
import { readRecent, type RecentSearch } from "@/lib/recent";

const COLORS: Record<CabinetColor, { bg: string; fg: string; sub: string; pill: string; pillFg: string; edge?: boolean }> = {
  teal: { bg: "var(--color-primary)", fg: "#ffffff", sub: "rgb(255 255 255 / 0.8)", pill: "var(--color-accent)", pillFg: "var(--color-ink)" },
  coral: { bg: "var(--color-accent)", fg: "var(--color-ink)", sub: "color-mix(in srgb, var(--color-ink) 75%, transparent)", pill: "var(--color-primary)", pillFg: "#ffffff" },
  white: { bg: "#ffffff", fg: "var(--color-ink)", sub: "var(--color-ink-2)", pill: "var(--color-primary)", pillFg: "#ffffff", edge: true },
  sky: { bg: "var(--color-sky)", fg: "var(--color-ink)", sub: "var(--color-ink-2)", pill: "var(--color-primary)", pillFg: "#ffffff" },
  mist: { bg: "var(--color-paper-2)", fg: "var(--color-ink)", sub: "var(--color-ink-2)", pill: "var(--color-primary)", pillFg: "#ffffff", edge: true },
};

const EDGE = "color-mix(in srgb, var(--color-ink) 10%, transparent)";
const STORE = "wcid:cabinet";

/** Where file i sits for progress p: 0 in front, 1, 2... behind, (-1, 0) leaving. */
function depthOf(i: number, p: number, n: number) {
  let d = (((i - p) % n) + n) % n;
  if (d > n - 1) d -= n;
  return d;
}
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Note which file was opened, so coming back can return to it. */
function saveReturn(i: number) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify({ i, t: Date.now() }));
  } catch {}
}
/** The file opened from here in the last half hour. Read without clearing:
 *  in development React mounts effects twice, and the second mount must still
 *  find it. clearReturn() runs once the return animation actually starts. */
function peekReturn(n: number): number | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as { i: number; t: number } | null;
    if (saved && Number.isInteger(saved.i) && saved.i >= 0 && saved.i < n && Date.now() - saved.t < 30 * 60_000) return saved.i;
    sessionStorage.removeItem(STORE);
  } catch {}
  return null;
}
function clearReturn() {
  try {
    sessionStorage.removeItem(STORE);
  } catch {}
}

/** A personal slot's folder, filled in from one of the visitor's searches. */
function personalFile(base: CabinetFile, r: RecentSearch): CabinetFile {
  const what = r.what.charAt(0).toUpperCase() + r.what.slice(1);
  // Their items first, then a box and a pin: never another folder's couch.
  const stickers = [...r.icons, "package", "round_pushpin"].filter((v, k, a) => a.indexOf(v) === k).slice(0, 3);
  const around =
    r.place === "Greater Boston" ? "Places across Greater Boston" : r.place === "your area" ? "Places near you" : `Places in and around ${r.place}`;
  return {
    ...base,
    title: `${what}, ${r.place}`,
    href: r.href,
    preview: {
      heading: `Where to donate ${r.what} in ${r.place}`,
      line: `Your last search. ${around} that take ${r.what}. Check what each one turns away before you go.`,
    },
    art: { tab: r.icons[0] ?? base.art.tab, stickers, stamp: r.place },
  };
}

export function FilingCabinet() {
  // Two slots show the visitor's last searches, newest first. They're read
  // after hydration, so the server and first paint show the default folders.
  const [recent, setRecent] = useState<RecentSearch[]>([]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of localStorage after hydration
    setRecent(readRecent());
  }, []);
  const files = useMemo(
    () => CABINET.map((f) => (f.personal !== undefined && recent[f.personal] ? personalFile(f, recent[f.personal]) : f)),
    [recent],
  );
  const n = files.length;
  const router = useRouter();
  const stageRef = useRef<HTMLUListElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const fileRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const st = useRef({
    p: 0,
    target: 0,
    front: 0,
    vis: 5,
    hv: files.map(() => ({ v: 0 })),
    lf: files.map(() => ({ v: 0 })),
    busy: false,
    reduced: false,
  });
  const [front, setFront] = useState(0);

  function paint() {
    const s = st.current;
    fileRefs.current.forEach((el, i) => {
      if (!el) return;
      const d = depthOf(i, s.p, n);
      el.style.setProperty("--d", d.toFixed(4));
      el.style.setProperty("--h", s.hv[i].v.toFixed(3));
      el.style.setProperty("--lift", s.lf[i].v.toFixed(3));
      // Hidden files keep their place in the tab order but can't be clicked.
      el.style.pointerEvents = d <= -0.5 || d >= s.vis - 0.5 ? "none" : "";
    });
    const f = mod(Math.round(s.p), n);
    if (f !== s.front) {
      s.front = f;
      setFront(f);
    }
  }

  function goTo(target: number, duration = 0.55) {
    const s = st.current;
    s.target = target;
    if (s.reduced) {
      gsap.killTweensOf(s);
      s.p = target;
      paint();
      return;
    }
    gsap.to(s, { p: target, duration, ease: "power3.out", overwrite: true, onUpdate: paint });
  }

  function step(dir: number) {
    const s = st.current;
    if (s.busy) return;
    goTo(Math.round(s.target) + dir);
  }

  // Lift the file out, grow a sheet of its color from it to the full screen,
  // fade to the page color, then open the page.
  function open(i: number) {
    const s = st.current;
    const el = fileRefs.current[i];
    const sheet = sheetRef.current;
    const paper = paperRef.current;
    if (!el || !sheet || !paper) return;
    s.busy = true;
    router.prefetch(files[i].href);
    let delta = mod(i - Math.round(s.p), n);
    if (delta > n / 2) delta -= n;
    const target = Math.round(s.p) + delta;
    s.target = target;
    gsap.to(s.hv[i], { v: 0, duration: 0.2, onUpdate: paint });
    const tl = gsap.timeline();
    if (Math.abs(target - s.p) > 0.01) tl.to(s, { p: target, duration: 0.45, ease: "power3.inOut", onUpdate: paint });
    tl.to(s.lf[i], { v: 1, duration: 0.38, ease: "power2.out", onUpdate: paint });
    tl.add(() => {
      const r = (el.querySelector(".cab-body") as HTMLElement).getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      sheet.style.background = COLORS[files[i].color].bg;
      sheet.style.borderRadius = `${24 / Math.min(r.width / vw, r.height / vh)}px`;
      gsap.set(paper, { opacity: 0 });
      gsap.set(sheet, { visibility: "visible", x: r.left, y: r.top, scaleX: r.width / vw, scaleY: r.height / vh });
      el.style.opacity = "0";
      gsap
        .timeline({ onComplete: () => router.push(files[i].href) })
        .to(sheet, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.55, ease: "power3.inOut" })
        .to(paper, { opacity: 1, duration: 0.2, ease: "none" }, "-=0.08");
    });
  }

  // Back from a page: start full screen in the page color and shrink into the
  // same file, then set it down in the drawer.
  function reverse(i: number) {
    const s = st.current;
    const el = fileRefs.current[i];
    const sheet = sheetRef.current;
    const paper = paperRef.current;
    const stage = stageRef.current;
    if (!el || !sheet || !paper || !stage) return;
    s.busy = true;
    s.lf[i].v = 1;
    paint();
    const sr = stage.getBoundingClientRect();
    if (sr.top < 0 || sr.bottom > window.innerHeight) {
      window.scrollTo({ top: window.scrollY + sr.top - Math.max(0, (window.innerHeight - sr.height) / 2), behavior: "instant" });
    }
    const r = (el.querySelector(".cab-body") as HTMLElement).getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    sheet.style.background = COLORS[files[i].color].bg;
    sheet.style.borderRadius = `${24 / Math.min(r.width / vw, r.height / vh)}px`;
    gsap.set(paper, { opacity: 1 });
    gsap.set(sheet, { visibility: "visible", x: 0, y: 0, scaleX: 1, scaleY: 1 });
    el.style.opacity = "0";
    gsap
      .timeline({
        onComplete: () => {
          s.busy = false;
        },
      })
      .to(paper, { opacity: 0, duration: 0.18, ease: "none" })
      .to(sheet, { x: r.left, y: r.top, scaleX: r.width / vw, scaleY: r.height / vh, duration: 0.5, ease: "power3.inOut" })
      .add(() => {
        gsap.set(sheet, { visibility: "hidden" });
        el.style.opacity = "";
      })
      .to(s.lf[i], { v: 0, duration: 0.42, ease: "power2.out", onUpdate: paint });
  }

  useEffect(() => {
    const s = st.current;
    const stage = stageRef.current;
    if (!stage) return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const readVis = () => {
      s.vis = parseFloat(getComputedStyle(stage).getPropertyValue("--vis")) || 5;
      paint();
    };
    const readMotion = () => {
      s.reduced = motionQuery.matches;
    };
    readMotion();
    readVis();
    motionQuery.addEventListener("change", readMotion);
    window.addEventListener("resize", readVis);

    // Clear anything an earlier open left behind. Next can keep this page's
    // DOM while another route is showing, so the full-screen sheet and the
    // hidden file from the pull-out may still be there.
    s.busy = false;
    s.lf.forEach((o) => (o.v = 0));
    s.hv.forEach((o) => (o.v = 0));
    fileRefs.current.forEach((el) => el && (el.style.opacity = ""));
    if (sheetRef.current) gsap.set(sheetRef.current, { visibility: "hidden" });
    if (paperRef.current) gsap.set(paperRef.current, { opacity: 0 });
    paint();

    // Returning from a file's page: put that file back in front.
    const back = peekReturn(n);
    let raf = 0;
    if (back !== null) {
      const i = back;
      s.p = i;
      s.target = i;
      paint();
      if (s.reduced) clearReturn();
      else
        raf = requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            clearReturn();
            reverse(i);
          }),
        );
    }

    const hv = s.hv;
    const lf = s.lf;
    return () => {
      cancelAnimationFrame(raf);
      motionQuery.removeEventListener("change", readMotion);
      window.removeEventListener("resize", readVis);
      gsap.killTweensOf(s);
      hv.forEach((o) => gsap.killTweensOf(o));
      lf.forEach((o) => gsap.killTweensOf(o));
    };
    // Runs once: everything it uses lives in refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard: keep focus on the file in front as it changes.
  useEffect(() => {
    const stage = stageRef.current;
    const el = fileRefs.current[front];
    if (stage && el && stage.contains(document.activeElement) && document.activeElement !== el) el.focus({ preventScroll: true });
  }, [front]);

  function onKeyDown(e: React.KeyboardEvent) {
    const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    step(dir);
  }

  function onFileClick(e: React.MouseEvent, i: number) {
    const s = st.current;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // new tab or window: let the browser do it
    saveReturn(i);
    if (s.reduced) return; // plain navigation, no animation
    e.preventDefault();
    if (!s.busy) open(i);
  }

  function hover(i: number, on: boolean, e: React.PointerEvent) {
    const s = st.current;
    if (e.pointerType !== "mouse" || s.reduced || s.busy) return;
    gsap.to(s.hv[i], { v: on ? 1 : 0, duration: on ? 0.28 : 0.22, ease: "power2.out", overwrite: true, onUpdate: paint });
  }

  return (
    <section aria-labelledby="cabinet-title" className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <h2 id="cabinet-title" className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
          Everything else on the site
        </h2>
        <p className="mt-3 text-ink-2">Flip through with the arrows. Pick a file to open it.</p>
      </div>

      <nav aria-label="Pages on this site" className="mt-6">
        <ul
          ref={stageRef}
          role="list"
          className="cab-stage"
          onKeyDown={onKeyDown}
        >
          {files.map((f, i) => {
            const c = COLORS[f.color];
            return (
              <li key={i}>
                <Link
                  ref={(el) => {
                    fileRefs.current[i] = el;
                  }}
                  href={f.href}
                  className="cab-file"
                  tabIndex={i === front ? 0 : -1}
                  draggable={false}
                  aria-label={f.preview.heading}
                  aria-describedby={`cabinet-line-${i}`}
                  onClick={(e) => onFileClick(e, i)}
                  onPointerEnter={(e) => hover(i, true, e)}
                  onPointerLeave={(e) => hover(i, false, e)}
                  style={{ "--d": depthOf(i, 0, n), "--slot": i % 4, "--slot-m": i % 2, color: c.fg } as CSSProperties}
                >
                  <span
                    className="cab-tab"
                    style={{ background: c.bg, boxShadow: c.edge ? `inset 1px 1px 0 ${EDGE}, inset -1px 0 0 ${EDGE}` : undefined }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- decorative 20px emoji */}
                    <img src={`/items/${f.art.tab}.png`} alt="" width={20} height={20} className="cab-tab-icon" draggable={false} />
                    <span className="truncate">{f.title}</span>
                  </span>
                  <span
                    className={`cab-body cab-paper-${f.color}`}
                    style={{
                      background: c.bg,
                      ...(c.edge ? { boxShadow: `inset 0 0 0 1px ${EDGE}, 0 24px 48px -28px color-mix(in srgb, var(--color-ink) 45%, transparent)` } : {}),
                    }}
                  >
                    <span className="flex min-h-0 flex-1 gap-8">
                      <span className="min-w-0 flex-1">
                        <span className="cab-heading block">{f.preview.heading}</span>
                        <span id={`cabinet-line-${i}`} className="mt-4 block max-w-xl text-lg leading-snug" style={{ color: c.sub }}>
                          {f.preview.line}
                        </span>
                      </span>
                      {f.preview.image && (
                        <span className="relative hidden w-2/5 shrink-0 overflow-hidden rounded-2xl md:block">
                          <Image src={f.preview.image.src} alt={f.preview.image.alt} fill sizes="320px" className="object-cover" />
                        </span>
                      )}
                      {!f.preview.image && <CabinetArt art={f.art} tone={f.color} />}
                    </span>
                    <span
                      className="mt-6 inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-sm font-medium"
                      style={{ background: c.pill, color: c.pillFg }}
                      aria-hidden
                    >
                      Open
                      <ArrowRight size={15} aria-hidden />
                    </span>
                    <PaperClip />
                    <span className="cab-shade" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" className="btn btn-soft size-11 rounded-full p-0" aria-label="Previous file" onClick={() => step(-1)}>
          <ArrowLeft size={18} aria-hidden />
        </button>
        <p className="tnum min-w-44 text-center text-sm text-ink-2" aria-live="polite">
          {files[front].title} <span className="text-ink-3">&middot; {front + 1} of {n}</span>
        </p>
        <button type="button" className="btn btn-soft size-11 rounded-full p-0" aria-label="Next file" onClick={() => step(1)}>
          <ArrowRight size={18} aria-hidden />
        </button>
      </div>

      <div ref={sheetRef} className="cab-sheet" aria-hidden>
        <div ref={paperRef} className="absolute inset-0 rounded-[inherit] bg-paper opacity-0" />
      </div>
    </section>
  );
}

// Stickers stuck on the folder at an angle, over a dashed outline, with a
// rubber stamp. Decorative only: the link's name and description carry the
// meaning, so all of this is hidden from screen readers.
const TILTS = [-9, 7, -4];
function CabinetArt({ art, tone }: { art: CabinetFile["art"]; tone: CabinetColor }) {
  const dark = tone === "teal";
  return (
    <span className="cab-art" aria-hidden>
      <span className={`cab-outline ${dark ? "cab-outline-dark" : ""}`} />
      {art.stickers.slice(0, 3).map((icon, k) => (
        // eslint-disable-next-line @next/next/no-img-element -- decorative emoji sticker
        <img
          key={icon + k}
          src={`/items/${icon}.png`}
          alt=""
          width={128}
          height={128}
          draggable={false}
          className={`cab-sticker cab-sticker-${k}`}
          style={{ "--r": `${TILTS[k]}deg` } as CSSProperties}
        />
      ))}
      <span className={`cab-stamp ${dark ? "cab-stamp-dark" : tone === "coral" ? "cab-stamp-ink" : ""}`}>{art.stamp}</span>
    </span>
  );
}

// A paper clip over the top edge of the folder.
function PaperClip() {
  return (
    <svg className="cab-clip" viewBox="0 0 24 64" width="22" height="58" aria-hidden>
      <path
        d="M8 50V14a6 6 0 0 1 12 0v38a9 9 0 0 1-18 0V18"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
