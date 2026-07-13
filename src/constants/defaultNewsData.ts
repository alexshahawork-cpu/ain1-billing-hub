import type { NewsData } from "../types";

/** Seed categories only — owner publishes real articles from Owner Panel -> News. */
export const DEFAULT_NEWS_DATA: NewsData = {
  categories: [
    { id: "nc-sindhudurg", name: "Sindhudurg News", sortOrder: 0 },
    { id: "nc-business", name: "Business", sortOrder: 1 },
    { id: "nc-weather", name: "Weather", sortOrder: 2 },
    { id: "nc-tourism", name: "Tourism", sortOrder: 3 },
    { id: "nc-agriculture", name: "Agriculture & Poultry", sortOrder: 4 },
    { id: "nc-events", name: "Local Events", sortOrder: 5 },
    { id: "nc-health", name: "Health", sortOrder: 6 },
  ],
  articles: [],
};
