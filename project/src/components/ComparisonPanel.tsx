import React from 'react';
import { X } from 'lucide-react';
import { Property } from '../types';

interface ComparisonPanelProps {
  properties: Property[];
  onRemove: (propertyId: string) => void;
  isOpen: boolean;
}

export const ComparisonPanel: React.FC<ComparisonPanelProps> = ({
  properties,
  onRemove,
  isOpen,
}) => {
  if (!isOpen || properties.length === 0) return null;

  const priceDisplay = (price: number) =>
    price < 100 ? `₹${price}L` : `₹${(price / 100).toFixed(2)}Cr`;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-teal-600 shadow-lg z-40 max-h-[40vh] overflow-y-auto">
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-900">
            Comparing {properties.length} Properties
          </h3>
          <button
            onClick={() => properties.forEach(p => onRemove(p.id))}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={24} />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left py-2 px-2 font-semibold text-gray-900 bg-gray-50">Property</th>
                {properties.map(prop => (
                  <th
                    key={prop.id}
                    className="text-left py-2 px-3 font-semibold text-gray-900 bg-gray-50 relative"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-teal-600">{prop.bhk} BHK</p>
                        <p className="text-gray-600">{prop.location}</p>
                      </div>
                      <button
                        onClick={() => onRemove(prop.id)}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-200">
                <td className="py-3 px-2 font-medium text-gray-700">Price</td>
                {properties.map(prop => (
                  <td key={prop.id} className="py-3 px-3 text-teal-600 font-bold">
                    {priceDisplay(prop.price)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-200">
                <td className="py-3 px-2 font-medium text-gray-700">Area</td>
                {properties.map(prop => (
                  <td key={prop.id} className="py-3 px-3">
                    {prop.area.toLocaleString()} sq ft
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-200">
                <td className="py-3 px-2 font-medium text-gray-700">Amenities</td>
                {properties.map(prop => (
                  <td key={prop.id} className="py-3 px-3">
                    <div className="flex flex-wrap gap-1">
                      {prop.amenities.slice(0, 3).map((a, i) => (
                        <span key={i} className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded">
                          {a}
                        </span>
                      ))}
                      {prop.amenities.length > 3 && (
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                          +{prop.amenities.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="bg-gray-50">
                <td colSpan={properties.length + 1} className="py-3 px-2">
                  <button className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 px-4 rounded-lg font-medium transition-colors">
                    Download Comparison Report
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
