import { resources } from "@closet/shared/copy";
import { Text } from "react-native";

import { language } from "@/shared/session/language";
export default function Live() {
  return <Text>{resources[language()].translation.app.secureSignIn}</Text>;
}
