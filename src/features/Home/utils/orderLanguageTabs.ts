/** → the listener's languages first (in their order), then every other language */
export function orderLanguageTabs(all: string[], preferred: string[] | null): string[] {
  if (!preferred?.length) return all;
  const mine = preferred.filter((code) => all.includes(code));
  return [...mine, ...all.filter((code) => !mine.includes(code))];
}
