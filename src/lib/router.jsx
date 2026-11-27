import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const RouterContext = createContext({
  pathname: '/',
  search: '',
  hash: '',
  navigate: () => {},
});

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

function normalizePath(path) {
  if (!path || path === '/') return '/';
  const cleaned = path.replace(/\/+$/, '');
  return cleaned || '/';
}

export function BrowserRouter({ children }) {
  const [loc, setLoc] = useState(readWindowLocation);

  useEffect(() => {
    const onPopState = () => setLoc(readWindowLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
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

export function StaticRouter({ location = '/', children }) {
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

export function Route() {
  return null;
}

export function Routes({ children }) {
  const { pathname } = useContext(RouterContext);
  const current = normalizePath(pathname);
  let matched = null;
  let fallback = null;

  React.Children.forEach(children, (child) => {
    if (matched || !React.isValidElement(child)) return;
    const routePath = child.props?.path;
    if (typeof routePath !== 'string') return;
    if (routePath === '*') {
      fallback = child.props.element ?? null;
      return;
    }
    if (normalizePath(routePath) === current) {
      matched = child.props.element ?? null;
    }
  });

  return matched ?? fallback;
}

export function Link({ to, onClick, target, replace = false, ...rest }) {
  const { navigate } = useContext(RouterContext);
  const href = typeof to === 'string' ? to : '/';

  const handleClick = (e) => {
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
