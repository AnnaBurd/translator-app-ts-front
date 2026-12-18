import { AnimatePresence, motion } from "framer-motion";

type ServerWakeUpHintProps = {
  isVisible: boolean;
};

/** Hint shown when a request takes long because the API server is waking up */
const ServerWakeUpHint: React.FC<ServerWakeUpHintProps> = ({ isVisible }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.p
          role="status"
          className="relative z-40 mb-2 text-center text-xs text-slate-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          Waking up the server&hellip; this can take up to a minute.
        </motion.p>
      )}
    </AnimatePresence>
  );
};

export default ServerWakeUpHint;
