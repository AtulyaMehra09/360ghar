import React from 'react';
import { MapPin, Maximize2, AlertCircle } from 'lucide-react';
import { Property } from '../types';

interface PropertyCardProps {
  property: Property;
  onSelect: (property: Property) => void;
  onCompare?: (property: Property) => void;
  isSelected?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSelect,
  onCompare,
  isSelected = false,
}) => {
  const priceInCrore = (property.price / 100).toFixed(2);
  const priceDisplay = property.price < 100
    ? `₹${property.price} L`
    : `₹${priceInCrore} Cr`;

  return (
    <div
      className={`group bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer
        ${isSelected ? 'ring-2 ring-teal-500' : ''}`}
      onClick={() => onSelect(property)}
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={property.image}
          alt={`${property.bhk}BHK in ${property.location}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23E5E7EB" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%239CA3AF" font-size="24"%3E360° View%3C/text%3E%3C/svg%3E';
          }}
        />
        <div className="absolute top-3 right-3 bg-teal-600 text-white px-3 py-1 rounded-full text-sm font-medium">
          {property.matchScore ? `${property.matchScore}% match` : '360° View'}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* BHK and Area */}
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-900">
            {property.bhk} BHK
          </h3>
          <span className="text-sm text-gray-500">{property.area.toLocaleString()} sq ft</span>
        </div>

        {/* Location */}
        <div className="flex items-center gap-1 mb-3 text-gray-600">
          <MapPin size={16} className="text-teal-600 flex-shrink-0" />
          <span className="text-sm">{property.location}</span>
        </div>

        {/* Price */}
        <div className="mb-3 pb-3 border-b border-gray-100">
          <p className="text-xl font-bold text-gray-900">{priceDisplay}</p>
        </div>

        {/* Match Reason Badge */}
        {property.matchReason && (
          <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded-md">
            <p className="text-xs text-amber-900 leading-relaxed">
              {property.matchReason}
            </p>
          </div>
        )}

        {/* Amenities Preview */}
        <div className="mb-3 flex flex-wrap gap-1">
          {property.amenities.slice(0, 2).map((amenity, idx) => (
            <span
              key={idx}
              className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
            >
              {amenity}
            </span>
          ))}
          {property.amenities.length > 2 && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              +{property.amenities.length - 2} more
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(property);
            }}
            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2 px-3 rounded-md text-sm font-medium transition-colors"
          >
            View Details
          </button>
          {onCompare && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCompare(property);
              }}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isSelected
                  ? 'bg-teal-100 text-teal-600 border border-teal-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
              }`}
              title={isSelected ? 'Remove from comparison' : 'Add to comparison'}
            >
              <Maximize2 size={18} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
