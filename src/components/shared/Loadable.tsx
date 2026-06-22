// Import Dependencies
import {
  ComponentType,
  Suspense,
  LazyExoticComponent,
  createElement,
  type FC,
} from "react";

// ----------------------------------------------------------------------

function Loadable<T extends object>(
  Component: LazyExoticComponent<ComponentType<T>>,
  Fallback?: ComponentType<any>,
) {
  const LoadableComponent: FC<T> = (props) => {
    return (
      <Suspense fallback={Fallback ? <Fallback /> : null}>
        {createElement(Component as unknown as ComponentType<T>, props)}
      </Suspense>
    );
  };

  return LoadableComponent;
}

export { Loadable };
