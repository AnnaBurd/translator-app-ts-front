import { UseFormRegister } from "react-hook-form";
import { FormDataType } from "./FormDataType";
import { InputValidationField } from "./FormDataValidation";

type FormInputProps = {
  title: string | React.ReactNode;
  id: InputValidationField;
  registerFormFields: UseFormRegister<FormDataType>;
  errorMessage?: string;
  autocomplete?: string;
  type?: string;
};

const FormInput: React.FC<FormInputProps> = ({
  title,
  id,
  registerFormFields,
  errorMessage,
  autocomplete,
  type,
}) => {
  return (
    <>
      <label
        htmlFor={id}
        className={`block pb-1 pt-1.5 text-xs text-slate-700 transition-colors duration-300 lg:pb-1.5 `}
      >
        {title}
      </label>
      <input
        {...registerFormFields(id)}
        id={id}
        className="field-control h-9 w-full px-3 text-sm"
        autoComplete={autocomplete || "off"}
        aria-invalid={errorMessage ? "true" : "false"}
        type={type || "text"}
      />

      <p
        className={`absolute -bottom-[1rem] left-0 whitespace-nowrap p-0 text-xs text-danger ${
          errorMessage ? "opacity-100" : "opacity-0"
        } transition-opacity duration-700`}
      >
        {errorMessage}
      </p>
    </>
  );
};

export default FormInput;
