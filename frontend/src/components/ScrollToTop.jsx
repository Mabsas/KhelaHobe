import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    // Reset normal document scrolling on every route change.
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    // Super Admin pages use their own scrollable content container.
    const superAdminScroller = document.querySelector(
      '[data-super-admin-scroll-container="true"]'
    );

    if (superAdminScroller) {
      superAdminScroller.scrollTop = 0;
    }
  }, [pathname]);

  return null;
};

export default ScrollToTop;
