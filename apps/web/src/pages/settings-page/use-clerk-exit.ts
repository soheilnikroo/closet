import { useClerk } from "@clerk/clerk-react";
import { useState } from "react";

export function useClerkExit() {
  const clerk = useClerk();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  function signOut() {
    setBusy(true);
    setError(false);
    void clerk.signOut({ redirectUrl: "/" }).catch(() => {
      setBusy(false);
      setError(true);
    });
  }
  return { busy, error, signOut };
}
