import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";

/** Select-only combobox. Options stay in the scroll flow so sheets cannot clip a popup. */
export function SelectField({
  label,
  value,
  onValueChange,
  children,
  disabled = false,
}: {
  label: string;
  value: string | number;
  onValueChange: (value: string) => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typeahead = useRef({ text: "", time: 0 });
  const options = Children.toArray(children).flatMap((child) => {
    if (
      !isValidElement<{ value: string | number; children: ReactNode; disabled?: boolean }>(child)
    ) {
      return [];
    }
    return [
      {
        value: String(child.props.value),
        label: child.props.children,
        disabled: child.props.disabled,
      },
    ];
  });
  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === String(value)),
  );
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selected);
  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open) {
      document.getElementById(`${id}-option-${active}`)?.scrollIntoView?.({ block: "nearest" });
    }
  }, [open, active, id]);
  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) {
      return;
    }
    onValueChange(option.value);
    setOpen(false);
    trigger.current?.focus();
  }
  function move(direction: number) {
    let next = active;
    for (let count = 0; count < options.length; count++) {
      next = (next + direction + options.length) % options.length;
      if (!options[next]?.disabled) {
        break;
      }
    }
    setActive(next);
  }
  return (
    <div
      className="select-field"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <span id={`${id}-label`} className="field-label">
        {label}
      </span>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-option-${active}` : undefined}
        disabled={disabled}
        className="field-control select-trigger"
        onClick={() => {
          setActive(selected);
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              setActive(selected);
              setOpen(true);
            } else {
              move(event.key === "ArrowDown" ? 1 : -1);
            }
          } else if (event.key === "Home" || event.key === "End") {
            event.preventDefault();
            setOpen(true);
            setActive(event.key === "Home" ? 0 : options.length - 1);
          } else if ((event.key === "Enter" || event.key === " ") && open) {
            event.preventDefault();
            choose(active);
          } else if (
            event.key.length === 1 &&
            event.key !== " " &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
          ) {
            const now = Date.now();
            const text =
              (now - typeahead.current.time < 700 ? typeahead.current.text : "") +
              event.key.toLocaleLowerCase();
            typeahead.current = { text, time: now };
            const found = options.findIndex(
              (option) =>
                !option.disabled &&
                (typeof option.label === "string" ? option.label : "")
                  .toLocaleLowerCase()
                  .startsWith(text),
            );
            if (found >= 0) {
              event.preventDefault();
              setActive(found);
              setOpen(true);
            }
          }
        }}
      >
        <span id={`${id}-value`}>{options[selected]?.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d={open ? "m7 14 5-5 5 5" : "m7 10 5 5 5-5"} />
        </svg>
      </button>
      <div
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        hidden={!open}
        className="select-options"
      >
        {options.map((option, index) => (
          <div
            key={option.value}
            id={`${id}-option-${index}`}
            role="option"
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                choose(index);
              }
            }}
            aria-selected={index === selected}
            aria-disabled={option.disabled || undefined}
            className={`select-option ${index === active ? "select-option-active" : ""}`}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
          >
            <span>{option.label}</span>
            <span aria-hidden="true">{index === selected ? "✓" : ""}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
