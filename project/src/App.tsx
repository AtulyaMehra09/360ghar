import React, { useState, useEffect, useCallback } from 'react';
import { Building2, Loader2, Search } from 'lucide-react';
import { SearchBar } from './components/SearchBar';
import { PropertyCard } from './components/PropertyCard';
import { PropertyModal } from './components/PropertyModal';
import { ComparisonPanel } from './components/ComparisonPanel';
import { mockProperties } from './data/properties';
import { parseNaturalLanguageQuery, calculateMatchScore } from './utils/llm';
import { Property, SearchFilters } from './types';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);  // empty — no auto-show
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [comparisonProperties, setComparisonProperties] = useState<Property[]>([]);
  const [hasSearched, setHasSearched] = useState(false);  // tracks first search

  const handleSearch = useCallback(async (query: string) => {
    setIsSearching(true);
    setSearchQuery(query);
    setHasSearched(true);

    // Sync query to URL without a page reload
    const params = new URLSearchParams(window.location.search);
    params.set('q', query);
    window.history.replaceState(null, '', `?${params.toString()}`);

    try {
      const parsedFilters = await parseNaturalLanguageQuery(query);
      setFilters(parsedFilters);

      let results = mockProperties;

      if (parsedFilters.bhk) {
        results = results.filter(p => p.bhk >= parsedFilters.bhk!);
      }

      if (parsedFilters.priceMax) {
        results = results.filter(p => p.price <= parsedFilters.priceMax!);
      }

      if (parsedFilters.priceMin) {
        results = results.filter(p => p.price >= parsedFilters.priceMin!);
      }

      if (parsedFilters.sector) {
        results = results.filter(p => p.sector === parsedFilters.sector);
      } else if (parsedFilters.location) {
        results = results.filter(p =>
          p.location.toLowerCase().includes(parsedFilters.location!.toLowerCase())
        );
      }

      // Sort by amenity overlap
      if (parsedFilters.amenities && parsedFilters.amenities.length > 0) {
        results = results.sort((a, b) => {
          const scoreA = parsedFilters.amenities!.filter(amt =>
            a.amenities.some(am => am.toLowerCase().includes(amt.toLowerCase()))
          ).length;
          const scoreB = parsedFilters.amenities!.filter(amt =>
            b.amenities.some(am => am.toLowerCase().includes(amt.toLowerCase()))
          ).length;
          return scoreB - scoreA;
        });
      }

      // Sort by features overlap (secondary pass — applies on top of amenities sort)
      if (parsedFilters.features && parsedFilters.features.length > 0) {
        results = results.sort((a, b) => {
          const scoreA = parsedFilters.features!.filter(f =>
            a.features.some(pf => pf.toLowerCase().includes(f.toLowerCase()))
          ).length;
          const scoreB = parsedFilters.features!.filter(f =>
            b.features.some(pf => pf.toLowerCase().includes(f.toLowerCase()))
          ).length;
          return scoreB - scoreA;
        });
      }

      // Calculate match scores and build match reason strings
      const resultsWithScores = results.map(prop => {
        const matchScore = calculateMatchScore(prop, parsedFilters);
        const reasons: string[] = [];

        if (parsedFilters.bhk && prop.bhk >= parsedFilters.bhk) {
          reasons.push(`${prop.bhk} BHK`);
        }
        if (parsedFilters.priceMax && prop.price <= parsedFilters.priceMax) {
          reasons.push(`Within budget (${prop.price}L)`);
        }
        if (parsedFilters.amenities && parsedFilters.amenities.length > 0) {
          const matched = parsedFilters.amenities.filter(amt =>
            prop.amenities.some(am => am.toLowerCase().includes(amt.toLowerCase()))
          );
          if (matched.length > 0) reasons.push(matched.slice(0, 2).join(' • '));
        }
        // Include matched features in the reason badge
        if (parsedFilters.features && parsedFilters.features.length > 0) {
          const matched = parsedFilters.features.filter(f =>
            prop.features.some(pf => pf.toLowerCase().includes(f.toLowerCase()))
          );
          if (matched.length > 0) reasons.push(matched.slice(0, 2).join(' • '));
        }

        return {
          ...prop,
          matchScore,
          matchReason: reasons.join(' • '),
        };
      });

      // Final sort by overall match score
      resultsWithScores.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));

      setFilteredProperties(resultsWithScores);
    } catch (error) {
      console.error('Search error:', error);
      setFilteredProperties(mockProperties);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // On mount: restore search from URL ?q=
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) {
      handleSearch(q);
    }
  }, [handleSearch]);

  const handleSelectProperty = (property: Property) => {
    setSelectedProperty(property);
    setIsModalOpen(true);
  };

  const handleCompareProperty = (property: Property) => {
    setComparisonProperties(prev => {
      const isSelected = prev.some(p => p.id === property.id);
      if (isSelected) return prev.filter(p => p.id !== property.id);
      if (prev.length < 3) return [...prev, property];
      return prev;
    });
  };

  const handleRemoveFromComparison = (propertyId: string) => {
    setComparisonProperties(prev => prev.filter(p => p.id !== propertyId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-teal-600 rounded-lg">
              <Building2 className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">360 Ghar</h1>
              <p className="text-sm text-gray-600">AI-Powered Property Search</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Search Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <SearchBar onSearch={handleSearch} isLoading={isSearching} />
        </div>

        {/* Results Header — only shown after first search */}
        {hasSearched && searchQuery && (
          <div className="mb-6">
            <p className="text-gray-600">
              {isSearching ? (
                <span className="flex items-center gap-2">
                  <Loader2 size={20} className="animate-spin text-teal-600" />
                  <span>Searching properties...</span>
                </span>
              ) : (
                <span>
                  Found <span className="font-bold text-teal-600">{filteredProperties.length}</span> matching properties
                  {comparisonProperties.length > 0 && (
                    <span className="ml-4">
                      • <span className="font-bold text-purple-600">{comparisonProperties.length}</span> in comparison
                    </span>
                  )}
                </span>
              )}
            </p>
          </div>
        )}

        {/* Properties Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${
          comparisonProperties.length > 0 ? 'mb-80' : 'mb-8'
        }`}>
          {/* Case 1: has results */}
          {filteredProperties.length > 0 ? (
            filteredProperties.map(property => (
              <PropertyCard
                key={property.id}
                property={property}
                onSelect={handleSelectProperty}
                onCompare={handleCompareProperty}
                isSelected={comparisonProperties.some(p => p.id === property.id)}
              />
            ))
          ) : isSearching ? null /* spinner shown in results header */ : !hasSearched ? (
            /* Case 2: onboarding — no search yet */
            <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mb-6">
                <Search size={36} className="text-teal-500" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Find your perfect home</h2>
              <p className="text-gray-500 text-sm max-w-sm">
                Describe what you're looking for — BHK, budget, location, or features. Our AI will match the best properties for you.
              </p>
              <p className="text-gray-400 text-xs mt-3">
                Try: <span className="italic">"2BHK in Sector 50 under 80 lakhs with balcony"</span>
              </p>
            </div>
          ) : (
            /* Case 3: searched but no results */
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">No properties found matching your criteria.</p>
              <p className="text-gray-400 text-sm mt-2">Try adjusting your search — broader location, higher budget, or fewer filters.</p>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <PropertyModal
        property={selectedProperty}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userQuery={searchQuery}
      />

      <ComparisonPanel
        properties={comparisonProperties}
        onRemove={handleRemoveFromComparison}
        isOpen={comparisonProperties.length > 0}
      />
    </div>
  );
}

export default App;
