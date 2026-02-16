import { TripInput, TransportOption, TransportMode, BudgetBreakdown, DayItinerary, Place, VehicleRental } from '@/types/trip';

// Approximate distances between major Indian cities (km) - simplified
const cityDistances: Record<string, Record<string, number>> = {
  'delhi': { 'mumbai': 1400, 'goa': 1900, 'jaipur': 280, 'agra': 230, 'manali': 530, 'shimla': 350, 'varanasi': 820, 'kolkata': 1500, 'bangalore': 2150, 'chennai': 2180, 'hyderabad': 1550, 'udaipur': 660, 'rishikesh': 250, 'amritsar': 450, 'leh': 1000, 'darjeeling': 1550 },
  'mumbai': { 'goa': 590, 'pune': 150, 'delhi': 1400, 'jaipur': 1150, 'bangalore': 980, 'hyderabad': 710, 'chennai': 1330, 'udaipur': 800, 'kolkata': 2050 },
  'bangalore': { 'mysore': 150, 'ooty': 270, 'goa': 560, 'chennai': 350, 'hyderabad': 570, 'mumbai': 980, 'delhi': 2150, 'kochi': 530, 'hampi': 340 },
  'kolkata': { 'darjeeling': 600, 'delhi': 1500, 'mumbai': 2050, 'puri': 500, 'varanasi': 680, 'gangtok': 560 },
  'chennai': { 'bangalore': 350, 'pondicherry': 150, 'madurai': 460, 'ooty': 560, 'kochi': 700, 'hyderabad': 630 },
  'hyderabad': { 'bangalore': 570, 'chennai': 630, 'mumbai': 710, 'delhi': 1550, 'goa': 640, 'vijayawada': 275 },
};

function getDistance(source: string, dest: string): number {
  const s = source.toLowerCase().trim();
  const d = dest.toLowerCase().trim();
  if (s === d) return 50;
  if (cityDistances[s]?.[d]) return cityDistances[s][d];
  if (cityDistances[d]?.[s]) return cityDistances[d][s];
  // Default estimate
  return 800;
}

export function calculateTransportOptions(input: TripInput): TransportOption[] {
  const dist = getDistance(input.source, input.destination);
  const travelers = input.travelers;

  const bikeRate = 2.5; // ₹/km
  const carRate = dist > 500 ? 5 : 6; // ₹/km
  const trainRate = dist > 500 ? 1.2 : 1.5; // ₹/km
  const flightBase = 3000 + dist * 2.5;

  const options: TransportOption[] = [
    {
      mode: 'Bike',
      cost: Math.round(dist * bikeRate * Math.ceil(travelers / 2)),
      time: Math.round(dist / 50),
      mapsUrl: `https://www.google.com/maps/dir/${encodeURIComponent(input.source)}/${encodeURIComponent(input.destination)}/`,
      explanation: `₹${bikeRate}/km × ${dist}km. Best for short trips & adventure.`,
      score: 0,
      recommended: false,
    },
    {
      mode: 'Car',
      cost: Math.round(dist * carRate + (dist > 300 ? 500 : 0)),
      time: Math.round(dist / 60),
      mapsUrl: `https://www.google.com/maps/dir/${encodeURIComponent(input.source)}/${encodeURIComponent(input.destination)}/`,
      explanation: `₹${carRate}/km + tolls. Comfortable for groups.`,
      score: 0,
      recommended: false,
    },
    {
      mode: 'Train',
      cost: Math.round(dist * trainRate * travelers),
      time: Math.round(dist / 55),
      mapsUrl: `https://www.google.com/maps/dir/${encodeURIComponent(input.source)}/${encodeURIComponent(input.destination)}/data=!4m2!4m1!3e3`,
      explanation: `Sleeper class ₹${trainRate}/km/person. Economical & scenic.`,
      score: 0,
      recommended: false,
    },
    {
      mode: 'Flight',
      cost: Math.round(flightBase * travelers),
      time: Math.round(dist / 700 + 2),
      mapsUrl: `https://www.google.com/maps/dir/${encodeURIComponent(input.source)}/${encodeURIComponent(input.destination)}/data=!4m2!4m1!3e4`,
      explanation: `Base ₹3000 + ₹2.5/km/person. Fastest for long distances.`,
      score: 0,
      recommended: false,
    },
  ];

  // Scoring
  const maxCost = Math.max(...options.map(o => o.cost));
  const maxTime = Math.max(...options.map(o => o.time));

  const weights = input.comfortMode === 'Cheapest' ? { cost: 0.9, time: 0.1 }
    : input.comfortMode === 'Comfort' ? { cost: 0.2, time: 0.8 }
    : { cost: 0.6, time: 0.4 };

  options.forEach(opt => {
    const costScore = 1 - (opt.cost / maxCost);
    const timeScore = 1 - (opt.time / maxTime);
    opt.score = costScore * weights.cost + timeScore * weights.time;
  });

  const bestIdx = options.reduce((best, o, i) => o.score > options[best].score ? i : best, 0);
  options[bestIdx].recommended = true;

  return options;
}

