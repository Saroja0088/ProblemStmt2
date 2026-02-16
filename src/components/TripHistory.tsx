import { motion, AnimatePresence } from 'framer-motion';
import { History, Trash2, Download, X, MapPin, Calendar, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SavedTrip } from '@/types/trip';

interface TripHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  trips: SavedTrip[];
  onDelete: (id: string) => void;
}

const TripHistory = ({ isOpen, onClose, trips, onDelete }: TripHistoryProps) => {
  const downloadTrip = (trip: SavedTrip) => {
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trip-${trip.input.destination}-${trip.date}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/50 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-border z-50 overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-heading font-bold text-xl flex items-center gap-2">
                  <History className="w-5 h-5 text-primary" /> Trip History
                </h2>
                <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {trips.length === 0 ? (
                <p className="text-muted-foreground text-center py-12">No saved trips yet</p>
              ) : (
                <div className="space-y-3">
                  {trips.map(trip => (
                    <div key={trip.id} className="bg-card rounded-xl p-4 shadow-card border border-border">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-heading font-bold flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-primary" />
                            {trip.input.source} → {trip.input.destination}
                          </h3>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{trip.date}</span>
                            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{trip.input.travelers}</span>
                            <span>₹{trip.budget.total.toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => downloadTrip(trip)} className="p-1.5 rounded-md hover:bg-muted">
                            <Download className="w-4 h-4 text-muted-foreground" />
                          </button>
                          <button onClick={() => onDelete(trip.id)} className="p-1.5 rounded-md hover:bg-muted">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default TripHistory;
