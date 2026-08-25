import React from 'react';
import { MapPin, Navigation, ArrowUpDown } from 'lucide-react';

interface LocationSelectorProps {
  from: string;
  to: string;
  onFromChange: (val: string) => void;
  onToChange: (val: string) => void;
  onSwap: () => void;
}

export const LocationSelector: React.FC<LocationSelectorProps> = ({
  from,
  to,
  onFromChange,
  onToChange,
  onSwap,
}) => {
  return (
    <div className="relative w-full bg-white rounded-3xl p-6 shadow-xl shadow-zinc-200/50 border border-zinc-100">
      <div className="flex flex-col gap-4">
        {/* From Location */}
        <div className="flex items-center gap-4 group">
          <div className="flex flex-col items-center gap-1">
            <div className="w-3 h-3 rounded-full border-2 border-zinc-900 group-focus-within:bg-zinc-900 transition-colors" />
            <div className="w-0.5 h-10 bg-zinc-200" />
          </div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Where from?"
              value={from}
              onChange={(e) => onFromChange(e.target.value)}
              className="w-full bg-zinc-50 px-4 py-3 rounded-xl border-none focus:ring-2 focus:ring-black transition-all placeholder:text-zinc-400"
            />
          </div>
        </div>

        {/* Swap Button */}
        <button
          onClick={onSwap}
          className="absolute right-10 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full border border-zinc-100 shadow-md hover:bg-zinc-50 active:scale-90 transition-all z-10"
        >
          <ArrowUpDown className="w-4 h-4 text-zinc-600" />
        </button>

        {/* To Location */}
        <div className="flex items-center gap-4 group">
          <div className="flex flex-col items-center">
            <MapPin className="w-4 h-4 text-zinc-900" />
          </div>
          <div className="flex-1">
            <input
              type="text"
              placeholder="Where to?"
              value={to}
              onChange={(e) => onToChange(e.target.value)}
              className="w-full bg-zinc-50 px-4 py-3 rounded-xl border-none focus:ring-2 focus:ring-black transition-all placeholder:text-zinc-400"
            />
          </div>
        </div>
      </div>
      
      {/* Quick Suggestions */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['Home', 'Work', 'Airport', 'Mall'].map((place) => (
          <button
            key={place}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-50 hover:bg-zinc-100 rounded-full text-sm font-medium text-zinc-600 transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3 h-3" />
            {place}
          </button>
        ))}
      </div>
    </div>
  );
};
