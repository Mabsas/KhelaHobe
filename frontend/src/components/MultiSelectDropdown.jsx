import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";

export default function MultiSelectDropdown({
  options = [],
  value = [],
  onChange,
  placeholder = "Select activities",
  disabled = false,
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selectedValues = value.map(String);

  const groups = useMemo(() => options.reduce((result, option) => {
    const category = option.category_name || option.categoryName || "Other";
    if (!result[category]) result[category] = [];
    result[category].push(option);
    return result;
  }, {}), [options]);

  const selectedOptions = options.filter((option) => selectedValues.includes(String(option.id)));

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleOption = (id) => {
    const key = String(id);
    onChange(selectedValues.includes(key)
      ? selectedValues.filter((item) => item !== key)
      : [...selectedValues, key]);
  };

  const removeOption = (event, id) => {
    event.stopPropagation();
    onChange(selectedValues.filter((item) => item !== String(id)));
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-sm text-slate-800 outline-none transition hover:border-indigo-300 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-70"
      >
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {selectedOptions.length ? selectedOptions.map((option) => (
            <span key={option.id} className="inline-flex max-w-full items-center gap-1 rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700">
              <span className="truncate">{option.name}</span>
              <span
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label={`Remove ${option.name}`}
                onClick={(event) => !disabled && removeOption(event, option.id)}
                onKeyDown={(event) => {
                  if (!disabled && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    removeOption(event, option.id);
                  }
                }}
                className="rounded-sm text-indigo-500 hover:text-indigo-900"
              ><X size={12} /></span>
            </span>
          )) : <span className="text-slate-400">{placeholder}</span>}
        </span>
        <ChevronDown size={17} className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 z-[80] mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-200/70">
          {Object.entries(groups).map(([category, items]) => (
            <div key={category} className="mb-1 last:mb-0">
              <p className="sticky top-0 rounded-md bg-slate-50 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">{category}</p>
              {items.map((option) => {
                const checked = selectedValues.includes(String(option.id));
                return (
                  <button key={option.id} type="button" role="option" aria-selected={checked}
                    onClick={() => toggleOption(option.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${checked ? "bg-indigo-50 text-indigo-700" : "text-slate-700 hover:bg-slate-50"}`}>
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${checked ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white"}`}>
                      {checked && <Check size={11} strokeWidth={3} />}
                    </span>
                    <span className="flex-1">{option.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
          {options.length === 0 && <p className="px-3 py-4 text-sm text-slate-500">No activities available.</p>}
          <p className="border-t border-slate-100 px-3 pt-2 text-[11px] text-slate-400">Select one or more activities</p>
        </div>
      )}
    </div>
  );
}
