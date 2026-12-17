import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";

const PageTransition = () => {
  const location = useLocation();
  const outlet = useOutlet();
  const reduceMotion = useReducedMotion();

  const transition = {
    duration: reduceMotion ? 0 : 0.22,
    ease: [0.22, 1, 0.36, 1],
  };

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.main
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0, scale: 0.995 }}
        transition={transition}
        style={{ minWidth: 0, transformOrigin: "center top" }}
      >
        {outlet}
      </motion.main>
    </AnimatePresence>
  );
};

export default PageTransition;
