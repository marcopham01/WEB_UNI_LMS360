import { Fragment, ReactNode, useRef } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { Button } from "@/components/ui";

export interface UniModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  titleText?: string;
  titleClassName?: string;
  footer?: ReactNode;
  children?: ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  showCloseButton?: boolean;
}

const sizeClassMap: Record<NonNullable<UniModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

export default function UniModal({
  open,
  onClose,
  title,
  titleText,
  titleClassName,
  footer,
  children,
  size = "md",
  showCloseButton = true,
}: UniModalProps) {
  const actionRef = useRef<HTMLButtonElement | null>(null);

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog
        as="div"
        className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-hidden px-4 py-6 sm:px-5"
        onClose={onClose}
        initialFocus={actionRef}
      >
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="absolute inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity dark:bg-black/30" />
        </TransitionChild>

        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0 scale-95"
          enterTo="opacity-100 scale-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100 scale-100"
          leaveTo="opacity-0 scale-95"
        >
          <DialogPanel
            className={`relative flex w-full ${sizeClassMap[size]} dark:bg-dark-700 origin-top flex-col overflow-hidden rounded-lg bg-white transition-all duration-300`}
          >
            <div className="dark:bg-dark-800 flex items-center justify-between rounded-t-lg bg-white px-4 py-3 sm:px-5">
              <DialogTitle className="dark:text-dark-100 text-base font-medium text-gray-800">
                {titleText ? (
                  <span
                    className={`text-xl font-semibold text-red-700 dark:text-red-400 ${titleClassName ?? ""}`}
                  >
                    {titleText}
                  </span>
                ) : (
                  title
                )}
              </DialogTitle>
              {showCloseButton && (
                <Button
                  onClick={onClose}
                  variant="flat"
                  isIcon
                  className="size-7 rounded-full ltr:-mr-1.5 rtl:-ml-1.5"
                >
                  <XMarkIcon className="size-4.5" />
                </Button>
              )}
            </div>

            <div className="flex max-h-[75vh] flex-col overflow-y-auto px-4 py-4 sm:px-5">
              {children}
            </div>

            {footer !== undefined ? (
              <div className="flex items-center justify-end gap-3 px-4 py-3 sm:px-5">
                {footer}
              </div>
            ) : null}
          </DialogPanel>
        </TransitionChild>
      </Dialog>
    </Transition>
  );
}
