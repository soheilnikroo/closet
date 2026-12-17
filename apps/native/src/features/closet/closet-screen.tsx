import { Closet } from "@/features/closet/closet";
import { useScreen } from "@/layout/screen-context";
import { ScreenFrame } from "@/layout/screen-frame";
export function ClosetScreen() {
  const { data, setEditor } = useScreen();
  return (
    <ScreenFrame page="closet">
      <Closet items={data.items} categories={data.categories} edit={setEditor} />
    </ScreenFrame>
  );
}
