export function mapWeatherCode(code: number | undefined): string {
  if (code === undefined) {
    return "unknown";
  }
  if (code === 0) {
    return "clear";
  }
  if (code <= 3) {
    return "partly_cloudy";
  }
  if (code <= 48) {
    return "fog";
  }
  if (code <= 67) {
    return "rain";
  }
  if (code <= 77) {
    return "snow";
  }
  if (code <= 82) {
    return "showers";
  }
  if (code <= 99) {
    return "thunderstorm";
  }
  return "unknown";
}
