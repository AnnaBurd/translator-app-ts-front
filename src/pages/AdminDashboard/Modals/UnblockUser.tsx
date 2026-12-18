import { AnimatePresence, motion } from "framer-motion";
import Modal from "../../../components/UI/Modal";
import DotLoader from "../../../components/Loaders/DotLoader";
import { useState } from "react";
import useFetchPrivate from "../../../hooks/useFetchPrivate";
import ErrorNotification from "../../Editor/TextEditor/Notifications/ErrorNotification";

// TODO: also fix positioning of the delete document modal and new document modal

// TODO: also fix the closing of the user profile modal!!!

type UnblockUserModalProps = {
  email: string;
  onClose: () => void;
  onSuccess: () => void;
};

const UnblockUserModal: React.FC<UnblockUserModalProps> = ({
  email,
  onClose,
  onSuccess,
}) => {
  const fetchPrivate = useFetchPrivate();
  const [isFetching, setIsFetching] = useState(false);
  const [errorUnblockingUser, setErrorUnblockingUser] = useState("");

  const UnblockUserHandler = async () => {
    try {
      setIsFetching(true);
      setErrorUnblockingUser("");
      await fetchPrivate(`users/${email}`, "PATCH", {
        isBlocked: false,
      });

      onSuccess();
      setIsFetching(false);
    } catch (error) {
      setErrorUnblockingUser(
        (error as Error)?.message || "Ups! Could not unblock user."
      );
      setIsFetching(false);
    }
  };

  const closeModalHandler = () => {
    onClose();
    setErrorUnblockingUser("");
  };

  return (
    <Modal
      isVisible={email.length > 0}
      isClosable={!isFetching}
      onClose={closeModalHandler}
      titleElement={
        <h3 className="text-md pointer-events-none font-medium text-slate-800">
          Unblock user activity
        </h3>
      }
    >
      <div className="mb-6 text-sm text-slate-800">
        Unblock access to tokens usage for user{" "}
        <span className="text-indigo-800">{email}</span>?
      </div>
      <motion.div className="flex flex-wrap items-center justify-end gap-1">
        {!isFetching && errorUnblockingUser && (
          <div className="flex-1">
            <ErrorNotification
              message={
                "Error unblocking user, please contact your administrator if error persists"
              }
            />
          </div>
        )}

        <motion.button
          layout
          onClick={UnblockUserHandler}
          className="button-primary inline-block w-fit shrink-0 overflow-hidden rounded-lg border px-6 py-2 text-xs font-medium"
        >
          <AnimatePresence mode="wait">
            {!isFetching && !errorUnblockingUser && (
              <motion.span
                key="accept"
                initial={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0, delay: 0 } }}
              >
                OK
              </motion.span>
            )}

            {isFetching && !errorUnblockingUser && (
              <motion.span
                key="loading"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 3 },
                }}
                exit={{ opacity: 0, transition: { duration: 0, delay: 0 } }}
              >
                Unblocking
                <DotLoader />
              </motion.span>
            )}

            {!isFetching && errorUnblockingUser && (
              <motion.span
                key="error"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: 3 },
                }}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
              >
                Retry
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {!isFetching && !errorUnblockingUser && (
          <motion.button
            onClick={closeModalHandler}
            className="button-secondary inline-block w-fit shrink-0 rounded-lg border px-6 py-2 text-xs font-medium"
          >
            Cancel
          </motion.button>
        )}
      </motion.div>
    </Modal>
  );
};

export default UnblockUserModal;
