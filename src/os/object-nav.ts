import { createContext, useContext } from "react";
import type { LinkProps } from "react-aria-components";

/**
 * How links to other objects (Level 2 layers) are built. Provided by the app shell so
 * OS components can link to objects without knowing the route structure.
 */
export type ObjectNav = {
  href: (objectType: string, objectId: string) => string;
  open: (objectType: string, objectId: string) => void;
  routerOptions?: LinkProps["routerOptions"];
  /** True for the object whose layer is currently open (links to it are rendered as text). */
  isCurrent?: (objectType: string, objectId: string) => boolean;
};

const ObjectNavContext = createContext<ObjectNav | null>(null);

export const ObjectNavProvider = ObjectNavContext.Provider;

/** Returns the object navigation, or null outside a provider (links then render as text). */
export const useObjectNav = () => useContext(ObjectNavContext);
