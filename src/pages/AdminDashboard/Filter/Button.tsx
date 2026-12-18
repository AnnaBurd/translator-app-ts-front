type ButtonProps = {
  color?: string;
  isActive: boolean;
  onClick: () => void;
  value?: number;
  children: React.ReactNode;
};

const Button: React.FC<ButtonProps> = ({
  isActive,
  onClick,
  value,
  children,
  color,
}) => {
  let btnStyles =
    "group inline-block rounded border border-slate-200 px-3 py-2 text-xs font-medium focus:outline-none focus:ring ";
  let spanStyles = "mr-1.5 rounded-sm  px-[.25rem] py-[.1rem] text-[.6rem] ";

  switch (color) {
    case "green":
      btnStyles += ` hover:bg-success-soft hover:text-success active:bg-success-soft ${
        isActive ? "bg-success-soft text-success" : "text-slate-600"
      }`;
      spanStyles += ` group-hover:bg-success group-hover:text-white ${
        isActive ? "bg-success text-white" : "bg-slate-300"
      }`;
      break;
    case "red":
      btnStyles += ` hover:bg-danger-soft hover:text-danger active:bg-danger-soft ${
        isActive ? "bg-danger-soft text-danger" : "text-slate-600"
      }`;
      spanStyles += ` group-hover:bg-danger group-hover:text-white ${
        isActive ? "bg-danger text-white" : "bg-slate-300"
      }`;
      break;
    default:
      btnStyles += ` hover:bg-slate-200 hover:text-slate-500 active:bg-slate-50 ${
        isActive ? "bg-slate-200 text-slate-500" : "text-slate-600"
      }`;
      spanStyles += ` group-hover:bg-muted group-hover:text-white ${
        isActive ? "bg-muted text-white" : "bg-slate-300"
      }`;
  }

  return (
    <button className={btnStyles} onClick={onClick}>
      <span className={spanStyles}>{value || 0}</span>
      {children}
    </button>
  );
};

export default Button;
