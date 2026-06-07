import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading = false }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  const examples = [
    '2BHK in Sector 50 under 80 lakhs',
    '3BHK with good sunlight near school',
    'Budget-friendly 1BHK in Sector 48',
    '4BHK luxury apartment Sector 56',
  ];

  const handleExampleClick = (example: string) => {
    setQuery(example);
    onSearch(example);
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative mb-6">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="E.g., 2BHK in Sector 50, under 80 lakhs, good sunlight..."
            className="w-full px-4 py-4 pr-12 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all text-gray-800 placeholder-gray-400"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-teal-600 hover:text-teal-700 disabled:opacity-50 transition-colors"
          >
            {isLoading ? (
              <Loader2 size={24} className="animate-spin" />
            ) : (
              <Search size={24} />
            )}
          </button>
        </div>
      </form>

      {/* Example Queries */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600 mb-3 font-medium">Try these searches:</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {examples.map((example, idx) => (
            <button
              key={idx}
              onClick={() => handleExampleClick(example)}
              disabled={isLoading}
              className="text-left text-sm text-teal-600 hover:text-teal-700 hover:bg-teal-50 px-3 py-2 rounded transition-colors disabled:opacity-50"
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
