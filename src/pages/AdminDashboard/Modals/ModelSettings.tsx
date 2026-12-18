import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Modal from "../../../components/UI/Modal";
import Button from "../../../components/UI/Button";
import DotLoader from "../../../components/Loaders/DotLoader";
import useFetchPrivate, { ApiError } from "../../../hooks/useFetchPrivate";
import ErrorNotification from "../../Editor/TextEditor/Notifications/ErrorNotification";
import InfoNotification from "../../Editor/TextEditor/Notifications/InfoNotification";
import { AppSettings, AppSettingsUpdate } from "../../../@types/settings";

type ModelSettingsModalProps = {
  isVisible: boolean;
  onClose: () => void;
};

const SETTINGS_URL = "admin/settings";

const selectClassName =
  "mt-1 h-10 w-full rounded-md border border-slate-200 bg-white p-2 text-sm text-slate-700 shadow-sm transition-colors duration-300 focus-within:outline-1 focus-within:outline-slate-400 disabled:bg-slate-50";

const getErrorMessage = (error: unknown, fallbackMessage: string) =>
  error instanceof ApiError && error.hasServerMessage
    ? error.message
    : fallbackMessage;

/** Parse budget input value: empty or 0 means no app-wide budget (unlimited) */
const parseBudget = (value: string): number | null => {
  const trimmed = value.trim();
  if (trimmed === "") return 0;

  const budget = Number(trimmed);
  if (!Number.isInteger(budget) || budget < 0) return null;

  return budget;
};

const formatMonth = (budgetMonth: string) => {
  const [year, month] = budgetMonth.split("-").map(Number);
  if (!year || !month) return budgetMonth;

  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
};

/**
 * Admin settings of the translation model (LLM provider and model) and of the app-wide monthly token budget.
 */
