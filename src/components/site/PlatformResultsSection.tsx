import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { MousePointer2, TrendingUp, UserPlus, Wallet } from "lucide-react";
import { TiktokColorIcon } from "@/components/dashboard/SocialIcons";

const points = [
  { label: "إجمالي عدد النقرات", icon: MousePointer2 },
  { label: "تسجيلات الاهتمام", icon: UserPlus },
  { label: "معدل التحويل إلى التسجيل", icon: TrendingUp },
  { label: "إجمالي المكافآت", icon: Wallet },
];

/** Presentation-only sample figures for the homepage illustration; not tied to any activity records. */
const platforms = [
  { name: "تيليجرام", clicks: 149, image: "/images/social/telegram.jpg", fill: "linear-gradient(180deg, var(--report-tiktok-cyan), var(--report-telegram))" },
  { name: "إنستغرام", clicks: 405, image: "/images/social/instagram.jpg", fill: "linear-gradient(180deg, var(--report-instagram-purple), var(--report-instagram-pink) 60%, var(--report-google-accent))" },
  { name: "تيك توك", clicks: 446, image: null, fill: "linear-gradient(180deg, var(--navy), var(--navy-deep))" },
  { name: "سناب شات", clicks: 517, image: "/images/social/snapchat.jpg", fill: "linear-gradient(180deg, var(--report-snapchat), var(--report-google-accent))" },
  { name: "واتساب", clicks: 767, image: "/images/social/whatsapp.jpg", fill: "linear-gradient(180deg, color-mix(in oklab, var(--report-whatsapp) 75%, white), var(--report-whatsapp))" },
  { name: "إكس", clicks: 161, image: "/images/social/x.jpg", fill: "linear-gradient(180deg, color-mix(in oklab, var(--report-x) 70%, white), var(--report-x))" },
  { name: "فيسبوك", clicks: 347, image: "/images/social/facebook.jpg", fill: "linear-gradient(180deg, var(--report-google), var(--report-facebook))" },
] as const;

const MAX_CLICKS = Math.max(...platforms.map((p) => p.clicks));
const BAR_DURATION_MS = 1100;
const BAR_STAGGER_MS = 110;
const ENTRY_TOTAL_MS = BAR_DURATION_MS + BAR_STAGGER_MS * (platforms.length - 1) + 80;
const PAIR_CYCLE_MS = 3000;

type PlatformName = (typeof platforms)[number]["name"];

/** Presentation-only idle loop: one pair moves per cycle (out and back), every other bar stays at its base value. */
const idlePairs: ReadonlyArray<ReadonlyArray<{ name: PlatformName; peak: number }>> = [
  [{ name: "إنستغرام", peak: 420 }, { name: "سناب شات", peak: 500 }],
  [{ name: "واتساب", peak: 745 }, { name: "تيليجرام", peak: 160 }],
  [{ name: "تيك توك", peak: 462 }, { name: "فيسبوك", peak: 335 }],
  [{ name: "إكس", peak: 172 }, { name: "إنستغرام", peak: 392 }],
];

/** Values of every bar at `elapsed` ms into the idle loop. */
function idleValuesAt(elapsed: number): number[] {
  const pair = idlePairs[Math.floor(elapsed / PAIR_CYCLE_MS) % idlePairs.length] ?? [];
  const progress = (elapsed % PAIR_CYCLE_MS) / PAIR_CYCLE_MS;
  const swing = (1 - Math.cos(progress * 2 * Math.PI)) / 2;
  return platforms.map((p) => {
    const move = pair.find((item) => item.name === p.name);
    return move ? p.clicks + (move.peak - p.clicks) * swing : p.clicks;
  });
}

/** Starts once the entry animation has finished; stays null for visitors who prefer reduced motion. */
function useIdleValues(entered: boolean) {
  const [values, setValues] = useState<number[] | null>(null);
  useEffect(() => {
    if (!entered || prefersReducedMotion()) return;
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      setValues(idleValuesAt(now - start));
      frame = requestAnimationFrame(tick);
    };
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(tick);
    }, ENTRY_TOTAL_MS);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [entered]);
  return values;
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Turns true once, the first time the element scrolls into view (immediately when motion is reduced). */
function useEnteredView<T extends Element>() {
  const ref = useRef<T>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return { ref, entered };
}

function CountUp({ value, active, delay }: { value: number; active: boolean; delay: number }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? value : 0));
  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion()) {
      setShown(value);
      return;
    }
    let frame = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now + delay;
      const t = Math.min(Math.max((now - start) / BAR_DURATION_MS, 0), 1);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value, delay]);
  return <>{shown}</>;
}

