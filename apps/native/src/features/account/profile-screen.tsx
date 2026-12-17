import { Profile } from "@/features/account/profile";
import { useScreen } from "@/layout/screen-context";
import { ScreenFrame } from "@/layout/screen-frame";
export function ProfileScreen() {
  const { name, setName, run, profileSaved } = useScreen();
  return (
    <ScreenFrame page="profile">
      <Profile name={name} setName={setName} run={run} done={profileSaved} />
    </ScreenFrame>
  );
}