export function getVehicleRentals(mode: TransportMode): VehicleRental[] {
  switch (mode) {
    case 'Bike':
      return [
        { type: 'Scooter (Activa)', provider: 'Royal Brothers / Bounce', costPerDay: 400, fuelEstimate: 150 },
        { type: 'Bike (Pulsar 150)', provider: 'Rentongo / Wicked Ride', costPerDay: 700, fuelEstimate: 200 },
      ];
    case 'Car':
      return [
        { type: 'Hatchback (Swift)', provider: 'Zoomcar / Revv', costPerDay: 1200, fuelEstimate: 500 },
        { type: 'SUV (Creta)', provider: 'Zoomcar / MyChoize', costPerDay: 2500, fuelEstimate: 700 },
      ];
    default:
      return [
        { type: 'Auto Rickshaw', provider: 'Local / Ola Auto', costPerDay: 500 },
        { type: 'Cab (Sedan)', provider: 'Ola / Uber', costPerDay: 1500 },
        { type: 'Scooter Rental', provider: 'Bounce / Vogo', costPerDay: 350, fuelEstimate: 100 },
      ];
  }
}

// Sample places for destinations
const destinationPlaces: Record<string, Array<{ name: string; desc: string }>> = {
  'goa': [
    { name: 'Baga Beach', desc: 'Popular beach with water sports' },
    { name: 'Fort Aguada', desc: 'Historic Portuguese fort' },
    { name: 'Basilica of Bom Jesus', desc: 'UNESCO World Heritage church' },
    { name: 'Dudhsagar Falls', desc: 'Stunning four-tiered waterfall' },
    { name: 'Anjuna Flea Market', desc: 'Vibrant market with local crafts' },
    { name: 'Chapora Fort', desc: 'Famous Dil Chahta Hai fort' },
    { name: 'Calangute Beach', desc: 'Queen of Beaches' },
    { name: 'Palolem Beach', desc: 'Crescent-shaped serene beach' },
  ],
  'jaipur': [
    { name: 'Hawa Mahal', desc: 'Palace of Winds' },
    { name: 'Amber Fort', desc: 'Magnificent hilltop fort' },
    { name: 'City Palace', desc: 'Royal residence complex' },
    { name: 'Jantar Mantar', desc: 'Astronomical observation site' },
    { name: 'Nahargarh Fort', desc: 'Fort with panoramic views' },
    { name: 'Jal Mahal', desc: 'Water palace on Man Sagar Lake' },
    { name: 'Albert Hall Museum', desc: 'Indo-Saracenic architecture' },
  ],
  'manali': [
    { name: 'Rohtang Pass', desc: 'High mountain pass with snow' },
    { name: 'Solang Valley', desc: 'Adventure sports hub' },
    { name: 'Hadimba Temple', desc: 'Ancient cave temple' },
    { name: 'Old Manali', desc: 'Hippie culture & cafes' },
    { name: 'Jogini Waterfall', desc: 'Beautiful trek & waterfall' },
    { name: 'Vashisht Hot Springs', desc: 'Natural hot water springs' },
  ],
  'default': [
    { name: 'City Center & Markets', desc: 'Explore local bazaars and culture' },
    { name: 'Historical Monument', desc: 'Must-visit heritage site' },
    { name: 'Nature Park / Garden', desc: 'Peaceful green space' },
    { name: 'Local Temple / Shrine', desc: 'Spiritual significance' },
    { name: 'Viewpoint / Lake', desc: 'Scenic beauty' },
    { name: 'Museum / Gallery', desc: 'Art and history' },
    { name: 'Food Street', desc: 'Local cuisine experience' },
    { name: 'Adventure Activity', desc: 'Trekking or water sports' },
  ],
};

