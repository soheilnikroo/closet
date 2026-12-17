import { useClerk, useUser } from "@clerk/clerk-react";

import { Identity } from "./identity.js";

export function ClerkIdentity() {
  const { user } = useUser();
  const clerk = useClerk();
  return (
    <Identity
      name={user?.fullName || user?.username || ""}
      image={user?.imageUrl}
      edit={() => clerk.openUserProfile()}
    />
  );
}
