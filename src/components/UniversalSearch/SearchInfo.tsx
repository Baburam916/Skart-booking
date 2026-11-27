import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import Lucide from "../../base-components/Lucide";

const GUTTER = 16;
const MAX_WIDTH = 350;
const GAP = 12;

type Pos = { top: number; left: number; width: number; arrow: number };

const chip =
  "mx-0.5 inline-flex h-6 min-w-[24px] items-center justify-center rounded-md border border-amber-300 bg-amber-50 px-1.5 align-middle text-[12px] font-semibold leading-none text-amber-800";

function SearchInfo({ isMac, className }: { isMac: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<Pos | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number>();
  const pointerType = useRef("");

  const place = useCallback(() => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const vw = window.innerWidth;
    const width = Math.min(MAX_WIDTH, vw - GUTTER * 2);
    const center = rect.left + rect.width / 2;
    const left = Math.min(Math.max(center - width / 2, GUTTER), vw - GUTTER - width);
    setPos({
      top: rect.bottom + GAP,
      left,
      width,
      arrow: Math.min(Math.max(center - left, 16), width - 16),
    });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (!btnRef.current?.contains(t) && !tipRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, place]);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  // Hover opens on pointer devices; click/tap toggles so touch screens work too.
  const show = () => {
    window.clearTimeout(hideTimer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setOpen(false), 150);
  };
  const hoverProps = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && show(),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && hide(),
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-label="How to use search"
        aria-expanded={open}
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
        onClick={() => {
          // Mouse users already opened it on hover, so a click shouldn't close it.
          if (pointerType.current === "mouse") show();
          else setOpen((o) => !o);
          pointerType.current = "";
        }}
        {...hoverProps}
        className={clsx(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-blue-600 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300",
          className
        )}
      >
        <Lucide icon="Info" className="h-5 w-5" />
      </button>

      {open &&
        pos &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            {...hoverProps}
            style={{ top: pos.top, left: pos.left, width: pos.width }}
            className="fixed z-[90] rounded-2xl border border-amber-300 border-t-[3px] border-t-amber-400 bg-white px-4 py-3.5 text-[14px] leading-[1.75] text-slate-600 shadow-[0_12px_32px_rgba(15,23,42,0.15)] sm:px-5 sm:text-[15px]"
          >
            <span
              style={{ left: pos.arrow }}
              className="absolute -top-[9px] h-3.5 w-3.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-amber-400"
            />
            Quickly jump to any page you have access to. Type a page or menu
            name to find it instead of browsing the side menu.
            <span className="hidden sm:inline">
              {" "}Press <span className={chip}>{isMac ? "⌘ + K" : "Ctrl + K"}</span>{" "}
              from anywhere to open search, use <span className={chip}>↑</span>
              <span className={chip}>↓</span> to move and{" "}
              <span className={chip}>Enter</span> to open.
            </span>
            <span className="sm:hidden">
              {" "}Tap the search icon to open it, then tap a result to go there.
            </span>
          </div>,
          document.body
        )}
    </>
  );
}

export default SearchInfo;
