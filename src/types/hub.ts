export type Region =
  | "Southeast Asia"
  | "Japan"
  | "India"
  | "Western Europe";

export type BudgetTierKey = "backpacker" | "balanced" | "comfort";

export type WeatherMoodState =
  | "Crisp & Clear"
  | "Warm & Breezy"
  | "Humid & Tropical"
  | "Monsoon & Misty"
  | "Dry & Sunny"
  | "Cool & Overcast"
  | "Chilly & Brisk"
  | "Hot & Intense";

export interface BudgetBreakdown {
  housing: number;
  workspace: number;
  food: number;
  transitAndSim: number;
  total: number;
}

export interface HangoutPick {
  name: string;
  type: "Coworking" | "Cafe" | "Neighborhood";
  note: string;
}

export interface Hub {
  id: string;
  city: string;
  country: string;
  region: Region;
  coordinates: {
    lat: number;
    lng: number;
  };
  countryMeta: {
    capital: string;
    areaKm2: number;
    sizeVsIndiaRatio: string;
    currencyCode: string;
    currencySymbol: string;
    staticUsdToLocalRate: number;
    istOffset: string;
  };
  visaIndianPassport: {
    summaryTag: string;
    note: string;
  };
  wifi: {
    downloadMbpsRange: string;
    uploadMbpsRange: string;
  };
  budgetsMonthlyUSD: {
    isEstimated: true;
    backpacker: BudgetBreakdown;
    balanced: BudgetBreakdown;
    comfort: BudgetBreakdown;
  };
  weatherFallback: {
    moodState: WeatherMoodState;
    tempC: number;
    note: string;
  };
  hangoutAndWorkspacePicks: HangoutPick[];
  outboundParams: {
    stayQuery: string;
    esimCountrySlug: string;
    flightDestinationCode: string;
  };
}
