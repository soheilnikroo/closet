export function errorMessage(err: unknown, fallback: string) {
  if (!(err instanceof Error)) {
    return fallback;
  }
  if (
    /status 5\d\d|failed to fetch|network|ECONNREFUSED|unexpected server error/i.test(err.message)
  ) {
    return fallback;
  }
  return err.message;
}
