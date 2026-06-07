import React, { useEffect, useState } from 'react';
import { X, Loader2, MapPin, Maximize2 } from 'lucide-react';
import { Property } from '../types';
import { generatePropertySummary } from '../utils/llm';

interface PropertyModalProps {
  property: Property | null;
  isOpen: boolean;
  onClose: () => void;
  userQuery?: string;
}

export const PropertyModal: React.FC<PropertyModalProps> = ({
  property,
  isOpen,
  onClose,
  userQuery = '',
}) => {
  const [summary, setSummary] = useState('');
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  useEffect(() => {
    if (isOpen && property && userQuery) {
      setIsLoadingSummary(true);
      setSummary('');

      const propertyDesc = `${property.bhk} BHK, ${property.area} sq ft in ${property.location}, ₹${property.price} Lakhs,
Amenities: ${property.amenities.join(', ')}, Features: ${property.features.join(', ')}`;

      generatePropertySummary(propertyDesc, userQuery).then((summary) => {
        setSummary(summary);
        setIsLoadingSummary(false);
      });
    }
  }, [isOpen, property, userQuery]);

  if (!isOpen || !property) return null;

  const priceInCrore = (property.price / 100).toFixed(2);
  const priceDisplay = property.price < 100
    ? `₹${property.price} Lakhs`
    : `₹${priceInCrore} Crore`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            {property.bhk} BHK in {property.location}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Image */}
          <div className="w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
            <img
              src={property.image}
              alt={`${property.bhk}BHK in ${property.location}`}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23E5E7EB" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239CA3AF" font-size="24"%3E360° Walkthrough%3C/text%3E%3C/svg%3E';
              }}
            />
          </div>

          {/* Price and Basic Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-teal-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm mb-1">Price</p>
              <p className="text-2xl font-bold text-teal-600">{priceDisplay}</p>
            </div>
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm mb-1">Area</p>
              <p className="text-2xl font-bold text-blue-600">{property.area.toLocaleString()} sq ft</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm mb-1">Location</p>
              <p className="text-lg font-bold text-purple-600 flex items-center gap-2">
                <MapPin size={18} />
                Sector {property.sector}
              </p>
            </div>
          </div>

          {/* AI Summary */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
            <h3 className="font-semibold text-amber-900 mb-2 flex items-center gap-2">
              <span className="text-lg">✨</span>
              Why This Matches Your Search
            </h3>
            {isLoadingSummary ? (
              <div className="flex items-center gap-2 text-amber-700">
                <Loader2 size={16} className="animate-spin" />
                <span>Analyzing property...</span>
              </div>
            ) : (
              <p className="text-amber-900 leading-relaxed">{summary}</p>
            )}
          </div>

          {/* Amenities */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Amenities</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {property.amenities.map((amenity, idx) => (
                <div
                  key={idx}
                  className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded-md text-sm font-medium"
                >
                  {amenity}
                </div>
              ))}
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Features</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {property.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="bg-indigo-50 border border-indigo-200 text-indigo-700 px-3 py-2 rounded-md text-sm"
                >
                  {feature}
                </div>
              ))}
            </div>
          </div>

          {/* Match Reason */}
          {property.matchReason && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <p className="text-gray-700">{property.matchReason}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-3 px-4 rounded-lg font-medium transition-colors">
              Schedule Viewing
            </button>
            <button className="flex-1 border-2 border-teal-600 text-teal-600 hover:bg-teal-50 py-3 px-4 rounded-lg font-medium transition-colors">
              Share Property
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
