import { Discover } from "@/features/discover/discover";
import { useScreen } from "@/layout/screen-context";
import { ScreenFrame } from "@/layout/screen-frame";
export function DiscoverScreen() {
  const { data } = useScreen();
  return (
    <ScreenFrame page="discover">
      <Discover items={data.items} />
    </ScreenFrame>
  );
}