export function generateItinerary(input: TripInput): DayItinerary[] {
  const dest = input.destination.toLowerCase().trim();
  const places = destinationPlaces[dest] || destinationPlaces['default'];
  
  const days: DayItinerary[] = [];
  let placeIdx = 0;

  for (let d = 1; d <= input.days; d++) {
    const dayPlaces: Place[] = [];
    const placesPerDay = Math.max(2, Math.ceil(places.length / input.days));
    
    for (let p = 0; p < placesPerDay && placeIdx < places.length; p++) {
      const place = places[placeIdx];
      dayPlaces.push({
        id: `${d}-${p}-${Date.now()}`,
        name: place.name,
        description: place.desc,
        mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + input.destination)}`,
        day: d,
      });
      placeIdx++;
    }
    days.push({ day: d, places: dayPlaces });
  }

  return days;
}

export function calculateBudget(
  input: TripInput,
  transportCost: number,
  wantsGuide: boolean
): BudgetBreakdown {
  const { days, travelers, budgetLevel } = input;

  const hotelRates = { Low: 800, Medium: 2000, Premium: 5000 };
  const foodRates = { Low: 300, Medium: 600, Premium: 1200 };
  const localRates = { Low: 200, Medium: 500, Premium: 1000 };
  const entryRates = { Low: 50, Medium: 100, Premium: 200 };
  const guideRate = budgetLevel === 'Premium' ? 1200 : budgetLevel === 'Medium' ? 800 : 500;

  const hotel = hotelRates[budgetLevel] * days * Math.ceil(travelers / 2);
  const food = foodRates[budgetLevel] * days * travelers;
  const localTravel = localRates[budgetLevel] * days;
  const entryFees = entryRates[budgetLevel] * days * travelers;
  const guide = wantsGuide ? guideRate * days : 0;

  const total = transportCost + hotel + food + localTravel + entryFees + guide;

  return {
    transport: transportCost,
    hotel,
    food,
    localTravel,
    entryFees,
    guide,
    total,
    perPerson: Math.round(total / travelers),
  };
}

export function getNearbyServices(destination: string) {
  const dest = encodeURIComponent(destination);
  return [
    { category: 'Hospitals', icon: '🏥', url: `https://www.google.com/maps/search/hospitals+near+${dest}` },
    { category: 'Washrooms', icon: '🚻', url: `https://www.google.com/maps/search/public+toilets+near+${dest}` },
    { category: 'Petrol Pumps', icon: '⛽', url: `https://www.google.com/maps/search/petrol+pumps+near+${dest}` },
    { category: 'Restaurants', icon: '🍽️', url: `https://www.google.com/maps/search/restaurants+near+${dest}` },
    { category: 'Hotels', icon: '🏨', url: `https://www.google.com/maps/search/hotels+near+${dest}` },
    { category: 'ATMs', icon: '🏧', url: `https://www.google.com/maps/search/atm+near+${dest}` },
  ];
}

export function getBookingLinks(destination: string, source: string) {
  const dest = encodeURIComponent(destination);
  const src = encodeURIComponent(source);
  return [
    { name: 'Flights - MakeMyTrip', icon: '✈️', url: `https://www.makemytrip.com/flight/search?from=${src}&to=${dest}` },
    { name: 'Flights - Skyscanner', icon: '✈️', url: `https://www.skyscanner.co.in/transport/flights/${src}/${dest}/` },
    { name: 'Trains - IRCTC', icon: '🚂', url: `https://www.irctc.co.in/nget/train-search` },
    { name: 'Bus - RedBus', icon: '🚌', url: `https://www.redbus.in/bus-tickets/${source.toLowerCase()}-to-${destination.toLowerCase()}` },
    { name: 'Hotels - Booking.com', icon: '🏨', url: `https://www.booking.com/searchresults.html?ss=${dest}` },
    { name: 'Hotels - OYO', icon: '🏨', url: `https://www.oyorooms.com/search?location=${dest}` },
    { name: 'Hotels - Airbnb', icon: '🏡', url: `https://www.airbnb.co.in/s/${dest}/homes` },
  ];
}
