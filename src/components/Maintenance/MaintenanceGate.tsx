import { Fragment, ReactNode, useEffect, useState } from "react";
import { MAINTENANCE_CONFIG } from "./maintenanceConfig";
import logoUrl from "../../assets/images/Side_logo2.png";

type Props = {
  children: ReactNode;
  start?: string;
  durationMinutes?: number;
  enabled?: boolean;
  title?: string;
  message?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

const splitRemaining = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    h: pad(Math.floor(total / 3600)),
    m: pad(Math.floor((total % 3600) / 60)),
    s: pad(total % 60),
  };
};

// Parses "DD-MM-YYYY HH:MM:SS AM/PM" as IST. Returns NaN if malformed.
const parseStart = (value: string) => {
  const m = value
    ?.trim()
    ?.match(/^(\d{1,2})-(\d{1,2})-(\d{4}) (\d{1,2}):(\d{2}):(\d{2}) ?(AM|PM)$/i);
  if (!m) return NaN;
  const [, dd, mm, yyyy, hh, min, ss, ap] = m;
  let h = Number(hh) % 12;
  if (ap.toUpperCase() === "PM") h += 12;
  return new Date(
    `${yyyy}-${pad(Number(mm))}-${pad(Number(dd))}T${pad(h)}:${min}:${ss}+05:30`,
  ).getTime();
};

const fmt = (d: Date) =>
  d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

const WHEEL =
  "animate-spin origin-center [transform-box:fill-box]";
const LANE =
  "bg-[linear-gradient(90deg,#efb847_50%,transparent_50%)] bg-[length:40px_3px] bg-repeat-x";
// Everything is sized from the viewport (vh / vw) so the page never scrolls.
// On very short screens (landscape phones) the optional parts are hidden.
const SHORT = "[@media(max-height:520px)]:hidden";
const TINY = "[@media(max-height:420px)]:hidden";

/**
 * Wraps the app. While now is inside [start, start + duration) it renders a
 * full-screen maintenance page instead of the app (children are unmounted, so
 * no UI, API call or timer from the app can run). Lifts itself automatically
 * when the window ends.
 */
