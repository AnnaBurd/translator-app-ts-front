import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Modal from "../../../components/UI/Modal";
import Select from "../../../components/UI/Select";
import Button from "../../../components/UI/Button";
import DotLoader from "../../../components/Loaders/DotLoader";
import useFetchPrivate, { ApiError } from "../../../hooks/useFetchPrivate";
import ErrorNotification from "../../Editor/TextEditor/Notifications/ErrorNotification";
import { AppSettings, AppSettingsUpdate } from "../../../@types/settings";

type ModelSettingsModalProps = {
  isVisible: boolean;
  onClose: () => void;
};

const SETTINGS_URL = "admin/settings";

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

  const resetAfterClose = () => {
    setError("");
    setInfoMessage("");
    if (settings) applySettings(settings);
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
      onClose={onClose}
      onExitComplete={resetAfterClose}
      panelClassName="sm:max-w-[38rem]"
      titleElement={
        <h3 className="text-lg font-semibold text-ink">
          Translation model
        </h3>
      }
    >
      <div className="min-w-0">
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
              <Select
                label="Provider"
                value={provider}
                options={providerOptions.map(({ id, label }) => ({ value: id, label }))}
                onChange={changeProviderHandler}
                disabled={isSaving}
                placeholder="No providers configured"
              />
              <Select
                label="Model"
                value={model}
                options={modelOptions.map((name) => ({ value: name, label: name }))}
                onChange={(value) => {
                  setModel(value);
                  setInfoMessage("");
                }}
                disabled={isSaving}
                placeholder="No models available"
              />
            </div>

            <div className="grid gap-3 rounded-xl border border-line bg-slate-50 p-3 sm:p-4">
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
                  className="block w-full rounded-full bg-slate-200"
                >
                  <span
                    className={`block h-2 rounded-full ${
                      budgetUsedPercent >= 90
                        ? "bg-danger"
                        : "bg-primary"
                    }`}
                    style={{ width: `${budgetUsedPercent}%` }}
                  ></span>
                </span>
              )}

              <label className="block space-y-1 text-sm font-medium text-ink">
                <span>Monthly token budget</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={1}
                  placeholder="unlimited"
                  className="field-control block h-10 w-full px-3 text-sm aria-[invalid=true]:border-danger"
                  value={budget}
                  disabled={isSaving}
                  aria-invalid={!!budgetError}
                  aria-describedby={budgetError ? "budget-error" : "budget-hint"}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setInfoMessage("");
                  }}
                />
              </label>
              {budgetError ? (
                <p id="budget-error" className="text-xs text-danger">{budgetError}</p>
              ) : (
                <p id="budget-hint" className="text-xs text-muted">Leave empty or enter 0 for unlimited.</p>
              )}
            </div>

            {!isSaving && (error || infoMessage) && (
              <p
                role={error ? "alert" : "status"}
                className={`rounded-lg px-3 py-2 text-sm ${error ? "bg-danger-soft text-danger" : "bg-success-soft text-success"}`}
              >
                {error || infoMessage}
              </p>
            )}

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
