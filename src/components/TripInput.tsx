import { motion } from 'framer-motion';
import { MapPin, Navigation, Calendar, Users, Compass, Wallet, Sliders, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TripInput as TripInputType, TripType, BudgetLevel, ComfortMode } from '@/types/trip';

interface TripInputProps {
  data: TripInputType;
  onChange: (data: TripInputType) => void;
  onNext: () => void;
}

const tripTypes: TripType[] = ['Family', 'Friends', 'Solo', 'Couple', 'Adventure', 'Spiritual'];
const tripTypeEmojis: Record<TripType, string> = {
  Family: '👨‍👩‍👧‍👦', Friends: '👯', Solo: '🧍', Couple: '💑', Adventure: '🏔️', Spiritual: '🕉️',
};
const budgetLevels: BudgetLevel[] = ['Low', 'Medium', 'Premium'];
const budgetEmojis: Record<BudgetLevel, string> = { Low: '💰', Medium: '💰💰', Premium: '💰💰💰' };
const comfortModes: { value: ComfortMode; label: string; emoji: string }[] = [
  { value: 'Cheapest', label: 'Cheapest', emoji: '🏷️' },
  { value: 'Balanced', label: 'Balanced', emoji: '⚖️' },
  { value: 'Comfort', label: 'Best Comfort', emoji: '✨' },
];

const TripInputForm = ({ data, onChange, onNext }: TripInputProps) => {
  const update = (partial: Partial<TripInputType>) => onChange({ ...data, ...partial });
  const canProceed = data.source.trim() && data.destination.trim() && data.days > 0 && data.travelers > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Source & Destination */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <Navigation className="w-4 h-4 text-primary" /> From
          </Label>
          <Input
            placeholder="e.g. Delhi"
            value={data.source}
            onChange={e => update({ source: e.target.value })}
            className="bg-card shadow-card"
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <MapPin className="w-4 h-4 text-secondary" /> Destination
          </Label>
          <Input
            placeholder="e.g. Goa, Manali, Jaipur"
            value={data.destination}
            onChange={e => update({ destination: e.target.value })}
            className="bg-card shadow-card"
          />
        </div>
      </div>

      {/* Days & Travelers */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <Calendar className="w-4 h-4 text-primary" /> Days
          </Label>
          <Input
            type="number"
            min={1}
            max={30}
            value={data.days || ''}
            onChange={e => update({ days: parseInt(e.target.value) || 0 })}
            className="bg-card shadow-card"
          />
        </div>
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-sm font-semibold">
            <Users className="w-4 h-4 text-primary" /> Travelers
          </Label>
          <Input
            type="number"
            min={1}
            max={20}
            value={data.travelers || ''}
            onChange={e => update({ travelers: parseInt(e.target.value) || 0 })}
            className="bg-card shadow-card"
          />
        </div>
      </div>

      {/* Trip Type */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Compass className="w-4 h-4 text-primary" /> Trip Type
        </Label>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {tripTypes.map(t => (
            <button
              key={t}
              onClick={() => update({ tripType: t })}
              className={`rounded-lg p-3 text-center text-sm font-medium transition-all border ${
                data.tripType === t
                  ? 'border-primary bg-sky-light shadow-card'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <span className="text-lg block">{tripTypeEmojis[t]}</span>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Budget Level */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Wallet className="w-4 h-4 text-primary" /> Budget
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {budgetLevels.map(b => (
            <button
              key={b}
              onClick={() => update({ budgetLevel: b })}
              className={`rounded-lg p-3 text-center text-sm font-medium transition-all border ${
                data.budgetLevel === b
                  ? 'border-secondary bg-green-light shadow-card'
                  : 'border-border bg-card hover:border-secondary/40'
              }`}
            >
              <span className="text-lg block">{budgetEmojis[b]}</span>
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Comfort Mode */}
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-sm font-semibold">
          <Sliders className="w-4 h-4 text-primary" /> Comfort Priority
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {comfortModes.map(m => (
            <button
              key={m.value}
              onClick={() => update({ comfortMode: m.value })}
              className={`rounded-lg p-3 text-center text-sm font-medium transition-all border ${
                data.comfortMode === m.value
                  ? 'border-primary bg-sky-light shadow-card'
                  : 'border-border bg-card hover:border-primary/40'
              }`}
            >
              <span className="text-lg block">{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <Button
        onClick={onNext}
        disabled={!canProceed}
        className="w-full gradient-sky text-primary-foreground h-12 text-base font-semibold shadow-elevated hover:opacity-90 transition-opacity"
      >
        Show Transport Options <ArrowRight className="w-5 h-5 ml-2" />
      </Button>
    </motion.div>
  );
};

export default TripInputForm;
