export type TripType = 'Family' | 'Friends' | 'Solo' | 'Couple' | 'Adventure' | 'Spiritual';
export type BudgetLevel = 'Low' | 'Medium' | 'Premium';
export type ComfortMode = 'Cheapest' | 'Balanced' | 'Comfort';
export type TransportMode = 'Bike' | 'Car' | 'Train' | 'Flight';

export interface TripInput {
  source: string;
  destination: string;
  days: number;
  travelers: number;
  tripType: TripType;
  budgetLevel: BudgetLevel;
  comfortMode: ComfortMode;
}

export interface TransportOption {
  mode: TransportMode;
  cost: number;
  time: number;
  mapsUrl: string;
  explanation: string;
  score: number;
  recommended: boolean;
}

export interface Place {
  id: string;
  name: string;
  description: string;
  mapsUrl: string;
  day: number;
}

export interface DayItinerary {
  day: number;
  places: Place[];
}

export interface VehicleRental {
  type: string;
  provider: string;
  costPerDay: number;
  fuelEstimate?: number;
}

export interface BudgetBreakdown {
  transport: number;
  hotel: number;
  food: number;
  localTravel: number;
  entryFees: number;
  guide: number;
  total: number;
  perPerson: number;
}

export interface SavedTrip {
  id: string;
  date: string;
  input: TripInput;
  selectedTransport: TransportMode;
  itinerary: DayItinerary[];
  budget: BudgetBreakdown;
  wantsGuide: boolean;
}
