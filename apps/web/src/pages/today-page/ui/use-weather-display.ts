import type { WeatherSnapshot } from "@closet/shared";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";

export function useWeatherDisplay(weather: WeatherSnapshot) {
  const api = useApiClient();
  const { i18n } = useTranslation();
  const persian = i18n.language.startsWith("fa");
  const cities = useQuery({
    queryKey: ["cities"],
    queryFn: () => api.listCities(),
    enabled: persian,
    staleTime: Infinity,
  });
  const profile = useQuery({
    queryKey: ["profile", "details"],
    queryFn: () => api.getProfile(),
  });
  const localName = persian
    ? cities.data?.find((entry) => entry.id === weather.cityId)?.nameFa
    : undefined;
  const unit = profile.data?.profile.temperaturePreference;
  const temperature = (value: number) =>
    `${Math.round(unit === "fahrenheit" ? (value * 9) / 5 + 32 : value).toLocaleString(i18n.language)}°${unit === "fahrenheit" ? "F" : "C"}`;
  return { city: localName ?? weather.cityName, temperature };
}
