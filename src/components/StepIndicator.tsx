import { motion } from 'framer-motion';
import { MapPin, Car, CalendarDays } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
}

const steps = [
  { label: 'Trip Details', icon: MapPin },
  { label: 'Transport', icon: Car },
  { label: 'Itinerary & Budget', icon: CalendarDays },
];

const StepIndicator = ({ currentStep }: StepIndicatorProps) => {
  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 mb-8">
      {steps.map((step, i) => {
        const Icon = step.icon;
        const isActive = i + 1 === currentStep;
        const isDone = i + 1 < currentStep;
        return (
          <div key={i} className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-center gap-1">
              <motion.div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'gradient-sky text-primary-foreground shadow-glow' :
                  isDone ? 'bg-secondary text-secondary-foreground' :
                  'bg-muted text-muted-foreground'
                }`}
                animate={isActive ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Icon className="w-5 h-5" />
              </motion.div>
              <span className={`text-xs font-medium ${isActive ? 'text-primary' : isDone ? 'text-secondary' : 'text-muted-foreground'}`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-8 sm:w-16 h-0.5 rounded-full mt-[-18px] ${isDone ? 'bg-secondary' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default StepIndicator;
