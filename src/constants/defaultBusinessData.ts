import type { BusinessDirectoryData } from "../types";

/**
 * Seed categories only — no fake/demo business listings. The owner adds
 * real businesses from Owner Panel -> Business Directory. Categories are
 * real structural data (not placeholder content) matching the category
 * list from the product spec, and are themselves fully editable/removable
 * by the owner.
 */
export const DEFAULT_BUSINESS_DATA: BusinessDirectoryData = {
  categories: [
    { id: "bc-hotels", name: "Hotels", icon: "🏨", sortOrder: 0 },
    { id: "bc-restaurants", name: "Restaurants", icon: "🍽️", sortOrder: 1 },
    { id: "bc-cold-drinks", name: "Cold Drinks", icon: "🥤", sortOrder: 2 },
    { id: "bc-clothing", name: "Clothing", icon: "👕", sortOrder: 3 },
    { id: "bc-medical", name: "Medical Stores", icon: "💊", sortOrder: 4 },
    { id: "bc-hospitals", name: "Hospitals", icon: "🏥", sortOrder: 5 },
    { id: "bc-clinics", name: "Clinics", icon: "⚕️", sortOrder: 6 },
    { id: "bc-electronics", name: "Electronics", icon: "🔌", sortOrder: 7 },
    { id: "bc-mobile", name: "Mobile Shops", icon: "📱", sortOrder: 8 },
    { id: "bc-supermarket", name: "Super Markets", icon: "🛒", sortOrder: 9 },
    { id: "bc-bakery", name: "Bakeries", icon: "🥐", sortOrder: 10 },
    { id: "bc-sweets", name: "Sweet Shops", icon: "🍬", sortOrder: 11 },
    { id: "bc-tours", name: "Tour Operators", icon: "🗺️", sortOrder: 12 },
    { id: "bc-taxi", name: "Taxi Services", icon: "🚕", sortOrder: 13 },
    { id: "bc-gyms", name: "Gyms", icon: "💪", sortOrder: 14 },
    { id: "bc-salons", name: "Salons", icon: "💇", sortOrder: 15 },
    { id: "bc-beauty", name: "Beauty Parlours", icon: "💅", sortOrder: 16 },
    { id: "bc-education", name: "Education", icon: "🎓", sortOrder: 17 },
    { id: "bc-banks", name: "Banks", icon: "🏦", sortOrder: 18 },
    { id: "bc-govt", name: "Government Services", icon: "🏛️", sortOrder: 19 },
    { id: "bc-pet", name: "Pet Shops", icon: "🐾", sortOrder: 20 },
    { id: "bc-farms", name: "Farms", icon: "🌾", sortOrder: 21 },
    { id: "bc-vet", name: "Veterinary Services", icon: "🐄", sortOrder: 22 },
  ],
  businesses: [],
};
