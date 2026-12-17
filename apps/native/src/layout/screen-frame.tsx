import { ActivityIndicator, Text, View } from "react-native";

import { useScreen } from "@/layout/screen-context";
import type { ScreenFrameProps } from "@/layout/screen-context.types";
import { WorkspaceTabs } from "@/layout/workspace-tabs";
import { green, s } from "@/shared/ui/theme";
import { Action, Sheet } from "@/shared/ui/ui";

export function ScreenFrame({ page, children }: ScreenFrameProps) {
  const { c, look, navigate, tabs, setMenu, menu, offline, busy, setEditor, advance, toast } =
    useScreen();
  const deck = page === "today" && !!look;
  return (
    <View style={s.flex}>
      {busy && !deck && <ActivityIndicator color={green} />}
      <View style={s.top}>
        {deck && <Action tone="soft" label={c.deck.menu} icon="☰" press={() => setMenu(true)} />}
        <Text accessibilityRole="header" style={s.title}>
          {page === "today" ? c.brand : tabs.find(([id]) => id === page)?.[1]}
        </Text>
        {page === "closet" && (
          <Action label={c.closet.add} disabled={offline} press={() => setEditor("new")} />
        )}
        {deck && (
          <Action
            label={c.deck.wear}
            tone="soft"
            disabled={offline || busy}
            press={() => advance("worn")}
          />
        )}
      </View>
      {toast && (
        <Text
          accessibilityLiveRegion="polite"
          pointerEvents="none"
          style={[
            s.label,
            { textAlign: "center", color: green },
            deck && {
              position: "absolute",
              top: 68,
              alignSelf: "center",
              zIndex: 3,
              backgroundColor: "white",
              padding: 8,
              borderRadius: 12,
            },
          ]}
        >
          {toast}
        </Text>
      )}
      {children}
      {!deck && <WorkspaceTabs page={page} navigate={navigate} tabs={tabs} />}
      {menu && deck && (
        <Sheet title={c.brand} close={() => setMenu(false)}>
          <WorkspaceTabs page={page} navigate={navigate} tabs={tabs} vertical />
        </Sheet>
      )}
    </View>
  );
}
