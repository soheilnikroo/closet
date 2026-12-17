import { ScrollView, Text } from "react-native";

import { useScreen } from "../../layout/screen-context";
import { ScreenFrame } from "../../layout/screen-frame";
import { s } from "../../shared/ui/theme";
import { Action } from "../../shared/ui/ui";
import { Deck } from "./deck";
export function TodayScreen() {
  const {
    c,
    data,
    look,
    index,
    offline,
    busy,
    advance,
    setInspect,
    regenerate,
    seed,
    addFromToday,
  } = useScreen();
  return (
    <ScreenFrame page="today">
      {look ? (
        <Deck
          look={look}
          next={data.looks[index + 1]}
          disabled={offline || busy}
          onPick={setInspect}
          advance={advance}
        />
      ) : (
        <ScrollView contentContainerStyle={s.body}>
          <Text style={s.h}>{data.looks.length ? c.today.tryAnother : c.today.emptyTitle}</Text>
          {data.items.length >= 3 ? (
            <Action disabled={offline} label={c.today.regenerate} press={regenerate} />
          ) : null}
          <Action label={c.closet.add} disabled={offline} press={addFromToday} />
          {!data.items.length ? (
            <Action disabled={offline} label={c.closet.useSample} tone="soft" press={seed} />
          ) : null}
        </ScrollView>
      )}
    </ScreenFrame>
  );
}
