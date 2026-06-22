import { Fragment, ReactNode } from "react";
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Transition,
} from "@headlessui/react";
import clsx from "clsx";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { UniButton } from "./UniButton";

export interface DropdownOption {
  label: string;
  onClick: () => void;
  icon?: ReactNode;
}

interface DropdownButtonProps {
  label: string;
  icon?: ReactNode;
  options: DropdownOption[];
  variant?: "primary" | "outline";
  className?: string;
}

export function DropdownButton({
  label,
  icon,
  options,
  variant = "primary",
  className,
}: DropdownButtonProps) {
  const buttonVariant = variant === "primary" ? "primary" : "outline";

  return (
    <Menu as="div" className="relative inline-block text-left">
      <MenuButton
        as={UniButton}
        variant={buttonVariant}
        icon={icon}
        className={clsx(
          "flex items-center gap-2",
          variant === "primary" &&
            "border-primary-500 text-primary-500 hover:bg-primary-50 bg-primary-500",
          variant === "outline" &&
            "border-primary-500 text-primary-500 hover:bg-primary-50 bg-white",
          className,
        )}
      >
        {({ open }) => (
          <div className="flex items-center gap-2">
            <span>{label}</span>
            <ChevronDownIcon
              className={clsx(
                "size-4 transition-transform",
                open && "rotate-180",
              )}
              aria-hidden="true"
            />
          </div>
        )}
      </MenuButton>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <MenuItems className="ring-opacity-5 ring-primary-50 absolute z-50 mt-1 w-full min-w-[200px] rounded-md bg-white py-1 ring-1 focus:outline-none">
          {options.map((option, index) => (
            <MenuItem key={index}>
              {({ focus }) => (
                <button
                  onClick={option.onClick}
                  className={clsx(
                    "flex w-full items-center gap-3 px-4 py-2 text-sm text-gray-700 transition-colors",
                    focus && "bg-gray-100 text-gray-900",
                    "hover:bg-gray-100 hover:text-gray-900",
                  )}
                >
                  {option.icon && (
                    <span className="shrink-0">{option.icon}</span>
                  )}
                  <span className="text-left">{option.label}</span>
                </button>
              )}
            </MenuItem>
          ))}
        </MenuItems>
      </Transition>
    </Menu>
  );
}
