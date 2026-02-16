import { motion } from 'framer-motion';
import { Bike, Car, TrainFront, Plane, ExternalLink, ArrowLeft, ArrowRight, Star, Fuel, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TransportOption, TransportMode, VehicleRental } from '@/types/trip';
import { getVehicleRentals } from '@/lib/tripCalculations';

interface TransportOptionsProps {
  options: TransportOption[];
  selected: TransportMode | null;
  onSelect: (mode: TransportMode) => void;
  wantsGuide: boolean;
  onGuideChange: (val: boolean) => void;
  onBack: () => void;
  onNext: () => void;
}

const modeIcons: Record<TransportMode, React.ComponentType<any>> = {
  Bike, Car, Train: TrainFront, Flight: Plane,
};

const TransportOptionsView = ({ options, selected, onSelect, wantsGuide, onGuideChange, onBack, onNext }: TransportOptionsProps) => {
  const rentals: VehicleRental[] = selected ? getVehicleRentals(selected) : [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {options.map((opt, i) => {
          const Icon = modeIcons[opt.mode];
          const isSelected = selected === opt.mode;
          return (
            <motion.button
              key={opt.mode}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onSelect(opt.mode)}
              className={`relative rounded-xl p-5 text-left transition-all border-2 ${
                isSelected
                  ? 'border-primary bg-sky-light shadow-elevated'
                  : 'border-border bg-card hover:border-primary/30 shadow-card'
              }`}
            >
              {opt.recommended && (
                <span className="absolute -top-2 right-3 gradient-green text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Star className="w-3 h-3" /> Recommended
                </span>
              )}
              <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${isSelected ? 'gradient-sky text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-bold text-base">{opt.mode}</h3>
                  <div className="flex items-center gap-4 mt-1 text-sm">
                    <span className="font-semibold text-primary">₹{opt.cost.toLocaleString('en-IN')}</span>
                    <span className="text-muted-foreground">{opt.time}h</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{opt.explanation}</p>
                  <a
                    href={opt.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="text-xs text-primary hover:underline mt-1 inline-flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> View Route <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Vehicle Rental */}
      {selected && rentals.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-card rounded-xl p-5 shadow-card border border-border"
        >
          <h3 className="font-heading font-bold text-base mb-3 flex items-center gap-2">
            <Fuel className="w-4 h-4 text-secondary" /> Local Vehicle Options
          </h3>
          <div className="space-y-2">
            {rentals.map((r, i) => (
              <div key={i} className="flex items-center justify-between bg-muted rounded-lg p-3 text-sm">
                <div>
                  <span className="font-semibold">{r.type}</span>
                  <span className="text-muted-foreground ml-2">({r.provider})</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold text-primary">₹{r.costPerDay}/day</span>
                  {r.fuelEstimate && <span className="text-xs text-muted-foreground ml-2">+₹{r.fuelEstimate} fuel</span>}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Guide */}
      <div className="bg-card rounded-xl p-5 shadow-card border border-border">
        <h3 className="font-heading font-bold text-base mb-3">🧭 Want a local guide?</h3>
        <div className="flex gap-3">
          <button
            onClick={() => onGuideChange(true)}
            className={`flex-1 rounded-lg p-3 text-sm font-medium border transition-all ${
              wantsGuide ? 'border-secondary bg-green-light' : 'border-border bg-muted hover:border-secondary/40'
            }`}
          >
            Yes, add guide (₹500–₹1200/day)
          </button>
          <button
            onClick={() => onGuideChange(false)}
            className={`flex-1 rounded-lg p-3 text-sm font-medium border transition-all ${
              !wantsGuide ? 'border-primary bg-sky-light' : 'border-border bg-muted hover:border-primary/40'
            }`}
          >
            No, thanks
          </button>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={onBack} variant="outline" className="flex-1 h-12">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <Button
          onClick={onNext}
          disabled={!selected}
          className="flex-1 gradient-sky text-primary-foreground h-12 font-semibold shadow-elevated hover:opacity-90"
        >
          Generate Itinerary <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </motion.div>
  );
};

export default TransportOptionsView;
