import React from 'react';
import { User, Clock } from 'lucide-react';

interface CarTypeProps {
  id: string;
  name: string;
  description: string;
  price: number;
  time: string;
  image: string;
  isSelected?: boolean;
  onSelect: () => void;
}

export const CarCard: React.FC<CarTypeProps> = ({
  name,
  description,
  price,
  time,
  image,
  isSelected,
  onSelect,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`
        relative flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all duration-300
        ${isSelected ? 'bg-zinc-100 border-2 border-black' : 'bg-white border-2 border-transparent hover:bg-zinc-50'}
      `}
    >
      <div className="w-20 h-20 flex-shrink-0">
        <img src={image} alt={name} className="w-full h-full object-contain" />
      </div>
      
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-zinc-900">{name}</h3>
          <span className="font-bold text-zinc-900">₹{price}</span>
        </div>
        <div className="flex items-center gap-3 mt-1 text-sm text-zinc-500 font-medium">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {time}
          </span>
          <span className="flex items-center gap-1 text-zinc-400">•</span>
          <p>{description}</p>
        </div>
      </div>

      {isSelected && (
        <div className="absolute -top-3 -right-3 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </div>
  );
};
