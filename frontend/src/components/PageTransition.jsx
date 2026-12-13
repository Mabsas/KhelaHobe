import { motion } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";

const PageTransition = () => {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, x: 22 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{
        duration: 0.38,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="min-w-0"
    >
      {outlet}
    </motion.div>
  );
};

export default PageTransition;
