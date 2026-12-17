import { useCallback, useState } from "react";

import type { Disclosure } from "@/shared/hooks/use-disclosure.types.js";

export function useDisclosure(initialOpen = false): Disclosure {
  const [open, setOpen] = useState(initialOpen);
  const onOpen = useCallback(() => setOpen(true), []);
  const onClose = useCallback(() => setOpen(false), []);
  const onToggle = useCallback(() => setOpen((current) => !current), []);

  return { open, onOpen, onClose, onToggle, setOpen };
}

export type { Disclosure } from "@/shared/hooks/use-disclosure.types.js";
