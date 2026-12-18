import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import { useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

type ModalContentProps = {
  isClosable?: boolean | null;
  onClose: () => void;
  titleElement: React.ReactNode;
  children: React.ReactNode;
  panelClassName?: string;
};

type ModalProps = ModalContentProps & {
  isVisible: boolean;
  onExitComplete?: () => void;
};

const fields =
  "input:not([type=hidden], [type=radio]):enabled, input[type=radio]:checked:enabled, select:enabled, textarea:enabled, [role=combobox]:not(:disabled), [data-modal-autofocus]:not(:disabled)";

function ModalContent({
  isClosable = true,
  onClose,
  titleElement,
  children,
  panelClassName = "sm:w-fit",
}: ModalContentProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();

  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    const root = document.documentElement;
    const previousOverflow = root.style.overflowY;
    const trigger = document.activeElement;
    dialog.showModal();
    root.style.overflowY = "hidden";

    const focusField = () => {
      const field = Array.from(dialog.querySelectorAll<HTMLElement>(fields)).find(
        (element) => element.getClientRects().length > 0,
      );
      field?.focus({ preventScroll: true });
    };

    focusField();
    // Some dialogs load their editable fields after opening.
    const observer = new MutationObserver(() => {
      if (document.activeElement === dialog || document.activeElement === closeRef.current) {
        focusField();
      }
    });
    observer.observe(dialog, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      dialog.close();
      root.style.overflowY = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  const requestClose = () => {
    if (isPresent && isClosable) onClose();
  };
  const hidden = reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 };
  const shown = reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 };
  const duration = reduceMotion ? 0 : 0.18;

  return (
    <motion.dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-transparent p-0 text-ink backdrop:bg-transparent"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
    >
      <div className="relative isolate grid min-h-full place-items-center p-4 sm:p-6">
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-900"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.32 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          onClick={requestClose}
        />
        <motion.div
          className={`relative w-full max-w-full rounded-2xl border border-line bg-surface p-4 shadow-xl sm:p-6 ${panelClassName}`}
          initial={hidden}
          animate={shown}
          exit={hidden}
          transition={{ duration, ease: "easeOut" }}
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div id={titleId} className="min-w-0 self-center">
              {titleElement}
            </div>
            {isClosable !== null && (
              <button
                ref={closeRef}
                type="button"
                aria-label="Close"
                disabled={!isClosable}
                className="-mr-2 -mt-2 shrink-0 rounded-lg p-2 text-muted enabled:hover:bg-slate-100 disabled:cursor-not-allowed"
                onClick={requestClose}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
          {children}
        </motion.div>
      </div>
    </motion.dialog>
  );
}

export default function Modal({ isVisible, onExitComplete, ...props }: ModalProps) {
  return createPortal(
    <AnimatePresence onExitComplete={onExitComplete}>
      {isVisible && <ModalContent key="dialog" {...props} />}
    </AnimatePresence>,
    document.getElementById("modals")!,
  );
}
