import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

/**
 * Small, dependency-free History API router for the SPA.
 *
 * It supports internal links (`<Link to>`), programmatic navigation with
 * `pushState`/`replaceState`, route parameters, query strings and the browser
 * back/forward buttons. External URLs are left to the browser.
 */

export interface AppLocation {
  pathname: string;
  search: string;
  hash: string;
}

interface RouterContextValue {
  location: AppLocation;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function parseLocation(to: string): AppLocation {
  const url = new URL(to, window.location.origin);
  return { pathname: url.pathname, search: url.search, hash: url.hash };
}

function readLocation(): AppLocation {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<AppLocation>(readLocation);

  useEffect(() => {
    const onPopState = () => setLocation(readLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const next = parseLocation(to);
    const url = `${next.pathname}${next.search}${next.hash}`;
    if (options?.replace) {
      window.history.replaceState(null, "", url);
    } else {
      window.history.pushState(null, "", url);
    }
    setLocation(next);
  }, []);

  const value = useMemo<RouterContextValue>(() => ({ location, navigate }), [location, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useLocation(): AppLocation {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useLocation must be used within a RouterProvider");
  }
  return context.location;
}

export function useNavigate(): RouterContextValue["navigate"] {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useNavigate must be used within a RouterProvider");
  }
  return context.navigate;
}

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  replace?: boolean;
}

/** Internal anchor: real `href` for semantics, client-side navigation on plain clicks. */
export function Link({ to, replace, onClick, target, ...rest }: LinkProps) {
  const navigate = useNavigate();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      target === "_blank" ||
      !to.startsWith("/")
    ) {
      return;
    }
    event.preventDefault();
    navigate(to, { replace });
  };

  return <a href={to} target={target} onClick={handleClick} {...rest} />;
}

/** Declarative redirect used by protected routes and alias paths. */
export function Navigate({ to, replace = true }: { to: string; replace?: boolean }) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate(to, { replace });
  }, [navigate, replace, to]);
  return null;
}

export interface RouteMatch {
  params: Record<string, string>;
}

/** Matches `/app/learn/:slug` style patterns against a pathname. */
export function matchPath(pattern: string, pathname: string): RouteMatch | null {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params: Record<string, string> = {};
  for (let index = 0; index < patternParts.length; index += 1) {
    const expected = patternParts[index];
    const actual = pathParts[index];
    if (expected.startsWith(":")) {
      params[expected.slice(1)] = decodeURIComponent(actual);
    } else if (expected !== actual) {
      return null;
    }
  }
  return { params };
}
