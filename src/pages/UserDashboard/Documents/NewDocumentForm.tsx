import { useId, useState } from "react";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import { useNavigate } from "react-router-dom";
import useFetchPrivate from "../../../hooks/useFetchPrivate";
import { AnimatePresence, motion } from "framer-motion";
import Modal from "../../../components/UI/Modal";
import DotLoader from "../../../components/Loaders/DotLoader";

enum LanguageOptions {
  vn = "vn",
  ru = "ru",
  en = "en",
}

type FormData = {
  title?: string;
  lang: LanguageOptions;
  translationLang: LanguageOptions;
};

// TODO: add localization for form labels/error messages
const inputValidationSchema = yup
  .object({
    title: yup
      .string()
      .test("len", "Title maximum lenght is 10 characters", (val) =>
        val ? val.length <= 50 : true
      )
      .trim(),
    lang: yup
      .string()
      .trim()
      .oneOf(
        Object.values(LanguageOptions),
        "Please select an original document language"
      )
      .required("Please select an original document language"),
    translationLang: yup
      .string()
      .trim()
      .oneOf(
        Object.values(LanguageOptions),
        "Please select a translation language"
      )
      .required("Please select a translation language different from original")
      .when(["lang"], (lang, schema) => {
        return schema.notOneOf(
          lang,
          "Please select a translation language different from original"
        );
      }),
  })
  .required();

const NewDocumentForm = ({
  visible,
  onClose,
  onExitComplete,
}: {
  visible: boolean;
  onClose: () => void;
  onExitComplete?: () => void;
}) => {
  const titleId = useId();
  const { register, handleSubmit, watch, reset } = useForm<FormData>({
    defaultValues: {
      title: "",
      lang: LanguageOptions.vn,
      translationLang: LanguageOptions.ru,
    },
    resolver: yupResolver(inputValidationSchema),
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPrivateData = useFetchPrivate();

  const navigate = useNavigate();


  const onSubmit = async (data: FormData) => {
    // console.log("Submitting form", data);

    // Show loading indicator

    // Send form to backend

    try {
      setIsLoading(true);

      const responseData = await fetchPrivateData("docs", "POST", data);

      // On success -> navigate to the editor page with new document
      navigate(`/editor/${responseData.slug}`);
    } catch (error) {
      // console.log(error);
      setIsLoading(false);
      setError((error as Error).message || "Error creating document");

      // TODO: show error message
      // Hide loading indicator
    }
  };

  return (
    <Modal
      isVisible={visible}
      isClosable={!isLoading}
      onClose={onClose}
      onExitComplete={() => {
        reset();
        setError(null);
        setIsLoading(false);
        onExitComplete?.();
      }}
      panelClassName="sm:max-w-2xl"
      titleElement={<h2 className="text-lg font-semibold">New document settings</h2>}
    >
    <form onSubmit={handleSubmit(onSubmit)} className="relative grid gap-5">
      {isLoading && (
        <div className="absolute left-0 top-0 z-30 h-full w-full"></div>
      )}
      <div className="grid gap-1">
        <label htmlFor={titleId} className="text-sm font-medium text-ink">
          Title
        </label>
        <input
          id={titleId}
          {...register("title")}
          maxLength={50}
          className="field-control h-10 w-full px-3 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="min-w-0">
          <legend className="text-sm font-medium text-ink">
            Document Language
          </legend>

          <div className="mt-1 flex flex-wrap gap-2">
            {Object.values(LanguageOptions).map((lang) => (
              <div key={`document-lang-${lang}`}>
                <input
                  type="radio"
                  value={lang}
                  id={`document-lang-${lang}`}
                  className="peer sr-only [&:checked_+_label_svg]:block"
                  {...register("lang")}
                />

                <label
                  htmlFor={`document-lang-${lang}`}
                  className="flex h-10 min-w-14 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-field bg-surface px-2 text-ink hover:bg-slate-50 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white"
                >
                  <svg
                    className="hidden h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>

                  <span className="text-sm font-medium">
                    {lang[0].toUpperCase() + lang.slice(1)}
                  </span>
                </label>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="text-sm font-medium text-ink">
            Translation Language
          </legend>

          <div className="mt-1 flex flex-wrap gap-2">
            {Object.values(LanguageOptions).map((lang) => (
              <div key={`translation-lang-${lang}`}>
                <input
                  type="radio"
                  value={lang}
                  id={`translation-lang-${lang}`}
                  className="peer sr-only [&:checked_+_label_svg]:block"
                  {...register("translationLang")}
                  disabled={watch("lang") === lang}
                />

                <label
                  htmlFor={`translation-lang-${lang}`}
                  className="flex h-10 min-w-14 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-field bg-surface px-2 text-ink hover:bg-slate-50 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-disabled:cursor-not-allowed peer-disabled:border-line peer-disabled:bg-slate-100 peer-disabled:text-muted"
                >
                  <svg
                    className="hidden h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>

                  <span className="text-sm font-medium">
                    {lang[0].toUpperCase() + lang.slice(1)}
                  </span>
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      <button
        type="submit"
        disabled={isLoading || watch("lang") === watch("translationLang")}
        className="button-primary inline-block w-full shrink-0 rounded-md border px-6 py-3 text-sm"
      >
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.span
              key="btn-loading"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: 4 },
              }}
            >
              Creating new document
              <DotLoader />
            </motion.span>
          )}
          {!isLoading && error && (
            <motion.span
              key="btn-error"
              initial={{ opacity: 0 }}
              animate={{
                opacity: 1,
                transition: { duration: 4 },
              }}
            >
              {
                "Ups! Could not create document, please check connection and try again later."
              }
            </motion.span>
          )}
          {!isLoading && !error && (
            <motion.span
              key="btn-create"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.5 } }}
            >
              Create
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </form>
    </Modal>
  );
};

export default NewDocumentForm;
