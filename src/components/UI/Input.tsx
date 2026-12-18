import { ChangeEvent } from "react";

type InputProps = {
  label: string;
  id: string;
  type?: string;
  autoComplete?:
    | "given-name"
    | "family-name"
    | "email"
    | "new-password"
    | "off";
  onChange: (inputValue: string) => void;
};

const Input: React.FC<InputProps> = ({ id, label, onChange, ...options }) => {
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.value);
  };

  return (
    <>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        {...options}
        onChange={handleInputChange}
        className="field-control mt-1 h-10 w-full px-3 text-sm"
      />
    </>
  );
};

export default Input;
