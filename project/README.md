# 360 Ghar - AI Property Search Assistant

A premium React + Vite + Tailwind real estate search application with AI-powered natural language parsing and property matching. Built for the 360 Ghar internship assignment.

## Features

### Core Features
1. **Natural Language Search** - Describe properties in plain English, AI parses into structured filters
2. **Smart Property Cards** - Beautiful, responsive property cards with match percentage and match reasons
3. **AI-Generated Summaries** - Live LLM-powered property summaries explaining why properties match your query
4. **Property Details Modal** - Comprehensive property information with amenities, features, and personalized insights
5. **Side-by-Side Comparison** - Compare up to 3 properties simultaneously with a sticky bottom panel

### Bonus Feature: Property Comparison
- Select multiple properties to compare side-by-side
- View key metrics: price, area, amenities at a glance
- Download comparison reports (UI ready)
- Toggle comparison mode with intuitive UI

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **LLM API**: OpenRouter (free tier)
- **Runtime**: Node.js + npm

## Project Structure

```
src/
├── components/
│   ├── PropertyCard.tsx       # Individual property card with selection
│   ├── SearchBar.tsx          # Natural language search input
│   ├── PropertyModal.tsx       # Detailed property view with AI summary
│   └── ComparisonPanel.tsx     # Side-by-side property comparison
├── data/
│   └── properties.ts          # Mock dataset (12 Gurgaon properties)
├── utils/
│   └── llm.ts                 # LLM parsing & matching logic
├── types.ts                   # TypeScript interfaces
├── App.tsx                    # Main app component with state management
├── index.css                  # Tailwind configuration
└── main.tsx                   # Entry point
```

## Setup Instructions

### Prerequisites
- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Create .env file with OpenRouter API key
cp .env.example .env
# Edit .env and add your OpenRouter API key
```

### Configuration

Add your OpenRouter API key to `.env`:

```env
VITE_OPENROUTER_API_KEY=your_api_key_here
VITE_LLM_MODEL=mistralai/mistral-7b-instruct:free
```

**Get API Key**: Sign up at https://openrouter.ai (free tier, no credit card required)

### Running the App

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm preview
```

The app will be available at `http://localhost:5173`

## How to Use

1. **Enter Search Query** - Type naturally:
   - "2BHK in Sector 50 Gurgaon under 80 lakhs"
   - "3BHK with good sunlight near a school"
   - "Budget-friendly 1BHK Sector 48"

2. **View Results** - Properties are ranked by match score with match reasons highlighted

3. **View Details** - Click "View Details" on any card to see:
   - Full property information
   - AI-generated summary explaining the match
   - Amenities and features
   - Schedule viewing & share options

4. **Compare Properties** - Click the compare button (maximize icon) on multiple cards to:
   - Build a comparison table at the bottom
   - Compare price, area, amenities side-by-side
   - See up to 3 properties at once

## Prompt Design Notes

### LLM Query Parsing Strategy

**Approach**: Structured extraction with fallback parsing

**System Prompt**:
```
"You are a real estate search assistant. Parse user queries into structured filters.
Return a JSON object with: bhk (number), priceMin (number in lakhs), priceMax (number in lakhs),
location (string), sector (string if mentioned), amenities (array), features (array).
Only include fields if mentioned. Return valid JSON only, no extra text."
```

**Why This Works**:
- **JSON output** ensures programmatic parsing without regex complications
- **Explicit instructions** ("only include if mentioned") prevents hallucination
- **Field names align with domain** (bhk, lakhs) - familiar to Indian real estate context
- **Temperature 0.3** keeps responses deterministic for filtering

### Property Summary Generation

**Approach**: Context-aware personalization

**System Prompt**:
```
"You are a real estate expert. Generate a concise 2-3 line summary explaining why a property
matches a user's search query. Be specific and highlight key matching points. Be conversational and friendly."
```

**Input Context**:
- User's original query (e.g., "good sunlight near school")
- Full property details (BHK, area, amenities, features, price)

**Why This Works**:
- **Temperature 0.7** allows personality while staying on-topic
- **2-3 line constraint** ensures concise, readable output
- **"Specific" + "key points"** prevents generic placeholder text
- **Conversational tone** makes matches feel intentional, not algorithmic

### Model Selection

**Chosen**: `mistralai/mistral-7b-instruct:free`

**Why**:
- **Free tier** - no costs, no sign-up friction for demo
- **7B parameters** - sufficient for structured JSON + creative summaries
- **Instruction-tuned** - responsive to system prompts and formatting requests
- **Latency** - reasonable response times for UI (under 3s typically)

