import { useState } from "react";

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
    <form onSubmit={handleSubmit(onSubmit)} className="relative">
      {isLoading && (
        <div className="absolute left-0 top-0 z-30 h-full w-full"></div>
      )}
      <div className="mb-6">
        <label
          htmlFor="title"
          className="relative block overflow-visible border-b border-gray-200 bg-transparent pt-3 focus-within:border-slate-600 dark:border-gray-700"
        >
          <input
            {...register("title")}
            placeholder="Title"
            maxLength={50}
            className="peer h-8 w-full border-none bg-transparent p-0 text-ink placeholder-transparent sm:text-sm"
          />

          <span className="absolute -top-1.5 start-0 text-sm text-gray-700 transition-all  dark:text-gray-200">
            Title
          </span>
        </label>
      </div>

      <div className="md:flex md:justify-between">
        <fieldset className="mb-12  md:mb-10">
          <legend className="sr-only">Document Language</legend>
          <span className="text-sm text-gray-700 dark:text-gray-200">
            Document Language
          </span>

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
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-gray-100 bg-white px-3 py-2 text-slate-800 hover:border-gray-200 disabled:pointer-events-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white"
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

                  <p className="text-xs font-medium">
                    {lang[0].toUpperCase() + lang.slice(1)}
                  </p>
                </label>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="relative mb-10 ">
          <legend className="sr-only">Translation Language</legend>
          <span className="text-sm text-gray-700 dark:text-gray-200">
            Translation Language
          </span>

          <div className="mt-1 flex flex-wrap gap-2">
            {Object.values(LanguageOptions).map((lang) => (
              <div
                key={`translation-lang-${lang}`}
                className={
                  watch("lang") === lang
                    ? "pointer-events-none opacity-50"
                    : ""
                }
              >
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
                  className=" flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-100 bg-white px-3 py-2 text-slate-800 hover:border-gray-200 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white"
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

                  <p className="text-xs font-medium">
                    {lang[0].toUpperCase() + lang.slice(1)}
                  </p>
                </label>
              </div>
            ))}
          </div>
        </fieldset>
      </div>
      <button
        type="submit"
        disabled={watch("lang") === watch("translationLang")}
        className="button-primary inline-block w-full shrink-0 rounded-lg border px-12 py-2.5 text-xs font-medium"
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
