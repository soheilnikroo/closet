import type { SelectFieldProps } from "@/shared/ui/select-field/select-field.types.js";
import { useSelectField } from "@/shared/ui/select-field/use-select-field.js";

/** Select-only combobox. Options stay in the scroll flow so sheets cannot clip a popup. */
export function SelectField(props: SelectFieldProps) {
  const { label, disabled = false } = props;
  const { id, root, trigger, selected, options, open, setOpen, choose, active, handleKey, toggle } =
    useSelectField(props);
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
        onClick={toggle}
        onKeyDown={handleKey}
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
