import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";

const PageTransition = () => {
  const location = useLocation();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();
  const [isNavigating, setIsNavigating] = useState(false);
  const previousPath = useRef(location.pathname);

  // Show a lightweight route-loading cue only for actual navigation.
  // It runs alongside the existing page fade and never replaces page content.
  useEffect(() => {
    if (previousPath.current === location.pathname) return;

    previousPath.current = location.pathname;
    setIsNavigating(true);

    const timeoutId = window.setTimeout(() => {
      setIsNavigating(false);
    }, 480);

    return () => window.clearTimeout(timeoutId);
  }, [location.pathname]);

  return (
    <>
      <AnimatePresence>
        {isNavigating && (
          <motion.div
            aria-label="Loading page"
            role="status"
            className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-blue-100/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
          >
            <motion.div
              className="h-full origin-left rounded-r-full bg-gradient-to-r from-blue-600 via-sky-400 to-cyan-300 shadow-[0_0_12px_rgba(59,130,246,0.45)]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.42,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial mode="wait">
        <motion.main
          key={location.pathname}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.18,
            ease: "easeOut",
          }}
          style={{ minWidth: 0 }}
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
    </>
  );
};

export default PageTransition;
