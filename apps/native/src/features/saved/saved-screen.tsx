import { Saved } from "@/features/saved/saved";
import { useScreen } from "@/layout/screen-context";
import { ScreenFrame } from "@/layout/screen-frame";
export function SavedScreen() {
  const { data, refresh } = useScreen();
  return (
    <ScreenFrame page="saved">
      <Saved items={data.items} collections={data.collections} refresh={refresh} />
    </ScreenFrame>
  );
}
