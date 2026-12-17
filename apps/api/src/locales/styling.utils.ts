export function formatNote(template: string, values: Record<string, string>) {
  return template.replace(/{{(\w+)}}/g, (token: string, key: string) => values[key] ?? token);
}
