import React, { useState, useRef, useEffect } from "react";

interface InputGroupProps {
  label: string;
  children: React.ReactNode;
  icon: string;
  height?: string; // Custom height for the input field
  error?: string; // Error message to display
}

const InputGroup = ({
  label,
  children,
  icon,
  height = "h-12",
  error,
}: InputGroupProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [hasValue, setHasValue] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Convert height class to height value for Select component
  const getHeightValue = (heightClass: string) => {
    const heightMap: { [key: string]: string } = {
      "h-8": "h-8",
      "h-10": "h-10",
      "h-12": "h-12",
      "h-14": "h-14",
      "h-16": "h-16",
    };
    return heightMap[heightClass] || "h-12";
  };

  // Check if the input has a value
  useEffect(() => {
    const checkValue = () => {
      if (containerRef.current) {
        const selectElement = containerRef.current.querySelector("select");
        if (selectElement) {
          // Check if the select has a meaningful value (not empty and not the placeholder option)
          const hasValue =
            selectElement.value !== "" &&
            selectElement.value !== undefined &&
            selectElement.selectedIndex > 0; // First option is usually placeholder
          setHasValue(hasValue);
        }
      }
    };

    checkValue();

    // Listen for changes in the select element
    const selectElement = containerRef.current?.querySelector("select");
    if (selectElement) {
      selectElement.addEventListener("change", checkValue);
      return () => selectElement.removeEventListener("change", checkValue);
    }
  }, []);

  // Handle focus and blur events
  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    // Check value again after blur to ensure label position is correct
    setTimeout(() => {
      if (containerRef.current) {
        const selectElement = containerRef.current.querySelector("select");
        if (selectElement) {
          const hasValue =
            selectElement.value !== "" &&
            selectElement.value !== undefined &&
            selectElement.selectedIndex > 0; // First option is usually placeholder
          setHasValue(hasValue);
        }
      }
    }, 100);
  };

  const isLabelFloating = isFocused || hasValue;

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className="relative"
        style={{ "--input-height": height } as React.CSSProperties}
      >
        <div className="flex items-center space-x-3">
          {/* Icon */}
          <div className="flex-shrink-0">
            <div
              className={`bg-primary-600 flex items-center justify-center rounded-lg ${height} aspect-square p-2`}
            >
              <img src={icon} alt={label} className="h-full w-full" />
            </div>
          </div>

          {/* Input Field */}
          <div className="relative" onFocus={handleFocus} onBlur={handleBlur}>
            {children}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && <div className="ml-16 text-sm text-red-600">{error}</div>}
    </div>
  );
};

export default InputGroup;
