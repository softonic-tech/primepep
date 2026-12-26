import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll to top on every pathname change (keeps product/shop pages starting at the top). */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return null;
}