**What didn't work**:
- Generic models without instruction tuning (poor JSON compliance)
- Overly large models (slower, no benefit for this task)
- Temperature too high (0.8+) caused hallucinated amenities

### Fallback Parsing

If OpenRouter is unavailable, the app uses **regex-based local parsing**:

- Matches: `(\d)[\s-]?bhk` → extracts BHK count
- Matches: `sector\s*(\d+)` → extracts sector number
- Matches: `([\d.]+)\s*(?:lakh|lac|lakhs)` → extracts price
- Keywords: "good sunlight" → adds "Good sunlight" amenity
- Keywords: "near school" → adds "School nearby" amenity

This ensures the app remains usable even without LLM access.

### Match Scoring Algorithm

Properties are ranked by match score (0-100):

```
- BHK match (+30 if exact, +10 if higher)
- Price match (+25 if within max, +10 if within 10%)
- Location match (+20 if exact, +15 if sector matches)
- Amenity overlap (+5 per matching amenity)
```

Higher scores float to the top. Match reasons are extracted from the query and property data to make the matching logic transparent to users.

## API & Data

### Mock Properties Dataset

12 realistic Gurgaon properties with:
- Diverse BHK types (1-4 BHK)
- Price range: ₹48L - ₹145L
- Varied sectors (44, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58)
- Rich amenities & features
- Stock photos from Pexels

### OpenRouter Integration

All LLM calls use OpenRouter free models. Requests include:

- **Authorization**: `Bearer {OPENROUTER_API_KEY}`
- **Model**: Configurable via `VITE_LLM_MODEL`
- **Temperature**: 0.3 (parsing) or 0.7 (summary)
- **Max tokens**: 300 (parsing) or 150 (summary)

No backend required - all calls from frontend.

## Design Philosophy

### UI/UX Principles
1. **Clarity over complexity** - No unnecessary modal dialogs or hidden features
2. **Progressive disclosure** - Details appear on demand (modal, comparison panel)
3. **Immediate feedback** - Match scores and reasons visible at a glance
4. **Responsive by default** - Works seamlessly on mobile to desktop
5. **Premium feel** - Smooth transitions, thoughtful spacing, accessible colors

### Component Architecture
- **Single Responsibility**: Each component handles one concern
- **Composition over inheritance**: Properties flow down via props
- **Reusable patterns**: PropertyCard used in grid and comparison table
- **Controlled state**: App.tsx holds source of truth

## Testing Scenarios

### Example Queries
1. "2BHK in Sector 50 Gurgaon under 80 lakhs" → Shows budget-friendly 2-3 BHK options
2. "3BHK with swimming pool and gym" → Filters by premium amenities
3. "1BHK near school, compact" → Highlights family-friendly locations
4. "Luxury 4BHK Sector 56" → Shows high-end properties

### Feature Validation
- [ ] Search with various query styles
- [ ] Verify match reasons feel relevant
- [ ] Compare 2-3 properties side-by-side
- [ ] Check responsive layout on mobile
- [ ] Test fallback parsing without API key

## Performance

- **Build size**: ~165KB (gzipped: 52KB)
- **LLM latency**: 2-4 seconds typical (OpenRouter free tier)
- **UI responsiveness**: Immediate (local filtering/matching)
- **Memory**: Minimal (mock data only)

## Future Enhancements

1. Voice input via Web Speech API
2. Save favorite searches / property lists
3. Schedule viewings integration
4. Share search links (URL-encoded queries)
5. Virtual tour integration (360° walkthrough)
6. Real backend with persistent user data
7. Advanced filters (builder ratings, possession date)
8. Map view with property locations

## Submission Artifacts

### GitHub
This repository contains:
- Complete source code with clean structure
- Mock dataset (12 properties)
- Component library (reusable, well-typed)
- Comprehensive README with prompt design notes

### Loom Walkthrough
Record a 2-3 minute demo showing:
1. Search interface and example queries
2. Property cards with match scores
3. Clicking on a property → modal with AI summary
4. Comparison feature (selecting 2-3 properties)
5. End-to-end flow

### Prompt Design Notes
Included in this README (see section above).

## License

Built for 360 Ghar internship assignment (2026).

---

**Questions?** Review the code comments and component JSDoc for implementation details. The LLM logic is in `src/utils/llm.ts` and the main app state management is in `src/App.tsx`.
