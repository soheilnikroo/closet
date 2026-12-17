import {
  Children,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import type {
  SelectFieldProps,
  SelectOptionProps,
} from "@/shared/ui/select-field/select-field.types.js";

export function useSelectField({ value, onValueChange, children }: SelectFieldProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const typeahead = useRef({ text: "", time: 0 });
  const options = Children.toArray(children).flatMap((child) => {
    if (!isValidElement<SelectOptionProps>(child)) {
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

  function handleKey(event: KeyboardEvent<HTMLButtonElement>) {
    const modified = event.ctrlKey || event.metaKey || event.altKey;
    const typeAheadKey = event.key.length === 1 && event.key !== " " && !modified;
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
    } else if (typeAheadKey) {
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
  }
  function toggle() {
    setActive(selected);
    setOpen(!open);
  }
  return { id, root, trigger, selected, options, open, setOpen, choose, active, handleKey, toggle };
}
