import { MouseEventHandler, ReactNode } from "react";

type ButtonProps = {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit";
  disabled?: boolean;
  children: ReactNode;
};

const Button: React.FC<ButtonProps> = ({
  onClick,
  type = "button",
  disabled,
  children,
}) => {
  return (
    <button
      className="button-primary inline-block shrink-0 rounded-md border px-12 py-3 text-sm font-medium"
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {children}
    </button>
  );
};

export default Button;
