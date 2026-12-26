export function installMatchMedia(matching: readonly string[] = []) {
  window.matchMedia = (query: string) =>
    ({ matches: matching.includes(query), media: query }) as MediaQueryList;
}
