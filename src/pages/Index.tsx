import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Compass, History } from 'lucide-react';
import StepIndicator from '@/components/StepIndicator';
import TripInputForm from '@/components/TripInput';
import TransportOptionsView from '@/components/TransportOptions';
import ItineraryView from '@/components/ItineraryView';
import TripHistory from '@/components/TripHistory';
import { TripInput, TransportOption, TransportMode, DayItinerary, SavedTrip } from '@/types/trip';
import { calculateTransportOptions, generateItinerary, calculateBudget } from '@/lib/tripCalculations';
import heroImage from '@/assets/hero-travel.jpg';

const defaultInput: TripInput = {
  source: '',
  destination: '',
  days: 3,
  travelers: 2,
  tripType: 'Friends',
  budgetLevel: 'Medium',
  comfortMode: 'Balanced',
};

const Index = () => {
  const [step, setStep] = useState(1);
  const [input, setInput] = useState<TripInput>(defaultInput);
  const [transportOptions, setTransportOptions] = useState<TransportOption[]>([]);
  const [selectedTransport, setSelectedTransport] = useState<TransportMode | null>(null);
  const [wantsGuide, setWantsGuide] = useState(false);
  const [itinerary, setItinerary] = useState<DayItinerary[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('savedTrips') || '[]');
    } catch { return []; }
  });

  const goToStep2 = useCallback(() => {
    const opts = calculateTransportOptions(input);
    setTransportOptions(opts);
    setStep(2);
  }, [input]);

  const goToStep3 = useCallback(() => {
    const it = generateItinerary(input);
    setItinerary(it);
    setStep(3);
  }, [input]);

  const saveTrip = () => {
    if (!selectedTransport) return;
    const tCost = transportOptions.find(o => o.mode === selectedTransport)?.cost || 0;
    const budget = calculateBudget(input, tCost, wantsGuide);
    const trip: SavedTrip = {
      id: Date.now().toString(),
      date: new Date().toISOString().slice(0, 10),
      input,
      selectedTransport,
      itinerary,
      budget,
      wantsGuide,
    };
    const updated = [trip, ...savedTrips];
    setSavedTrips(updated);
    localStorage.setItem('savedTrips', JSON.stringify(updated));
  };

  const deleteTrip = (id: string) => {
    const updated = savedTrips.filter(t => t.id !== id);
    setSavedTrips(updated);
    localStorage.setItem('savedTrips', JSON.stringify(updated));
  };

  const transportCost = transportOptions.find(o => o.mode === selectedTransport)?.cost || 0;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/30 to-background" />
        <div className="relative z-10 px-4 pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 mb-3"
            >
              <Compass className="w-8 h-8 text-primary-foreground animate-float" />
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-primary-foreground">
                YatraMitra
              </h1>
            </motion.div>
            <p className="text-primary-foreground/80 text-sm sm:text-base">
              AI-Powered Travel Planner for India 🇮🇳
            </p>
          </div>
        </div>
      </div>

      {/* History Toggle */}
      <div className="max-w-3xl mx-auto px-4 mt-4 flex justify-end">
        <button
          onClick={() => setHistoryOpen(true)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground bg-card rounded-lg px-3 py-2 shadow-card border border-border"
        >
          <History className="w-4 h-4" />
          Trip History {savedTrips.length > 0 && `(${savedTrips.length})`}
        </button>
      </div>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6 pb-16">
        <StepIndicator currentStep={step} />

        {step === 1 && (
          <TripInputForm data={input} onChange={setInput} onNext={goToStep2} />
        )}

        {step === 2 && (
          <TransportOptionsView
            options={transportOptions}
            selected={selectedTransport}
            onSelect={setSelectedTransport}
            wantsGuide={wantsGuide}
            onGuideChange={setWantsGuide}
            onBack={() => setStep(1)}
            onNext={goToStep3}
          />
        )}

        {step === 3 && (
          <ItineraryView
            input={input}
            itinerary={itinerary}
            onItineraryChange={setItinerary}
            selectedTransport={selectedTransport!}
            transportCost={transportCost}
            wantsGuide={wantsGuide}
            onBack={() => setStep(2)}
            onSaveTrip={saveTrip}
          />
        )}
      </main>

      <TripHistory
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        trips={savedTrips}
        onDelete={deleteTrip}
      />
    </div>
  );
};

export default Index;
