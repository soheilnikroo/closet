import { ActivityIndicator, Text, View } from "react-native";

import { green, s } from "../shared/ui/theme";
import { Action, Sheet } from "../shared/ui/ui";
import { useScreen } from "./screen-context";
import type { ScreenFrameProps } from "./screen-context.types";
import { WorkspaceTabs } from "./workspace-tabs";

export function ScreenFrame({ page, children }: ScreenFrameProps) {
  const { c, look, navigate, tabs, setMenu, menu, offline, busy, setEditor, advance, toast } =
    useScreen();
  const deck = page === "today" && !!look;
  return (
    <View style={s.flex}>
      {busy && !deck ? <ActivityIndicator color={green} /> : null}
      <View style={s.top}>
        {deck ? (
          <Action tone="soft" label={c.deck.menu} icon="☰" press={() => setMenu(true)} />
        ) : null}
        <Text accessibilityRole="header" style={s.title}>
          {page === "today" ? c.brand : tabs.find(([id]) => id === page)?.[1]}
        </Text>
        {page === "closet" ? (
          <Action label={c.closet.add} disabled={offline} press={() => setEditor("new")} />
        ) : null}
        {deck ? (
          <Action
            label={c.deck.wear}
            tone="soft"
            disabled={offline || busy}
            press={() => advance("worn")}
          />
        ) : null}
      </View>
      {toast ? (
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
      ) : null}
      {children}
      {!deck ? <WorkspaceTabs page={page} navigate={navigate} tabs={tabs} /> : null}
      {menu && deck ? (
        <Sheet title={c.brand} close={() => setMenu(false)}>
          <WorkspaceTabs page={page} navigate={navigate} tabs={tabs} vertical />
        </Sheet>
      ) : null}
    </View>
  );
}
