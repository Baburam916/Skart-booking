import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import Lucide from "../../base-components/Lucide";
import useSearchItems, { SearchItem } from "./useSearchItems";
import SearchInfo from "./SearchInfo";

const RECENT_KEY = "universal_search_recent";
const RECENT_MAX = 4;
const QUICK_MAX = 8;

const readRecent = (): string[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeRecent = (keys: string[]) => {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(keys));
  } catch {
    // storage unavailable - recents are a convenience only
  }
};

const itemKey = (i: SearchItem) => `${i.pathname}|${i.title}`;

const score = (item: SearchItem, tokens: string[]) => {
  const title = item.title.toLowerCase();
  const hay = `${title} ${item.group.toLowerCase()}`;
  let total = 0;
  for (const t of tokens) {
    if (!hay.includes(t)) return -1;
    if (title.startsWith(t)) total += 3;
    else if (title.includes(` ${t}`)) total += 2;
    else if (title.includes(t)) total += 1;
  }
  return total;
};

const TONES = [
  "bg-orange-50 text-orange-500",
  "bg-teal-50 text-teal-600",
  "bg-indigo-50 text-indigo-500",
  "bg-sky-50 text-sky-600",
];
const tone = (title: string) => {
  let h = 0;
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
};

type Row = { item: SearchItem; section: string };

function UniversalSearch() {
  const navigate = useNavigate();
  const items = useSearchItems();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const isMac =
    typeof navigator !== "undefined" && /mac/i.test(navigator.platform);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  const rows: Row[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/);
      return items
        .map((item) => ({ item, s: score(item, tokens) }))
        .filter((r) => r.s >= 0)
        .sort((a, b) => b.s - a.s || a.item.title.localeCompare(b.item.title))
        .map((r) => ({ item: r.item, section: "Results" }));
    }
    const byKey = new Map(items.map((i) => [itemKey(i), i]));
    const recent = readRecent()
      .map((k) => byKey.get(k))
      .filter(Boolean)
      .slice(0, RECENT_MAX) as SearchItem[];
    const recentKeys = new Set(recent.map(itemKey));
    const quick = items
      .filter((i) => !recentKeys.has(itemKey(i)))
      .slice(0, QUICK_MAX);
    return [
      ...recent.map((item) => ({ item, section: "Recent" })),
      ...quick.map((item) => ({ item, section: "Quick links" })),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const select = (item: SearchItem) => {
    const key = itemKey(item);
    writeRecent(
      [key, ...readRecent().filter((k) => k !== key)].slice(0, RECENT_MAX)
    );
    close();
    navigate(item.pathname);
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (rows[active]) select(rows[active].item);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  const kbd =
    "inline-flex h-6 min-w-[24px] items-center justify-center rounded-md border border-slate-300 bg-white px-1.5 text-[11px] font-medium leading-none text-slate-500 shadow-[0_1px_0_#cbd5e1]";

  return (
    <>
      {/* In normal flow (not absolutely centred) so it shrinks instead of overlapping the welcome text on laptops */}
      <div className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 px-4 lg:flex">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-11 w-full min-w-0 max-w-[380px] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-left text-[15px] text-slate-500 shadow-[0_2px_6px_rgba(15,23,42,0.08)] transition hover:border-slate-300"
        >
          <Lucide icon="Search" className="h-[18px] w-[18px] shrink-0" />
          <span className="min-w-0 flex-1 truncate">Search menus & pages</span>
          <span className="hidden shrink-0 xl:block">
            <span className={kbd}>{isMac ? "⌘ K" : "Ctrl K"}</span>
          </span>
        </button>
        <SearchInfo isMac={isMac} />
      </div>
      <div className="mr-3 flex shrink-0 items-center gap-1 lg:hidden">
        <button
          type="button"
          aria-label="Search"
          onClick={() => setOpen(true)}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-[0_2px_6px_rgba(15,23,42,0.08)] transition hover:border-slate-300"
        >
          <Lucide icon="Search" className="h-[18px] w-[18px]" />
        </button>
        <SearchInfo isMac={isMac} />
      </div>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-start justify-center bg-slate-500/40 px-3 pt-[6vh] backdrop-blur-sm sm:pt-[10vh]"
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <div
              role="dialog"
              aria-label="Search pages"
              className="flex max-h-[85vh] w-full max-w-[670px] sm:max-h-[75vh] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_rgba(15,23,42,0.3)]"
            >
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-5 sm:py-[18px]">
                <Lucide icon="Search" className="h-[22px] w-[22px] text-amber-500" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onInputKey}
                  placeholder="Search pages, reports, settings..."
                  className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base sm:text-[17px] text-slate-800 shadow-none outline-none ring-0 placeholder:text-slate-400 focus:ring-0"
                />
                <button type="button" onClick={close} className={kbd}>Esc</button>
              </div>

              <div ref={listRef} className="flex-1 overflow-y-auto px-2 pb-3 pt-1">
                {rows.length === 0 && (
                  <p className="py-10 text-center text-sm text-slate-500">
                    {query.trim()
                      ? `No results found for "${query.trim()}"`
                      : "No pages available"}
                  </p>
                )}
                {rows.map((row, idx) => (
                  <div key={`${row.section}-${itemKey(row.item)}`}>
                    {(idx === 0 || rows[idx - 1].section !== row.section) && (
                      <p className="px-3 pb-2 pt-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                        {row.section}
                      </p>
                    )}
                    <button
                      type="button"
                      data-idx={idx}
                      onClick={() => select(row.item)}
                      onMouseMove={() => setActive(idx)}
                      className={clsx(
                        "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 sm:gap-4 text-left",
                        idx === active && "bg-amber-50"
                      )}
                    >
                      {idx === active && (
                        <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-amber-400" />
                      )}
                      <span
                        className={clsx(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                          tone(row.item.title)
                        )}
                      >
                        <Lucide icon={row.item.icon} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-bold text-slate-900">
                          {row.item.title}
                        </span>
                        <span className="block truncate text-[13px] text-slate-500">
                          {row.item.group}
                        </span>
                      </span>
                      {idx === active ? (
                        <span className={kbd}>↵</span>
                      ) : (
                        <Lucide
                          icon="ChevronRight"
                          className="h-4 w-4 text-slate-400"
                        />
                      )}
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-5 border-t border-slate-200 bg-slate-50 px-4 py-3 text-[13px] text-slate-500 sm:px-5 sm:py-3.5">
                <span className="hidden items-center gap-1.5 sm:flex">
                  <span className={kbd}>↑</span>
                  <span className={kbd}>↓</span> navigate
                </span>
                <span className="hidden items-center gap-1 sm:flex">
                  <span className={kbd}>↵</span> open
                </span>
                <span className="hidden items-center gap-1 sm:flex">
                  <span className={kbd}>Esc</span> close
                </span>
                <span className="ml-auto">{items.length} pages</span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default UniversalSearch;
