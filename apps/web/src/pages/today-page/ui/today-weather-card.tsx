import { useTranslation } from "react-i18next";

import type { TodayWeatherCardProps } from "@/pages/today-page/ui/today-weather-card.types.js";
import { useWeatherDisplay } from "@/pages/today-page/ui/use-weather-display.js";
export function TodayWeatherCard({ weather }: TodayWeatherCardProps) {
  const { t, i18n } = useTranslation();
  const { city, temperature } = useWeatherDisplay(weather);
  return (
    <details className="weather-summary">
      <summary>
        <span>{city}</span>
        <span className="weather-temperature">{temperature(weather.feelsLike)}</span>
        <svg
          aria-hidden="true"
          className="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="flex flex-wrap gap-4 px-4 pb-4 text-sm text-on-surface-variant">
        <span>
          {temperature(weather.minTemperature)} / {temperature(weather.maxTemperature)}
        </span>
        <span>
          {t("today.rain")}:{" "}
          {(weather.precipitationProbability / 100).toLocaleString(i18n.language, {
            style: "percent",
          })}
        </span>
      </div>
    </details>
  );
}
