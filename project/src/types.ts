export interface Property {
  id: string;
  bhk: number;
  area: number;
  location: string;
  sector: string;
  price: number;
  image: string;
  amenities: string[];
  features: string[];
  matchReason?: string;
  matchScore?: number;
}

export interface SearchFilters {
  bhk?: number;
  priceMin?: number;
  priceMax?: number;
  location?: string;
  sector?: string;
  amenities?: string[];
  query?: string;
}