const ModelSettingsModal: React.FC<ModelSettingsModalProps> = ({
  isVisible,
  onClose,
}) => {
  const fetchPrivate = useFetchPrivate();

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  // Form values
  const [provider, setProvider] = useState("");
  const [model, setModel] = useState("");
  const [budget, setBudget] = useState("");

  const applySettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    setProvider(newSettings.provider);
    setModel(newSettings.model);
    setBudget(
      newSettings.monthlyTokenBudget
        ? String(newSettings.monthlyTokenBudget)
        : ""
    );
  };

  // Load current settings every time the modal is opened
  useEffect(() => {
    if (!isVisible) return;

    const controller = new AbortController();

    const loadSettings = async () => {
      try {
        setIsLoading(true);
        setError("");
        setInfoMessage("");

        const data = (await fetchPrivate(
          SETTINGS_URL,
          "GET",
          null,
          controller.signal
        )) as AppSettings;

        applySettings(data);
        setIsLoading(false);
      } catch (error) {
        // Request was cancelled on cleanup - ignore
        if ((error as DOMException)?.name === "AbortError") return;

        setError(getErrorMessage(error, "Could not load model settings."));
        setIsLoading(false);
      }
    };

    loadSettings();

    return () => controller.abort();
  }, [isVisible, fetchPrivate]);

  const providers = settings?.providers || [];
  const selectedProvider = providers.find((p) => p.id === provider);

  // Keep currently used values selectable even if they are not listed (e.g. the provider API key was removed)
  const providerOptions = [...providers];
  if (provider && !selectedProvider)
    providerOptions.unshift({
      id: provider,
      label: `${provider} (not configured)`,
      models: [],
    });

  const modelOptions = [...(selectedProvider?.models || [])];
  if (model && !modelOptions.includes(model)) modelOptions.unshift(model);

  const parsedBudget = parseBudget(budget);
  const budgetError =
    parsedBudget === null
      ? "Budget must be a whole number of tokens (0 or empty for unlimited)."
      : "";

  // Collect changed fields only
  const changes: AppSettingsUpdate = {};
  if (settings) {
    if (provider !== settings.provider) changes.provider = provider;
    if (model !== settings.model) changes.model = model;
    if (parsedBudget !== null && parsedBudget !== settings.monthlyTokenBudget)
      changes.monthlyTokenBudget = parsedBudget;
  }
  const hasChanges = Object.keys(changes).length > 0;

  const changeProviderHandler = (newProvider: string) => {
    setProvider(newProvider);
    setInfoMessage("");

    // Select the first model of the new provider (or keep the current model when switching back)
    const models = providers.find((p) => p.id === newProvider)?.models || [];
    if (newProvider === settings?.provider) setModel(settings.model);
    else setModel(models[0] || "");
  };

  const saveHandler = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasChanges || budgetError || !model) return;

    try {
      setIsSaving(true);
      setError("");
      setInfoMessage("");

      const data = (await fetchPrivate(
        SETTINGS_URL,
        "PATCH",
        changes
      )) as AppSettings;

      applySettings(data);
      setInfoMessage("Settings saved");
      setIsSaving(false);
    } catch (error) {
      setError(getErrorMessage(error, "Could not save model settings."));
      setIsSaving(false);
    }
  };

  const closeModalHandler = () => {
    onClose();

    setTimeout(() => {
      setError("");
      setInfoMessage("");
      if (settings) applySettings(settings);
    }, 150);
  };

  const budgetLimit = settings?.monthlyTokenBudget || 0;
  const budgetUsed = settings?.budgetUsed || 0;
  const budgetUsedPercent = budgetLimit
    ? Math.min(100, (budgetUsed / budgetLimit) * 100)
    : 0;

  return (
    <Modal
      isVisible={isVisible}
      isClosable={!isSaving}
      onClose={closeModalHandler}
      titleElement={
        <h3 className="text-md pointer-events-none font-medium text-slate-800">
          Translation model
        </h3>
      }
    >
      <div className="min-w-fit max-w-3xl sm:w-[60vw] md:w-[40vw] xl:w-[30vw]">
        {isLoading && (
          <p className="py-6 text-center text-sm text-slate-500">
            Loading settings
            <DotLoader />
          </p>
        )}

        {!isLoading && !settings && (
          <div className="flex justify-center py-4">
            <ErrorNotification message={error || "Could not load settings."} />
          </div>
        )}

        {!isLoading && settings && (
          <form onSubmit={saveHandler} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Provider
                <select
                  className={selectClassName}
                  value={provider}
                  disabled={isSaving}
                  onChange={(e) => changeProviderHandler(e.target.value)}
                >
                  {providerOptions.length === 0 && (
                    <option value="">No providers configured</option>
                  )}
                  {providerOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Model
                <select
                  className={selectClassName}
                  value={model}
                  disabled={isSaving || modelOptions.length === 0}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setInfoMessage("");
                  }}
                >
                  {modelOptions.length === 0 && (
                    <option value="">No models available</option>
                  )}
                  {modelOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-slate-700">
                <span className="font-medium">
                  Monthly budget
                  {settings.budgetMonth && (
                    <span className="ml-1 text-xs font-normal text-slate-500">
                      ({formatMonth(settings.budgetMonth)})
                    </span>
                  )}
                </span>
                <span className="text-xs">
                  {budgetUsed.toLocaleString()} /{" "}
                  {budgetLimit ? budgetLimit.toLocaleString() : "unlimited"}{" "}
                  tokens
                </span>
              </div>

              {budgetLimit > 0 && (
                <span
                  role="progressbar"
                  aria-label="Monthly budget used"
                  aria-valuenow={Math.round(budgetUsedPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 block w-full rounded-full bg-slate-200"
                >
                  <span
                    className={`block h-2 rounded-full ${
                      budgetUsedPercent >= 90
                        ? "bg-rose-400"
                        : "bg-[--color-dark]"
                    }`}
                    style={{ width: `${budgetUsedPercent}%` }}
                  ></span>
                </span>
              )}

              <label className="mt-3 block text-xs font-medium text-slate-700">
                Monthly token budget (empty or 0 for unlimited)
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1000}
                  placeholder="unlimited"
                  className={`${selectClassName} ${
                    budgetError ? "text-rose-600" : ""
                  }`}
                  value={budget}
                  disabled={isSaving}
                  aria-invalid={budgetError ? "true" : "false"}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setInfoMessage("");
                  }}
                />
              </label>
              {budgetError && (
                <p className="mt-1 text-xs text-rose-600">{budgetError}</p>
              )}
            </div>

            <div className="relative flex min-h-[2rem] justify-center">
              <ErrorNotification message={isSaving ? "" : error} />
              <InfoNotification message={error ? "" : infoMessage} />
            </div>

            <Button
              type="submit"
              disabled={isSaving || !hasChanges || !!budgetError || !model}
            >
              <AnimatePresence mode="wait">
                {isSaving ? (
                  <motion.span
                    key="btn-saving"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    Saving
                    <DotLoader />
                  </motion.span>
                ) : (
                  <motion.span key="btn-save" initial={{ opacity: 1 }}>
                    Save
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
};

export default ModelSettingsModal;
