import type { WeatherSnapshot } from "@closet/shared";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";

import { useApiClient } from "@/shared/hooks";

export function useWeatherDisplay(weather: WeatherSnapshot) {
  const api = useApiClient();
  const { t, i18n } = useTranslation();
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
  const fahrenheit = unit === "fahrenheit";
  const symbol = t(fahrenheit ? "app.fahrenheit" : "app.celsius");
  function temperature(value: number) {
    const degrees = fahrenheit ? (value * 9) / 5 + 32 : value;
    return Math.round(degrees).toLocaleString(i18n.language) + symbol;
  }
  return { city: localName ?? weather.cityName, temperature };
}
