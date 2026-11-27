import { useEffect, useRef, useState } from "react";
import Lucide from "../../base-components/Lucide";

interface Country {
  country_code: string;
  isd_code: string | number;
  country_name: string;
  is_active: number;
}

interface CountryPrefixDropdownProps {
  value: string;
  onChange: (prefix: string) => void;
  countryData: Country[];
  disabled?: boolean;
}

const CountryPrefixDropdown: React.FC<CountryPrefixDropdownProps> = ({
  value,
  onChange,
  countryData,
  disabled = false,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = countryData?.find((c) => `+${c.isd_code}` === value);

  const filtered = countryData?.filter(
    (c) =>
      c.is_active == 1 &&
      String(c.isd_code).includes(search.replace("+", ""))
  );

  return (
    <div className="relative flex-shrink-0" ref={ref}>
      <button
        type="button"
        disabled={disabled}
        className="flex items-center gap-1 px-2 h-full border border-slate-200 border-r-0 rounded-l-md bg-white text-xs font-medium text-slate-700 cursor-pointer hover:bg-slate-50 focus:outline-none whitespace-nowrap min-w-[68px] justify-center disabled:opacity-60 disabled:cursor-default"
        onClick={() => setOpen((p) => !p)}
      >
        {selected ? (
          <img
            src={`https://flagsapi.com/${selected.country_code}/flat/32.png`}
            alt={selected.country_code}
            className="w-4 h-4"
          />
        ) : (
          <span className="text-slate-400">🌐</span>
        )}
        <span>{value || "+"}</span>
        <Lucide icon="ChevronDown" className="w-3 h-3 text-slate-400" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-0.5 z-[100] bg-white border border-slate-200 shadow-lg rounded-md w-28 overflow-hidden flex flex-col max-h-52">
          <div className="p-1 border-b border-slate-100">
            <input
              autoFocus
              type="text"
              className="w-full px-1.5 py-0.5 text-xs border border-slate-200 rounded outline-none"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9+\-]/g, "");
                setSearch(val);
              }}
            />
          </div>
          <div className="overflow-y-auto flex-1">
            {filtered?.map((c, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-2 py-1.5 cursor-pointer hover:bg-slate-50 text-xs"
                onClick={() => {
                  onChange(`+${c.isd_code}`);
                  setOpen(false);
                  setSearch("");
                }}
              >
                <img
                  src={`https://flagsapi.com/${c.country_code}/flat/32.png`}
                  alt={c.country_code}
                  className="w-4 h-4 flex-shrink-0"
                />
                <span className="text-slate-700">+{c.isd_code}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CountryPrefixDropdown;