const MaintenanceGate = ({
  children,
  start = MAINTENANCE_CONFIG.START,
  durationMinutes = MAINTENANCE_CONFIG.DURATION_MINUTES,
  enabled = MAINTENANCE_CONFIG.ENABLED,
  title = MAINTENANCE_CONFIG.TITLE,
  message = MAINTENANCE_CONFIG.MESSAGE,
}: Props) => {
  const startMs = parseStart(start);
  const endMs = startMs + durationMinutes * 60 * 1000;
  const valid = enabled && !isNaN(startMs);

  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!valid || Date.now() >= endMs) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [valid, endMs]);

  const underMaintenance = valid && now >= startMs && now < endMs;
  if (!underMaintenance) return <>{children}</>;

  const progress = Math.min(100, ((now - startMs) / (endMs - startMs)) * 100);
  const { h, m, s } = splitRemaining(endMs - now);

  return (
    <div
      role="alertdialog"
      aria-live="polite"
      className="fixed inset-0 z-[99999] h-[100dvh] overflow-hidden bg-mustard"
    >
      <div className="pointer-events-none fixed -left-24 -top-24 h-96 w-96 animate-mg-float rounded-full bg-white/40 blur-3xl motion-reduce:animate-none" />
      <div className="pointer-events-none fixed -bottom-32 -right-28 h-[26rem] w-[26rem] animate-mg-float-rev rounded-full bg-amber-700/30 blur-3xl motion-reduce:animate-none" />

      <div className="relative flex h-full items-center justify-center px-3 py-[1.5vh] sm:px-6">
        <div className="flex max-h-full w-full max-w-2xl animate-mg-fade-up flex-col items-center gap-[clamp(0.4rem,2vh,1.5rem)] rounded-3xl bg-white p-[clamp(0.75rem,2.6vh,2.5rem)] text-center shadow-2xl shadow-black/25 motion-reduce:animate-none">
          <div className="flex w-full justify-center rounded-2xl bg-primary px-6 py-[clamp(0.35rem,1.4vh,1rem)] shadow-lg shadow-slate-900/20">
            <img
              src={logoUrl}
              alt="Skart Edge"
              className="h-[clamp(1.6rem,5.5vh,3rem)] w-auto"
            />
          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-mustard/20 px-4 py-1 text-[clamp(0.6rem,1.5vh,0.75rem)] font-bold uppercase tracking-widest text-amber-900">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-600 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-600" />
            </span>
            Scheduled Maintenance
          </span>

          {/* Truck on the road */}
          <div
            className={`relative h-[clamp(3rem,11vh,6rem)] w-full max-w-xs overflow-hidden ${SHORT}`}
            aria-hidden="true"
          >
            <div className="absolute bottom-[28%] left-3 flex flex-col gap-1.5">
              <span className="block h-0.5 w-8 animate-mg-drift rounded bg-slate-300" />
              <span className="block h-0.5 w-5 animate-mg-drift rounded bg-slate-300 [animation-delay:.4s]" />
              <span className="block h-0.5 w-7 animate-mg-drift rounded bg-slate-300 [animation-delay:.8s]" />
            </div>
            <svg
              viewBox="0 0 72 44"
              className="absolute bottom-[12%] left-1/2 h-[85%] w-auto -translate-x-1/2"
            >
              <g>
              <rect x="2" y="4" width="40" height="28" rx="3" fill="#efb847" stroke="#1e293b" strokeWidth="1.5" />
              <text x="22" y="22" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1e293b" letterSpacing="1">
                SKART
              </text>
              <path d="M44 12h12l10 11v9H44z" fill="#1e293b" />
              <path d="M48 15h7l6 7H48z" fill="#e2e8f0" />
              {[14, 33, 57].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="34" r="6" fill="#0f172a" />
                  <g className={WHEEL}>
                    <circle cx={cx} cy="34" r="3" fill="#efb847" />
                    <line x1={cx - 3} y1="34" x2={cx + 3} y2="34" stroke="#0f172a" strokeWidth="1" />
                  </g>
                </g>
              ))}
              </g>
            </svg>
            <div className="absolute bottom-[6%] left-0 h-[14%] w-full rounded bg-slate-800" />
            <div
              className={`absolute bottom-[11%] left-0 h-[3px] w-full animate-mg-road ${LANE}`}
            />
          </div>

          <h1 className="bg-gradient-to-r from-slate-900 to-amber-700 bg-clip-text text-[clamp(1.25rem,min(4.2vh,7vw),2.25rem)] font-extrabold leading-tight text-transparent">
            {title}
          </h1>
          <p
            className={`whitespace-pre-line text-[clamp(0.75rem,min(1.9vh,3.6vw),1rem)] leading-snug text-slate-600 ${SHORT}`}
          >
            {message}
          </p>

          {/* Countdown */}
          <div
            className="flex w-full items-start justify-center gap-1.5 sm:gap-3"
            aria-label="Time remaining"
          >
            {[
              [h, "Hours"],
              [m, "Minutes"],
              [s, "Seconds"],
            ].map(([v, label], i) => (
              <Fragment key={label}>
                {i > 0 && (
                  <span
                    aria-hidden="true"
                    className="mt-[clamp(0.4rem,1.6vh,1rem)] animate-pulse font-mono text-[clamp(1.5rem,min(6vh,9vw),3rem)] font-extrabold leading-none text-slate-900 motion-reduce:animate-none"
                  >
                    :
                  </span>
                )}
                <div className="max-w-[7rem] flex-1 rounded-2xl bg-slate-900 px-1 py-[clamp(0.4rem,1.6vh,1rem)] text-mustard shadow-lg shadow-slate-900/30 transition duration-300 hover:-translate-y-1 hover:scale-105">
                  <div className="font-mono text-[clamp(1.5rem,min(6vh,9vw),3rem)] font-extrabold tabular-nums leading-none">
                    {v}
                  </div>
                  <div className="mt-1 text-[clamp(0.5rem,1.2vh,0.65rem)] uppercase tracking-widest text-white/70">
                    {label}
                  </div>
                </div>
              </Fragment>
            ))}
          </div>

          {/* Delivery-route style progress */}
          <div className="relative w-full pt-[clamp(1.1rem,3vh,1.6rem)]">
            <span
              className="absolute top-0 -translate-x-1/2 scale-x-[-1] text-[clamp(0.9rem,2.4vh,1.25rem)] leading-none transition-[left] duration-1000 ease-linear"
              style={{ left: `${Math.min(96, Math.max(4, progress))}%` }}
              aria-hidden="true"
            >
              🚚
            </span>
            <div
              className="h-2 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full animate-mg-shimmer rounded-full bg-[linear-gradient(90deg,#efb847,#f8d57e,#efb847)] bg-[length:200%_100%] transition-[width] duration-1000 ease-linear motion-reduce:animate-none"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div
              className={`mt-1.5 flex justify-between text-[clamp(0.6rem,1.5vh,0.75rem)] text-slate-500 ${TINY}`}
            >
              <span>🏭 Started</span>
              <span className="font-semibold text-slate-700">
                {Math.round(progress)}% complete
              </span>
              <span>📍 Back online</span>
            </div>
          </div>

          {/* Hidden for now: Schedule + Logistics reassurance sections. Remove this comment wrapper to show them again.
          Schedule
          <div className="mt-6 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            {[
              ["Started", fmt(new Date(startMs))],
              ["Expected back", fmt(new Date(endMs))],
              ["Duration", `${durationMinutes} minutes`],
            ].map(([k, v]) => (
              <div
                key={k}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 transition duration-200 hover:-translate-y-0.5 hover:border-mustard hover:bg-mustard/10"
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-500">
                  {k}
                </div>
                <div className="text-sm font-semibold text-slate-800">{v}</div>
              </div>
            ))}
          </div>

          Logistics reassurance
          <div className="mt-4 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
            {[
              [
                "📦",
                "Shipments are safe",
                "All bookings and consignments remain secure.",
              ],
              [
                "📍",
                "Tracking resumes",
                "Live tracking restarts as soon as we are back.",
              ],
              [
                "🔒",
                "No data loss",
                "Your data is protected during the upgrade.",
              ],
            ].map(([icon, t, d]) => (
              <div
                key={t}
                className="flex items-start gap-3 rounded-xl bg-mustard/15 px-4 py-3 transition duration-200 hover:bg-mustard/30"
              >
                <span className="text-xl leading-none">{icon}</span>
                <div>
                  <div className="text-sm font-semibold text-slate-800">
                    {t}
                  </div>
                  <div className="text-xs text-slate-600">{d}</div>
                </div>
              </div>
            ))}
          </div>
          */}

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-slate-900 px-8 py-[clamp(0.4rem,1.4vh,0.75rem)] text-[clamp(0.8rem,1.8vh,1rem)] font-semibold text-mustard transition duration-200 hover:-translate-y-0.5 hover:bg-mustard hover:text-slate-900 hover:shadow-lg active:scale-95"
          >
            Check Status
          </button>
          <p
            className={`text-[clamp(0.6rem,1.4vh,0.75rem)] text-slate-400 ${SHORT}`}
          >
            The application will reopen automatically once maintenance is
            complete. — Team Skart
          </p>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceGate;
