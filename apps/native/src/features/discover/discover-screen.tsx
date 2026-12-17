import { useScreen } from "../../layout/screen-context";
import { ScreenFrame } from "../../layout/screen-frame";
import { Discover } from "./discover";
export function DiscoverScreen() {
  const { data } = useScreen();
  return (
    <ScreenFrame page="discover">
      <Discover items={data.items} />
    </ScreenFrame>
  );
}