function RewardsCard() {
  return (
    <div className="platform-float absolute -top-12 right-3 w-60 rounded-3xl border border-background bg-background/95 px-4 pb-3 pt-7 shadow-[var(--shadow-card)] sm:-right-5 sm:w-72">
      <div className="relative h-24">
        <svg viewBox="0 0 280 96" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <linearGradient id="platform-rewards-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--register-blue)" stopOpacity="0.35" />
              <stop offset="100%" stopColor="var(--register-blue)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M4 82 C 30 70, 44 58, 64 60 S 100 74, 124 56 S 160 34, 186 44 S 232 30, 270 14 L 270 96 L 4 96 Z" fill="url(#platform-rewards-area)" />
          <path d="M4 82 C 30 70, 44 58, 64 60 S 100 74, 124 56 S 160 34, 186 44 S 232 30, 270 14" fill="none" stroke="var(--register-blue)" strokeWidth="3.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute left-[23%] top-[62%] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-register-blue bg-background" aria-hidden />
        <span className="absolute left-[96%] top-[15%] h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-register-blue bg-background" aria-hidden />
        <span dir="rtl" className="absolute left-[8%] top-[22%] text-sm font-black text-navy">2,180 ريال</span>
        <span dir="rtl" className="absolute -top-5 right-5 text-sm font-black text-navy">4,250 ريال</span>
      </div>
    </div>
  );
}

function PlatformChart() {
  const { ref, entered } = useEnteredView<HTMLDivElement>();
  const idleValues = useIdleValues(entered);
  return (
    <div
      ref={ref}
      dir="ltr"
      role="img"
      aria-label="رسم توضيحي لعدد النقرات حسب المنصة ومبالغ المكافآت بالريال"
      className="relative mx-auto mt-12 w-full max-w-xl lg:mt-6"
    >
      <div className="platform-sway absolute -inset-x-4 -inset-y-6 rounded-[3rem] bg-linear-to-br from-brand/35 via-brand/20 to-brand/10 sm:-inset-x-8 sm:-inset-y-10" aria-hidden />
      <div className="relative rounded-[2rem] border border-background bg-background/90 px-4 pb-5 pt-20 shadow-[var(--shadow-card)] sm:px-7 sm:pt-24">
        <RewardsCard />
        <div className="relative h-52 sm:h-64">
          <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((line) => (
              <span key={line} className="h-px w-full bg-border" />
            ))}
          </div>
          <div className="relative flex h-full items-end gap-2 sm:gap-4">
            {platforms.map((p, index) => {
              const idle = idleValues?.[index];
              return (
                <div key={p.name} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                  <span className="mb-1.5 text-xs font-black tabular-nums text-navy sm:text-base">
                    {idle === undefined ? (
                      <CountUp value={p.clicks} active={entered} delay={index * BAR_STAGGER_MS} />
                    ) : (
                      Math.round(idle)
                    )}
                  </span>
                  <span
                    data-platform-bar
                    className="platform-bar w-full rounded-t-[10px]"
                    style={
                      idle === undefined
                        ? {
                            height: entered ? `${(p.clicks / MAX_CLICKS) * 82}%` : "0%",
                            transitionDelay: `${index * BAR_STAGGER_MS}ms`,
                            backgroundImage: p.fill,
                          }
                        : { height: `${(idle / MAX_CLICKS) * 82}%`, transition: "none", backgroundImage: p.fill }
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-3 flex gap-2 sm:gap-4">
          {platforms.map((p) => (
            <div key={p.name} className="flex min-w-0 flex-1 justify-center">
              {p.image ? (
                <img src={p.image} alt={p.name} width={40} height={40} loading="lazy" className="h-8 w-8 rounded-xl object-cover sm:h-10 sm:w-10" />
              ) : (
                <span className="grid h-8 w-8 place-items-center sm:h-10 sm:w-10" title={p.name}>
                  <TiktokColorIcon size={34} />
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PlatformResultsSection() {
  return (
    <section id="platform-results" className="px-4 py-16 sm:px-6 md:flex md:flex-1 md:items-center md:py-14 lg:px-10">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div className="min-w-0">
          <h2 className="text-3xl font-black leading-tight text-register-blue sm:text-4xl lg:whitespace-nowrap xl:text-5xl">
            تابع نتائجك حسب المنصة
          </h2>
          <p className="mt-4 text-base font-medium text-navy sm:text-lg">
            قارن نتائج حملاتك واعرف أي منصة تحقق لك أفضل النتائج.
          </p>
          <ul className="mt-8 space-y-5">
            {points.map(({ label, icon: Icon }) => (
              <li key={label} className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-register-blue text-register-blue transition-transform duration-300 ease-out hover:scale-125 motion-reduce:transition-none">
                  <Icon size={22} strokeWidth={2} aria-hidden />
                </span>
                <span className="text-lg font-bold text-navy sm:text-xl">{label}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/register"
            className="mt-10 inline-flex h-14 w-full max-w-md items-center justify-center rounded-full bg-home-navy text-xl font-bold text-white transition-[background-color,transform] duration-300 ease-out hover:scale-[1.04] hover:bg-home-royal hover:text-white motion-reduce:transition-colors motion-reduce:hover:scale-100"
          >
            ابدأ الآن
          </Link>
        </div>
        <PlatformChart />
      </div>
    </section>
  );
}
