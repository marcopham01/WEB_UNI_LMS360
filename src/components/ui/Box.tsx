// Import Dependencies
import {
  ComponentPropsWithoutRef,
  ElementType,
  ForwardedRef,
  ReactNode,
  forwardRef,
} from "react";
import clsx from "clsx";

// ----------------------------------------------------------------------

export type BoxProps<T extends ElementType = "div"> = {
  component?: T;
  className?: string;
  children?: ReactNode;
} & ComponentPropsWithoutRef<T>;

// Specialized type for any props
type AnyProps = Record<string, any>;

const BoxInner = forwardRef(
  <T extends ElementType = "div">(
    { component, className, ...rest }: BoxProps<T> & AnyProps,
    ref: ForwardedRef<any>,
  ) => {
    const Component = component || "div";
    return (
      <Component
        ref={ref}
        className={clsx("relative break-words print:border", className)}
        {...rest}
      />
    );
  },
);

type BoxComponent = <T extends ElementType = "div">(
  props: BoxProps<T> & AnyProps & { ref?: any },
) => ReactNode;

const Box = BoxInner as BoxComponent;

export { Box };
