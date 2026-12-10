import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export interface RouteLocation {
  pathname: string;
  search: string;
  hash: string;
}

export interface NavigateOptions {
  replace?: boolean;
}

export type NavigateFunction = (to: string, options?: NavigateOptions) => void;

interface RouterContextValue extends RouteLocation {
  navigate: NavigateFunction;
}

const RouterContext = createContext<RouterValueDefaultValue>({
  pathname: '/',
  search: '',
  hash: '',
  navigate: () => {},
});

type RouterValueDefaultValue = RouterContextValue;

function readWindowLocation() {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

function normalizePath(path: string) {
  if (!path || path === '/') return '/';
  const cleaned = path.replace(/\/+$/, '');
  return cleaned || '/';
}

export function BrowserRouter({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState(readWindowLocation);

  useEffect(() => {
    const onPopState = () => setLoc(readWindowLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate: NavigateFunction = useCallback((to: string, { replace = false }: NavigateOptions = {}) => {
    if (typeof window === 'undefined') return;
    const url = new URL(to, window.location.origin);
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    if (replace) {
      window.history.replaceState(null, '', nextHref);
    } else {
      window.history.pushState(null, '', nextHref);
    }
    setLoc({
      pathname: url.pathname || '/',
      search: url.search || '',
      hash: url.hash || '',
    });
  }, []);

  const value = useMemo(
    () => ({ pathname: loc.pathname, search: loc.search, hash: loc.hash, navigate }),
    [loc.pathname, loc.search, loc.hash, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function StaticRouter({ location = '/', children }: { location?: string; children: React.ReactNode }) {
  const parsed = useMemo(() => {
    try {
      const u = new URL(location, 'https://raflyf.vercel.app');
      return { pathname: u.pathname || '/', search: u.search || '', hash: u.hash || '' };
    } catch {
      return { pathname: '/', search: '', hash: '' };
    }
  }, [location]);

  const value = useMemo(
    () => ({ ...parsed, navigate: () => {} }),
    [parsed]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useLocation() {
  const { pathname, search, hash } = useContext(RouterContext);
  return { pathname, search, hash };
}

export function useNavigate() {
  return useContext(RouterContext).navigate;
}

export function Route(_props: { path?: string; element?: React.ReactNode }) {
  return null;
}

export function Routes({ children }: { children?: React.ReactNode }) {
  const { pathname } = useContext(RouterContext);
  const current = normalizePath(pathname);
  let matched: React.ReactNode = null;
  let fallback: React.ReactNode = null;

  React.Children.forEach(children, (child) => {
    if (matched || !React.isValidElement(child)) return;
    const routeProps = child.props as { path?: unknown; element?: React.ReactNode };
    const routePath = routeProps.path;
    if (typeof routePath !== 'string') return;
    if (routePath === '*') {
      fallback = routeProps.element ?? null;
      return;
    }
    if (normalizePath(routePath) === current) {
      matched = routeProps.element ?? null;
    }
  });

  return matched ?? fallback;
}

export type LinkProps = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to?: string;
  replace?: boolean;
};

export function Link({ to, onClick, target, replace = false, ...rest }: LinkProps) {
  const { navigate } = useContext(RouterContext);
  const href = typeof to === 'string' ? to : '/';

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      (target && target !== '_self') ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey ||
      /^(?:https?:|mailto:|tel:)/i.test(href)
    ) {
      return;
    }
    e.preventDefault();
    navigate(href, { replace });
  };

  return <a href={href} target={target} onClick={handleClick} {...rest} />;
}
