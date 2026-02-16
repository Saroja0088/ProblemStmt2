import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Trash2, Plus, ExternalLink, ArrowLeft, Save, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DayItinerary, Place, TripInput, BudgetBreakdown, TransportMode } from '@/types/trip';
import { getNearbyServices, getBookingLinks, calculateBudget } from '@/lib/tripCalculations';

interface ItineraryViewProps {
  input: TripInput;
  itinerary: DayItinerary[];
  onItineraryChange: (it: DayItinerary[]) => void;
  selectedTransport: TransportMode;
  transportCost: number;
  wantsGuide: boolean;
  onBack: () => void;
  onSaveTrip: () => void;
}

const ItineraryView = ({
  input, itinerary, onItineraryChange, selectedTransport,
  transportCost, wantsGuide, onBack, onSaveTrip,
}: ItineraryViewProps) => {
  const [newPlaceName, setNewPlaceName] = useState('');
  const [addingToDay, setAddingToDay] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    budget: true, services: false, booking: false,
  });

  const budget = calculateBudget(input, transportCost, wantsGuide);
  const services = getNearbyServices(input.destination);
  const bookingLinks = getBookingLinks(input.destination, input.source);

  const toggleSection = (s: string) => setExpandedSections(prev => ({ ...prev, [s]: !prev[s] }));

  const removePlace = (dayIdx: number, placeId: string) => {
    const updated = itinerary.map((d, i) =>
      i === dayIdx ? { ...d, places: d.places.filter(p => p.id !== placeId) } : d
    );
    onItineraryChange(updated);
  };

  const addPlace = (dayIdx: number) => {
    if (!newPlaceName.trim()) return;
    const place: Place = {
      id: `custom-${Date.now()}`,
      name: newPlaceName,
      description: 'Custom added place',
      mapsUrl: `https://www.google.com/maps/search/${encodeURIComponent(newPlaceName + ' ' + input.destination)}`,
      day: dayIdx + 1,
    };
    const updated = itinerary.map((d, i) =>
      i === dayIdx ? { ...d, places: [...d.places, place] } : d
    );
    onItineraryChange(updated);
    setNewPlaceName('');
    setAddingToDay(null);
  };

  const downloadTrip = () => {
    const tripData = { input, itinerary, budget, selectedTransport, wantsGuide };
    const blob = new Blob([JSON.stringify(tripData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trip-${input.destination}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Day-wise Itinerary */}
      {itinerary.map((day, dayIdx) => (
        <div key={day.day} className="bg-card rounded-xl p-5 shadow-card border border-border">
          <h3 className="font-heading font-bold text-base mb-3 text-primary">
            📅 Day {day.day}
          </h3>
          <div className="space-y-2">
            {day.places.map((place, pIdx) => (
              <motion.div
                key={place.id}
                layout
                className="flex items-center gap-3 bg-muted rounded-lg p-3"
              >
                <span className="w-6 h-6 rounded-full gradient-sky text-primary-foreground text-xs flex items-center justify-center font-bold">
                  {pIdx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-sm">{place.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{place.description}</span>
                </div>
                <a href={place.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:opacity-70">
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button onClick={() => removePlace(dayIdx, place.id)} className="text-destructive hover:opacity-70">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
          {addingToDay === dayIdx ? (
            <div className="flex gap-2 mt-3">
              <Input
                placeholder="Place name..."
                value={newPlaceName}
                onChange={e => setNewPlaceName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPlace(dayIdx)}
                className="text-sm"
              />
              <Button size="sm" onClick={() => addPlace(dayIdx)} className="gradient-green text-accent-foreground">Add</Button>
              <Button size="sm" variant="ghost" onClick={() => setAddingToDay(null)}>Cancel</Button>
            </div>
          ) : (
            <button
              onClick={() => setAddingToDay(dayIdx)}
              className="mt-3 text-sm text-primary hover:underline flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add place
            </button>
          )}
        </div>
      ))}

      {/* Budget Breakdown */}
      <CollapsibleSection
        title="💰 Budget Breakdown"
        isOpen={expandedSections.budget}
        onToggle={() => toggleSection('budget')}
      >
        <div className="space-y-2">
          {[
            { label: 'Transport', val: budget.transport },
            { label: 'Hotels', val: budget.hotel },
            { label: 'Food', val: budget.food },
            { label: 'Local Travel', val: budget.localTravel },
            { label: 'Entry Fees', val: budget.entryFees },
            ...(wantsGuide ? [{ label: 'Guide', val: budget.guide }] : []),
          ].map(item => (
            <div key={item.label} className="flex justify-between text-sm py-1 border-b border-border">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-semibold">₹{item.val.toLocaleString('en-IN')}</span>
            </div>
          ))}
          <div className="flex justify-between pt-2 text-base font-heading font-bold">
            <span>Total</span>
            <span className="text-primary">₹{budget.total.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Per person</span>
            <span className="font-semibold text-secondary">₹{budget.perPerson.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </CollapsibleSection>

      {/* Nearby Services */}
      <CollapsibleSection
        title="📍 Nearby Essential Services"
        isOpen={expandedSections.services}
        onToggle={() => toggleSection('services')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {services.map(s => (
            <a
              key={s.category}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-muted rounded-lg p-3 text-center hover:shadow-card transition-shadow"
            >
              <span className="text-2xl block">{s.icon}</span>
              <span className="text-xs font-medium">{s.category}</span>
            </a>
          ))}
        </div>
      </CollapsibleSection>

      {/* Booking Links */}
      <CollapsibleSection
        title="🔗 Book Now"
        isOpen={expandedSections.booking}
        onToggle={() => toggleSection('booking')}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {bookingLinks.map(l => (
            <a
              key={l.name}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 bg-muted rounded-lg p-3 hover:shadow-card transition-shadow text-sm"
            >
              <span className="text-lg">{l.icon}</span>
              <span className="font-medium flex-1">{l.name}</span>
              <ExternalLink className="w-3 h-3 text-muted-foreground" />
            </a>
          ))}
        </div>
      </CollapsibleSection>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button onClick={onBack} variant="outline" className="flex-1 h-12">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button onClick={onSaveTrip} className="flex-1 gradient-green text-accent-foreground h-12 font-semibold hover:opacity-90">
          <Save className="w-4 h-4 mr-2" /> Save Trip
        </Button>
        <Button onClick={downloadTrip} variant="outline" className="flex-1 h-12">
          <Download className="w-4 h-4 mr-2" /> Download
        </Button>
      </div>
    </motion.div>
  );
};

function CollapsibleSection({ title, isOpen, onToggle, children }: {
  title: string; isOpen: boolean; onToggle: () => void; children: React.ReactNode;
}) {
  return (
    <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden">
      <button onClick={onToggle} className="w-full flex items-center justify-between p-5">
        <h3 className="font-heading font-bold text-base">{title}</h3>
        {isOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="px-5 pb-5"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ItineraryView;
