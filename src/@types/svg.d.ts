declare module "*.svg?react" {
  import * as React from "react";
  const ReactComponent: React.FunctionComponent<
    React.SVGProps<SVGSVGElement> & { title?: string }
  >;
  export default ReactComponent;
}

// Fallback module for raw SVG imports (without ?react) to be treated as URL strings
declare module "*.svg" {
  const src: string;
  export default src;
}
