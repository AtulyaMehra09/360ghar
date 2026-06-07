import { SearchFilters } from '../types';

const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const MODEL = import.meta.env.VITE_LLM_MODEL || 'mistralai/mistral-7b-instruct:free';

export async function parseNaturalLanguageQuery(query: string): Promise<SearchFilters> {
  if (!OPENROUTER_API_KEY) {
    return parseQueryLocally(query);
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a real estate search assistant. Parse user queries into structured filters.
Return a JSON object with: bhk (number), priceMin (number in lakhs), priceMax (number in lakhs),
location (string), sector (string if mentioned), amenities (array), features (array).
Only include fields if mentioned. Return valid JSON only, no extra text.`,
          },
          {
            role: 'user',
            content: `Parse this query: "${query}"`,
          },
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      console.warn('OpenRouter API error, falling back to local parsing');
      return parseQueryLocally(query);
    }

    const data = await response.json();
    const content = data.choices[0].message.content.trim();

    // Clean JSON response - remove markdown code blocks if present
    const jsonStr = content.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(jsonStr);

    return {
      query,
      bhk: parsed.bhk,
      priceMin: parsed.priceMin,
      priceMax: parsed.priceMax,
      location: parsed.location,
      sector: parsed.sector,
      amenities: parsed.amenities || [],
      features: parsed.features || [],
    };
  } catch (error) {
    console.error('Error parsing query with LLM:', error);
    return parseQueryLocally(query);
  }
}

function parseQueryLocally(query: string): SearchFilters {
  const filters: SearchFilters = { query };

  const bhkMatch = query.match(/(\d)[\s-]?bhk/i);
  if (bhkMatch) filters.bhk = parseInt(bhkMatch[1]);

  const priceMatch = query.match(/(?:under|below|up to|max|maximum|within|below|less than)[\s]*([\d.]+)\s*(?:lakh|lac|lakhs)/i);
  if (priceMatch) {
    filters.priceMax = parseFloat(priceMatch[1]);
  }

  const priceRangeMatch = query.match(/([\d.]+)\s*(?:to|-)?\s*([\d.]+)\s*(?:lakh|lac|lakhs)/i);
  if (priceRangeMatch) {
    filters.priceMin = parseFloat(priceRangeMatch[1]);
    filters.priceMax = parseFloat(priceRangeMatch[2]);
  }

  const sectorMatch = query.match(/sector[\s]*(\d+)/i);
  if (sectorMatch) {
    filters.sector = sectorMatch[1];
    filters.location = `Sector ${sectorMatch[1]}`;
  }

  const locationMatch = query.match(/in\s+([^,]+?)(?:\s+under|\s+gurgaon|$)/i);
  if (locationMatch && !filters.location) {
    filters.location = locationMatch[1].trim();
  }

  if (query.match(/good\s+(?:sunlight|light|natural\s+light)/i)) {
    filters.amenities = [...(filters.amenities || []), 'Good sunlight'];
  }
  if (query.match(/near\s+(?:school|education)/i)) {
    filters.amenities = [...(filters.amenities || []), 'School nearby'];
  }
  if (query.match(/swimming\s*pool|pool/i)) {
    filters.amenities = [...(filters.amenities || []), 'Swimming Pool'];
  }
  if (query.match(/gym|fitness/i)) {
    filters.amenities = [...(filters.amenities || []), 'Gym'];
  }
  if (query.match(/park|green\s*space/i)) {
    filters.amenities = [...(filters.amenities || []), 'Park'];
  }

  return filters;
}

export async function generatePropertySummary(
  propertyDescription: string,
  userQuery: string
): Promise<string> {
  if (!OPENROUTER_API_KEY) {
    return 'This property matches your search criteria perfectly.';
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a real estate expert. Generate a concise 2-3 line summary explaining why a property
matches a user's search query. Be specific and highlight key matching points. Be conversational and friendly.`,
          },
          {
            role: 'user',
            content: `User query: "${userQuery}"\n\nProperty: ${propertyDescription}\n\nExplain why this property matches.`,
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      return 'This property matches your search criteria.';
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating summary:', error);
    return 'This property matches your search criteria.';
  }
}

export function calculateMatchScore(property: any, filters: SearchFilters): number {
  let score = 0;

  if (filters.bhk && property.bhk === filters.bhk) score += 30;
  else if (filters.bhk && property.bhk > filters.bhk) score += 10;

  if (filters.priceMax) {
    if (property.price <= filters.priceMax) score += 25;
    else if (property.price <= filters.priceMax * 1.1) score += 10;
  }

  if (filters.location && property.location.includes(filters.location)) score += 20;
  if (filters.sector && property.sector === filters.sector) score += 15;

  if (filters.amenities) {
    const matchingAmenities = filters.amenities.filter(a =>
      property.amenities.some((pa: string) => pa.toLowerCase().includes(a.toLowerCase()))
    );
    score += matchingAmenities.length * 5;
  }

  return Math.min(score, 100);
}
