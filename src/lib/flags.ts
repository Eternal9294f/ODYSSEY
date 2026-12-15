const COUNTRY_CODES: Record<string, string> = {
  Thailand: "th",
  Indonesia: "id",
  Vietnam: "vn",
  Japan: "jp",
  India: "in",
  Spain: "es",
  Portugal: "pt",
};

export function getCountryFlagUrl(country: string): string {
  const code = COUNTRY_CODES[country] || "un";
  return `https://flagcdn.com/w40/${code}.png`;
}
