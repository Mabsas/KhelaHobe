import { AnimatePresence, motion } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";

const PageTransition = () => {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div className="grid min-w-0">
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{
            opacity: { duration: 0.28, ease: "easeInOut" },
            x: { duration: 0.34, ease: [0.22, 1, 0.36, 1] },
          }}
          style={{ gridArea: "1 / 1", minWidth: 0, willChange: "opacity, transform" }}
        >
          {outlet}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default PageTransition;
