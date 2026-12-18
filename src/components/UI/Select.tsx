import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

type SelectProps = {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

export default function Select({
  label,
  value,
  options,
  onChange,
  disabled,
  placeholder = "Select an option",
}: SelectProps) {
  const id = useId();
  const listId = `${id}-list`;
  const listRef = useRef<HTMLUListElement>(null);
  const search = useRef({ text: "", time: 0 });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const unavailable = disabled || options.length === 0;
  const isOpen = !unavailable && activeIndex !== null;
  const active = Math.min(activeIndex ?? 0, options.length - 1);

  useEffect(() => {
    if (!isOpen) return;
    const list = listRef.current;
    const option = list?.children[active] as HTMLElement | undefined;
    if (!list || !option) return;
    if (option.offsetTop < list.scrollTop) {
      list.scrollTop = option.offsetTop;
    } else if (option.offsetTop + option.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }, [isOpen, active]);

  const dismiss = () => {
    search.current = { text: "", time: 0 };
    setActiveIndex(null);
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    dismiss();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const { key } = event;
    if (key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      const delta = key === "ArrowDown" ? 1 : -1;
      setActiveIndex(
        isOpen
          ? Math.max(0, Math.min(options.length - 1, active + delta))
          : selectedIndex < 0 && delta < 0
            ? options.length - 1
            : Math.max(0, selectedIndex),
      );
    } else if (key === "Home" || key === "End") {
      event.preventDefault();
      setActiveIndex(key === "Home" ? 0 : options.length - 1);
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (isOpen) choose(active);
      else setActiveIndex(Math.max(0, selectedIndex));
    } else if (key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      const now = Date.now();
      const character = key.toLocaleLowerCase();
      const previous = now - search.current.time < 700 ? search.current.text : "";
      const text = previous + character;
      search.current = { text, time: now };
      const prefix = [...text].every((letter) => letter === character) ? character : text;
      const start = (isOpen ? active : selectedIndex) + (prefix.length === 1 ? 1 : 0);
      for (let offset = 0; offset < options.length; offset++) {
        const index = (Math.max(0, start) + offset) % options.length;
        if (options[index].label.toLocaleLowerCase().startsWith(prefix)) {
          setActiveIndex(index);
          break;
        }
      }
    }
  };

  return (
    <div className="relative min-w-0 space-y-1">
      <label id={`${id}-label`} htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isOpen ? `${listId}-${active}` : undefined}
        disabled={unavailable}
        className="field-control flex h-10 w-full items-center justify-between gap-2 px-3 text-left text-sm"
        onBlur={dismiss}
        onClick={() => isOpen ? dismiss() : setActiveIndex(Math.max(0, selectedIndex))}
        onKeyDown={handleKeyDown}
      >
        <span className="truncate">{options[selectedIndex]?.label ?? placeholder}</span>
        <svg className="h-4 w-4 shrink-0 text-muted" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {isOpen && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute inset-x-0 top-full z-10 max-h-48 overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-lg"
          onMouseDown={(event) => event.preventDefault()}
        >
          {options.map((option, index) => (
            <li
              key={option.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === selectedIndex}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-sm hover:bg-primary-soft hover:text-primary ${active === index ? "bg-primary-soft text-primary" : "text-ink"}`}
              onClick={() => choose(index)}
            >
              <span className="min-w-0 break-words">{option.label}</span>
              {index === selectedIndex && (
                <svg className="h-4 w-4 shrink-0 text-primary" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="m3 8 3 3 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
