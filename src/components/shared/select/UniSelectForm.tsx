import { useState, useRef, useEffect } from "react";
import { normalizeString } from "@/utils/stringUtils";
import clsx from "clsx";
import { ChevronDownIcon, MagnifyingGlassIcon } from "@heroicons/react/20/solid";

interface UniSelectProps {
  placeholder?: string;
  options: any;
  value?: string | number;
  onChange?: (value: string | number) => void;
  className?: string;
  disabled?: boolean;
  /** Hide the search box. Default: show when options > 5 */
  searchable?: boolean;
}

export function UniSelectForm({
  placeholder = "",
  options,
  value,
  onChange,
  className,
  disabled = false,
  searchable,
}: UniSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value || "");
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // Normalise options to array
  const optionsArray: Array<{ value: string | number; label: string; disabled?: boolean }> =
    Array.isArray(options)
      ? options
      : Object.entries(options as Record<string, string>).map(([k, v]) => ({
          value: k,
          label: v as string,
        }));

  const showSearch = searchable ?? optionsArray.length > 5;

  // Sync external value
  useEffect(() => {
    setSelectedValue(value ?? "");
  }, [value]);

  // Auto-focus search on open; clear on close
  useEffect(() => {
    if (isOpen && showSearch) {
      setTimeout(() => searchRef.current?.focus(), 50);
    }
    if (!isOpen) setQuery("");
  }, [isOpen, showSearch]);

  const filtered = query.trim()
    ? optionsArray.filter((o) => normalizeString(o.label).includes(normalizeString(query)))
    : optionsArray;

  const selectedOption = optionsArray.find((opt) => opt.value === selectedValue);
  const displayText = selectedOption?.label || placeholder;

  const handleSelect = (optionValue: string | number) => {
    setSelectedValue(optionValue);
    onChange?.(optionValue);
    setIsOpen(false);
  };

  return (
    <div className={clsx("relative", className)}>
      <button
        type="button"
        className={clsx(
          "dark:text-dark-100 dark:border-dark-600 dark:bg-dark-700 h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-left text-sm transition-colors",
          "flex items-center justify-between gap-2",
          "hover:border-gray-400 hover:bg-white focus:border-gray-400 focus:bg-white focus:outline-none",
          "dark:hover:border-dark-500 dark:focus:border-dark-500",
          disabled && "cursor-not-allowed opacity-50",
          isOpen && "border-gray-400 bg-white dark:border-dark-500",
        )}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <span className="dark:text-dark-100 flex-1 truncate text-gray-700">{displayText}</span>
        <ChevronDownIcon
          className={clsx(
            "dark:text-dark-400 size-4 shrink-0 text-gray-400 transition-transform duration-200",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />

          {/* Dropdown */}
          <div className="dark:border-dark-600 dark:bg-dark-800 absolute top-full left-0 z-20 mt-1 min-w-full rounded-xl border border-gray-200 bg-white shadow-lg">
            {/* Search input */}
            {showSearch && (
              <div className="dark:border-dark-600 border-b border-gray-100 px-3 py-2">
                <div className="dark:bg-dark-700 flex items-center gap-2 rounded-md bg-gray-50 px-2 py-1.5">
                  <MagnifyingGlassIcon className="size-3.5 shrink-0 text-gray-400" />
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Tìm kiếm..."
                    className="dark:text-dark-100 w-full bg-transparent text-xs text-gray-700 outline-none placeholder:text-gray-400"
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            )}

            <div className="max-h-52 overflow-y-auto rounded-b-xl py-1">
              {filtered.length === 0 ? (
                <p className="dark:text-dark-400 px-4 py-3 text-sm text-gray-400">
                  Không tìm thấy kết quả
                </p>
              ) : (
                filtered.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={clsx(
                      "w-full px-4 py-2.5 text-left text-sm transition-colors duration-150",
                      "hover:bg-primary-50 focus:bg-primary-50 focus:outline-none",
                      "dark:hover:bg-dark-700 dark:focus:bg-dark-700",
                      "dark:text-dark-100 truncate",
                      option.disabled && "cursor-not-allowed opacity-50",
                      selectedValue === option.value &&
                        "bg-primary-50 text-primary-600 dark:bg-dark-700 font-medium",
                    )}
                    onClick={() => !option.disabled && handleSelect(option.value)}
                    disabled={option.disabled}
                  >
                    {option.label}
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
