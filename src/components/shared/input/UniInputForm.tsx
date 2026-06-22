// Import Dependencies
import {
  ElementType,
  ReactNode,
  forwardRef,
  ForwardedRef,
  useState,
} from "react";
import clsx from "clsx";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";

// Local Imports
import { InputErrorMsg } from "@/components/ui/Form/InputErrorMsg";
import { useId } from "@/hooks";
import {
  PolymorphicComponentProps,
  PolymorphicRef,
} from "@/@types/polymorphic";
import { UniSelectForm } from "@/components/shared/select/UniSelectForm";

// ----------------------------------------------------------------------

export type UniInputFormProps<T extends ElementType = "input"> = {
  component?: T;
  label?: ReactNode;
  required?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  description?: string;
  className?: string;
  placeholder?: string;
  classNames?: {
    root?: string;
    label?: string;
    labelText?: string;
    required?: string;
    wrapper?: string;
    input?: string;
    prefix?: string;
    suffix?: string;
    error?: string;
    description?: string;
  };
  error?: boolean | ReactNode;
  unstyled?: boolean;
  disabled?: boolean;
  type?:
    | "text"
    | "textarea"
    | "file"
    | "select"
    | "radio"
    | "checkbox"
    | "date"
    | "email"
    | "tel"
    | "number"
    | "password";
  rows?: number;
  accept?: string;
  multiple?: boolean;
  options?: any[];
  rootProps?: Record<string, any>;
  labelProps?: Record<string, any>;
  id?: string;
};

export type InputProps<E extends ElementType = "input"> =
  PolymorphicComponentProps<E, UniInputFormProps<E>>;

const InputInner = forwardRef(
  <T extends ElementType = "input">(
    props: UniInputFormProps<T>,
    ref: ForwardedRef<any>,
  ) => {
    const {
      component,
      label,
      required = false,
      prefix,
      suffix,
      description,
      className,
      classNames = {},
      error,
      unstyled,
      disabled,
      type = "text",
      placeholder,
      rootProps,
      labelProps,
      id,
      rows,
      accept,
      multiple,
      options,
      ...rest
    } = props as UniInputFormProps<T>;

    const Component: ElementType =
      component || (type === "textarea" ? "textarea" : "input");
    const inputId = useId(id, "input");

    // Password fields get a built-in show/hide eye toggle.
    const isPassword = type === "password";
    const [showPassword, setShowPassword] = useState(false);
    const effectiveType = isPassword
      ? showPassword
        ? "text"
        : "password"
      : type;
    const passwordSuffix = isPassword ? (
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setShowPassword((s) => !s)}
        aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        className="hover:text-primary-600 dark:hover:text-primary-400 flex size-full items-center justify-center"
      >
        {showPassword ? (
          <EyeSlashIcon className="size-5" strokeWidth={1} />
        ) : (
          <EyeIcon className="size-5" strokeWidth={1} />
        )}
      </button>
    ) : null;
    const effectiveSuffix = suffix ?? passwordSuffix;

    // File input không thể nhận value từ React Hook Form
    // Nếu type="file", loại bỏ value prop
    const isFileInput = type === "file";
    const { value, ...restProps } = rest as any;
    const filteredRest = isFileInput ? { ...restProps } : rest;

    const affixClass = clsx(
      "absolute top-0 flex h-full w-9 items-center justify-center transition-colors",
      error
        ? "text-error dark:text-error-light"
        : "peer-focus:text-primary-600 dark:text-dark-300 dark:peer-focus:text-primary-500 text-gray-400",
    );

    return (
      <div className={clsx("input-root", classNames.root)} {...rootProps}>
        {label && (
          <label
            htmlFor={inputId}
            className={clsx(
              "input-label dark:text-dark-200 text-sm font-medium text-gray-700",
              classNames.label,
            )}
            {...labelProps}
          >
            <span className={clsx("input-label", classNames.labelText)}>
              {label}
            </span>
            {required && (
              <span
                className={clsx(
                  "ml-1 text-red-500 dark:text-red-400",
                  classNames.required,
                )}
              >
                *
              </span>
            )}
          </label>
        )}

        <div
          className={clsx(
            "input-wrapper relative",
            label && "mt-1.5",
            classNames.wrapper,
          )}
        >
          {type === "select" ? (
            <UniSelectForm
              {...filteredRest}
              options={options || []}
              placeholder={placeholder}
              disabled={disabled}
              className={clsx(className, classNames.input)}
            />
          ) : (
            <>
              <Component
                className={clsx(
                  "form-input-base",
                  effectiveSuffix && "ltr:pr-9 rtl:pl-9",
                  prefix && "ltr:pl-9 rtl:pr-9",
                  !unstyled && [
                    "form-input",
                    error
                      ? "border-error dark:border-error-lighter"
                      : disabled
                        ? "dark:border-dark-500 dark:bg-dark-600 dark:text-dark-400 cursor-not-allowed border-[#F4BD9E] bg-white"
                        : "peer dark:border-dark-450 dark:hover:border-dark-400 dark:focus:border-primary-500 dark:bg-dark-800 dark:text-dark-100 dark:placeholder:text-dark-400 border-[#F4BD9E] bg-white hover:border-[#F4BD9E] focus:border-[#F4BD9E]",
                  ],
                  className,
                  classNames.input,
                )}
                type={Component === "input" ? effectiveType : undefined}
                id={inputId}
                ref={ref}
                disabled={disabled}
                {...(Component === "textarea" && rows ? { rows } : {})}
                {...(type === "file" && accept ? { accept } : {})}
                {...(type === "file" && multiple ? { multiple } : {})}
                {...filteredRest}
              />
              {prefix && (
                <div
                  className={clsx(
                    "prefix ltr:left-0 rtl:right-0",
                    affixClass,
                    classNames.prefix,
                  )}
                >
                  {prefix}
                </div>
              )}
              {effectiveSuffix && (
                <div
                  className={clsx(
                    "suffix ltr:right-0 rtl:left-0",
                    affixClass,
                    classNames.suffix,
                  )}
                >
                  {effectiveSuffix}
                </div>
              )}
            </>
          )}
        </div>
        <InputErrorMsg
          when={!!error && typeof error !== "boolean"}
          className={classNames.error}
        >
          {error}
        </InputErrorMsg>
        {description && (
          <span
            className={clsx(
              "input-description dark:text-dark-300 mt-1 text-xs text-gray-400",
              classNames.description,
            )}
          >
            {description}
          </span>
        )}
      </div>
    );
  },
);

type InputComponent = (<E extends ElementType = "input">(
  props: InputProps<E> & { ref?: PolymorphicRef<E> },
) => ReactNode) & { displayName?: string };

const UniInputForm = InputInner as InputComponent;
UniInputForm.displayName = "UniInputForm";

export { UniInputForm };
