import { useEffect, useMemo, useState, useRef } from "react";
import clsx from "clsx";
import { ChevronDownIcon } from "@heroicons/react/20/solid";

// Type definition for course data
interface Course {
  id: number;
  name: string;
  description: string;
  published: number;
}

interface CourseSelectorProps {
  courses: Course[];
  selectedCourseId?: number;
  onCourseChange?: (courseId: number) => void;
  placeholder?: string;
  className?: string;
}

export function CourseSelector({
  courses,
  selectedCourseId,
  onCourseChange,
  placeholder = "Chọn năm học",
  className,
}: CourseSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<number | undefined>(
    selectedCourseId,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedValue(selectedCourseId);
  }, [selectedCourseId]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const options = useMemo(
    () =>
      courses
        .filter((c) => c.published === 1)
        .map((c) => ({
          value: c.id,
          label: c.description,
        })),
    [courses],
  );

  const selected = options.find((o) => o.value === selectedValue);

  const handleSelect = (val: number) => {
    setSelectedValue(val);
    onCourseChange?.(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={clsx("relative", className)}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className={clsx(
          "border-gray-200 text-primary-600 hover:border-primary-400 focus:border-primary-500",
          "w-full rounded-lg border bg-white px-2 py-1 text-left shadow-none transition-all",
          "focus:ring-primary-200 flex items-center justify-between gap-3 focus:ring-1 focus:outline-none",
          // Dark mode styles
          "dark:bg-dark-800 dark:text-dark-100 dark:border-dark-500",
          "dark:hover:border-dark-400 dark:focus:border-primary-400",
          "dark:focus:ring-primary-300",
        )}
      >
        <span className="min-w-0 flex-1">
          <span className="text-primary-600 dark:text-dark-300 block text-xs">
            Năm học
          </span>
          <span className="dark:text-dark-100 block truncate text-xs font-semibold">
            {selected?.label?.replace(/^(Năm học|Niên khóa)\s*/i, "") || placeholder}
          </span>
        </span>
        <ChevronDownIcon
          className={clsx(
            "text-primary-600 dark:text-dark-400 h-5 w-5 shrink-0 transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </button>

      {isOpen && (
        <div className="dark:border-dark-600 dark:bg-dark-800 absolute top-full left-1/2 z-50 mt-1 w-full max-w-[300px] min-w-[220px] -translate-x-1/2 rounded-xl border border-gray-200 bg-white shadow-lg">
          <div className="max-h-60 overflow-y-auto py-1">
            {options.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(Number(opt.value))}
                className={clsx(
                  "dark:text-dark-100 w-full px-4 py-3 text-left transition-colors",
                  "hover:bg-primary-50 focus:bg-primary-50 focus:outline-none",
                  "dark:hover:bg-dark-700 dark:focus:bg-dark-700",
                  selectedValue === opt.value &&
                    "bg-primary-50 text-primary-600 dark:bg-dark-700 dark:text-primary-400 font-medium",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
