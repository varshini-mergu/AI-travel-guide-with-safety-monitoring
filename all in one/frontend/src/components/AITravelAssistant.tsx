import React, { useState, useRef } from 'react';
import { Search, Loader2, MapPin, Hotel, Utensils, Star, Calendar, DollarSign, Compass, Shield, Lightbulb, ChevronDown, ChevronUp, Clock, ShoppingBag, Plane, Users, Sparkles, Sun, Coffee, Save, ExternalLink, Globe } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

interface Destination {
    place: string;
    country: string;
    category: string;
    rating: number;
}

interface HotelType {
    hotel_name: string;
    city: string;
    price_per_night: number;
    rating: number;
}

interface Restaurant {
    restaurant_name: string;
    city: string;
    cuisine_type: string;
    rating: number;
}

interface AIResponse {
    destinations: Destination[];
    hotels: HotelType[];
    restaurants: Restaurant[];
}

interface DayActivity {
    time: string;
    activity: string;
    place: string;
    cost: string;
    tip: string;
}

interface DayPlan {
    day: number;
    theme: string;
    activities: DayActivity[];
    meals: { breakfast: string; lunch: string; dinner: string };
    accommodation: string;
    transport: string;
    dailyBudget: { min: number; max: number };
}

interface Itinerary {
    title: string;
    summary: string;
    totalBudget: { min: number; max: number; currency: string };
    bestTimeToVisit: string;
    packingTips: string[];
    culturalTips: string[];
    safetyTips: string[];
    days: DayPlan[];
}

interface BudgetEstimate {
    breakdown: {
        accommodation: { perNight: number; total: number };
        food: { perDay: number; total: number };
        transport: { perDay: number; total: number };
        activities: { perDay: number; total: number };
        shopping: { estimated: number };
        miscellaneous: { estimated: number };
    };
    grandTotal: { min: number; max: number; currency: string };
    savingTips: string[];
}

interface TravelTips {
    destination: string;
    bestTimeToVisit: string;
    avgDailyBudget: { budget: string; mid: string; luxury: string };
    topAttractions: string[];
    localFood: string[];
    safetyRating: string;
    safetyTips: string[];
    packingEssentials: string[];
    localTransport: string[];
    culturalDosAndDonts: { do: string[]; dont: string[] };
    nearbyPlaces: string[];
    funFact: string;
}

const PLACE_IMAGES: Record<string, string> = {
    'Goa': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
    'Manali': 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80',
    'Kerala': 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80',
    'Delhi': 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=800&q=80',
    'Mumbai': 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=800&q=80',
    'Jaipur': 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80',
    'Shimla': 'https://images.unsplash.com/photo-1562670225-acc08091f09c?auto=format&fit=crop&w=800&q=80',
    'Ladakh': 'https://images.unsplash.com/photo-1581791534721-e599df4417f7?auto=format&fit=crop&w=800&q=80',
    'Leh': 'https://images.unsplash.com/photo-1544735716-e42103328e75?auto=format&fit=crop&w=800&q=80',
    'Agra': 'https://images.unsplash.com/photo-1548013146-72479768b921?auto=format&fit=crop&w=800&q=80',
    'Varanasi': 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80',
    'Munnar': 'https://images.unsplash.com/photo-1590490359854-dfba19688d70?auto=format&fit=crop&w=800&q=80',
    'Hampi': 'https://images.unsplash.com/photo-1600100395420-40aa0c365313?auto=format&fit=crop&w=800&q=80',
    'Pondicherry': 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
    'Rishikesh': 'https://images.unsplash.com/photo-1600699618729-46d0a2e84821?auto=format&fit=crop&w=800&q=80',
    'Udaipur': 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80'
};

const AITravelAssistant: React.FC = () => {
    const { user, token } = useAuth();
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<AIResponse | null>(null);
    const [activeTab, setActiveTab] = useState<'recommendations' | 'itinerary' | 'budget' | 'tips'>('recommendations');
    const resultsRef = useRef<HTMLDivElement>(null);

    // Itinerary state
    const [itinerary, setItinerary] = useState<Itinerary | null>(null);
    const [itineraryLoading, setItineraryLoading] = useState(false);
    const [itDays, setItDays] = useState(3);
    const [itDestination, setItDestination] = useState('');
    const [itBudget, setItBudget] = useState('Medium');
    const [itStyle, setItStyle] = useState('Mixed');
    const [itInterests, setItInterests] = useState('');
    const [itLanguage, setItLanguage] = useState('English');
    const [expandedDay, setExpandedDay] = useState<number | null>(0);
    const [isSaving, setIsSaving] = useState(false);

    // Budget state
    const [budgetEstimate, setBudgetEstimate] = useState<BudgetEstimate | null>(null);
    const [budgetLoading, setBudgetLoading] = useState(false);
    const [budgetDest, setBudgetDest] = useState('');
    const [budgetDays, setBudgetDays] = useState(3);
    const [budgetTravelers, setBudgetTravelers] = useState(2);
    const [budgetLevel, setBudgetLevel] = useState('Medium');

    // Tips state
    const [travelTips, setTravelTips] = useState<TravelTips | null>(null);
    const [tipsLoading, setTipsLoading] = useState(false);
    const [tipsDest, setTipsDest] = useState('');

    const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

    const getImageUrl = (place: string, category: string, index: number) => {
        const normalizedPlace = Object.keys(PLACE_IMAGES).find(p => place.toLowerCase().includes(p.toLowerCase()));
        if (normalizedPlace) return PLACE_IMAGES[normalizedPlace];
        if (category.toLowerCase().includes('beach'))
            return `https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80&sig=${index}`;
        if (category.toLowerCase().includes('mountain'))
            return `https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80&sig=${index}`;
        if (category.toLowerCase().includes('adventure'))
            return `https://images.unsplash.com/photo-1533240332313-0db36245e4a2?auto=format&fit=crop&w=800&q=80&sig=${index}`;
        if (category.toLowerCase().includes('historical') || category.toLowerCase().includes('culture'))
            return `https://images.unsplash.com/photo-1548013146-72479768b921?auto=format&fit=crop&w=800&q=80&sig=${index}`;
        return `https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80&sig=${place}-${index}`;
    };

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!query.trim()) return;
        setLoading(true);
        setResults(null);
        try {
            const response = await axios.get(`${baseUrl}/api/ai/recommend?query=${encodeURIComponent(query)}`);
            setResults(response.data);
            setActiveTab('recommendations');
            setTimeout(() => { resultsRef.current?.scrollIntoView({ behavior: 'smooth' }); }, 100);
        } catch (error) {
            console.error('AI search failed:', error);
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                console.error('Server response:', error.response.data);
                alert(`Failed to get AI recommendations: ${error.response.data.error || 'Server error'}. Please try again.`);
            } else if (error.request) {
                // The request was made but no response was received
                console.error('No response received:', error.request);
                alert('Failed to connect to the server. Please check if the backend is running and try again.');
            } else {
                // Something happened in setting up the request that triggered an Error
                console.error('Request setup error:', error.message);
                alert('Failed to get AI recommendations. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateItinerary = async () => {
        if (!itDestination.trim()) return;
        setItineraryLoading(true);
        setItinerary(null);
        try {
            const response = await axios.post(`${baseUrl}/api/ai/itinerary`, {
                destination: itDestination,
                days: itDays,
                budget: itBudget,
                travelStyle: itStyle,
                interests: itInterests,
                language: itLanguage
            });
            setItinerary(response.data);
            setExpandedDay(0);
        } catch (error) {
            console.error('Itinerary failed:', error);
            alert('Failed to generate itinerary. Please try again.');
        } finally {
            setItineraryLoading(false);
        }
    };

    const handleSavePlan = async () => {
        if (!user || !itinerary) {
            alert('Please sign in to save your trip plan.');
            return;
        }

        setIsSaving(true);
        try {
            // Calculate start and end dates (default to next week)
            const startDate = new Date();
            startDate.setDate(startDate.getDate() + 7);
            const endDate = new Date(startDate);
            endDate.setDate(endDate.getDate() + (itDays - 1));

            await axios.post(`${baseUrl}/api/tripplans`, {
                destination: itDestination,
                numberOfPeople: 2, // Default
                budget: itBudget,
                tripType: itStyle.toLowerCase(),
                itineraryText: JSON.stringify(itinerary),
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString()
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Trip plan saved successfully! You can view it in My Plans.');
        } catch (error) {
            console.error('Save plan failed:', error);
            alert('Failed to save trip plan.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleBudgetEstimate = async () => {
        if (!budgetDest.trim()) return;
        setBudgetLoading(true);
        setBudgetEstimate(null);
        try {
            const response = await axios.post(`${baseUrl}/api/ai/budget-estimate`, {
                destination: budgetDest,
                days: budgetDays,
                travelers: budgetTravelers,
                budgetLevel: budgetLevel
            });
            setBudgetEstimate(response.data);
        } catch (error) {
            console.error('Budget failed:', error);
            alert('Failed to estimate budget.');
        } finally {
            setBudgetLoading(false);
        }
    };

    const handleGetTips = async () => {
        if (!tipsDest.trim()) return;
        setTipsLoading(true);
        setTravelTips(null);
        try {
            const response = await axios.post(`${baseUrl}/api/ai/travel-tips`, { destination: tipsDest });
            setTravelTips(response.data);
        } catch (error) {
            console.error('Tips failed:', error);
            alert('Failed to get travel tips.');
        } finally {
            setTipsLoading(false);
        }
    };

    const suggestions = [
        "Budget beach vacation", "Luxury city trip",
        "Adventure mountain trip", "Romantic honeymoon trip"
    ];

    const tabs = [
        { id: 'recommendations' as const, label: 'AI Recommendations', icon: Sparkles },
        { id: 'itinerary' as const, label: 'Itinerary Planner', icon: Calendar },
        { id: 'budget' as const, label: 'Budget Calculator', icon: DollarSign },
        { id: 'tips' as const, label: 'Travel Tips', icon: Lightbulb }
    ];

    return (
        <div id="ai-assistant" className="py-20 bg-gradient-to-b from-white to-orange-50/30">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-8">
                    <h2 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
                        🧠 AI Travel Assistant
                    </h2>
                    <p className="text-gray-600 text-lg">
                        Your intelligent travel companion — plan, explore, and navigate India effortlessly.
                    </p>
                </div>

                {/* Tab Navigation */}
                <div className="max-w-4xl mx-auto mb-10">
                    <div className="flex flex-wrap justify-center gap-2 bg-white p-2 rounded-2xl shadow-lg border border-gray-100">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all ${activeTab === tab.id
                                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-orange-50'
                                    }`}
                            >
                                <tab.icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ==================== TAB 1: RECOMMENDATIONS ==================== */}
                {activeTab === 'recommendations' && (
                    <div>
                        <div className="max-w-3xl mx-auto mb-16">
                            <form onSubmit={handleSearch} className="relative group">
                                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Describe your dream trip... (e.g., low budget beach trip with good food)"
                                    className="w-full px-6 py-5 pl-14 text-lg rounded-2xl border-2 border-orange-100 focus:border-orange-500 focus:ring-4 focus:ring-orange-200 outline-none transition-all shadow-xl bg-white" />
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400 group-focus-within:text-orange-500 transition-colors" />
                                <button disabled={loading}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all flex items-center">
                                    {loading ? (<><Loader2 className="w-5 h-5 mr-2 animate-spin" />Planning...</>) : ('Generate Travel Plan')}
                                </button>
                            </form>
                            <div className="mt-4 flex flex-wrap justify-center gap-3">
                                {suggestions.map((s) => (
                                    <button key={s} onClick={() => { setQuery(s); }}
                                        className="px-4 py-2 bg-orange-50 text-orange-700 rounded-full text-sm font-medium hover:bg-orange-100 transition-colors border border-orange-100">
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loading && (
                            <div className="text-center py-20"><div className="inline-block p-10 bg-white rounded-3xl shadow-2xl">
                                <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto mb-4" />
                                <p className="text-xl font-semibold text-gray-700">AI is planning your trip...</p>
                                <p className="text-gray-500">Analyzing destinations, hotels & restaurants...</p>
                            </div></div>
                        )}

                        {results && (
                            <div ref={resultsRef} className="space-y-12">
                                {/* Destinations */}
                                <div><div className="flex items-center space-x-3 mb-6"><div className="p-3 bg-blue-100 text-blue-600 rounded-xl"><MapPin className="w-6 h-6" /></div>
                                    <h3 className="text-2xl font-bold text-gray-800">Recommended Destinations</h3></div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                        {results.destinations.map((dest, i) => (
                                            <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition-all group cursor-pointer"
                                                onClick={() => { setItDestination(dest.place); setBudgetDest(dest.place); setTipsDest(dest.place); }}>
                                                <div className="aspect-video bg-gray-100 relative overflow-hidden">
                                                    <img src={getImageUrl(dest.place, dest.category, i)} alt={dest.place}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80'; }} />
                                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                                                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded-lg flex items-center shadow-sm">
                                                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" /><span className="text-xs font-bold">{dest.rating}</span></div>
                                                    <div className="absolute bottom-2 left-2 bg-orange-500/90 backdrop-blur text-white px-2 py-1 rounded-lg text-xs font-bold">
                                                        Click to Plan →</div>
                                                </div>
                                                <div className="p-4">
                                                    <div className="flex items-center justify-between">
                                                        <h4 className="font-bold text-lg text-gray-800 truncate">{dest.place}</h4>
                                                        <a href={`https://www.google.com/maps/search/${encodeURIComponent(dest.place)}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700">
                                                            <ExternalLink className="w-4 h-4" />
                                                        </a>
                                                    </div>
                                                    <p className="text-sm text-gray-500 flex items-center mt-1"><MapPin className="w-3 h-3 mr-1" /> {dest.country}</p>
                                                    <span className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-md mt-3">{dest.category}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Hotels */}
                                <div><div className="flex items-center space-x-3 mb-6"><div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Hotel className="w-6 h-6" /></div>
                                    <h3 className="text-2xl font-bold text-gray-800">Recommended Hotels</h3></div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                        {results.hotels.map((hotel, i) => (
                                            <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 hover:shadow-2xl transition-all hover:-translate-y-1">
                                                <div className="flex justify-between">
                                                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center mb-3"><Hotel className="w-5 h-5 text-purple-600" /></div>
                                                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(hotel.hotel_name + ' ' + hotel.city)}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700">
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </div>
                                                <h4 className="font-bold text-gray-800 mb-1 truncate">{hotel.hotel_name}</h4>
                                                <p className="text-sm text-gray-500 mb-3 flex items-center"><MapPin className="w-3 h-3 mr-1" />{hotel.city}</p>
                                                <div className="flex items-center justify-between mt-auto">
                                                    <div className="text-orange-600 font-bold">₹{hotel.price_per_night}<span className="text-xs text-gray-400 font-normal">/night</span></div>
                                                    <div className="flex items-center text-sm font-semibold text-gray-700"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />{hotel.rating}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Restaurants */}
                                <div><div className="flex items-center space-x-3 mb-6"><div className="p-3 bg-green-100 text-green-600 rounded-xl"><Utensils className="w-6 h-6" /></div>
                                    <h3 className="text-2xl font-bold text-gray-800">Recommended Restaurants</h3></div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                        {results.restaurants.map((rest, i) => (
                                            <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-5 hover:shadow-2xl transition-all hover:-translate-y-1">
                                                <div className="flex justify-between">
                                                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center mb-3"><Utensils className="w-5 h-5 text-green-600" /></div>
                                                    <a href={`https://www.google.com/maps/search/${encodeURIComponent(rest.restaurant_name + ' ' + rest.city)}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700">
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>
                                                </div>
                                                <h4 className="font-bold text-gray-800 mb-1 truncate">{rest.restaurant_name}</h4>
                                                <p className="text-sm text-gray-500 mb-3 flex items-center"><MapPin className="w-3 h-3 mr-1" />{rest.city}</p>
                                                <div className="flex items-center justify-between">
                                                    <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-md">{rest.cuisine_type}</span>
                                                    <div className="flex items-center text-sm font-semibold text-gray-700"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500 mr-1" />{rest.rating}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ==================== TAB 2: ITINERARY PLANNER ==================== */}
                {activeTab === 'itinerary' && (
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border border-orange-100">
                            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <Calendar className="w-7 h-7 text-orange-500" /> AI Itinerary Planner
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">📍 Destination</label>
                                    <input type="text" value={itDestination} onChange={(e) => setItDestination(e.target.value)}
                                        placeholder="e.g., Goa, Manali, Kerala..."
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Number of Days</label>
                                    <input type="number" value={itDays} onChange={(e) => setItDays(Number(e.target.value))} min={1} max={14}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">💰 Budget Level</label>
                                    <select value={itBudget} onChange={(e) => setItBudget(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none">
                                        <option value="Low">Budget (₹1000-2000/day)</option>
                                        <option value="Medium">Mid-Range (₹2000-5000/day)</option>
                                        <option value="High">Luxury (₹5000+/day)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1">
                                        <Globe className="w-4 h-4 text-orange-500" /> Language
                                    </label>
                                    <select value={itLanguage} onChange={(e) => setItLanguage(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none">
                                        <option value="English">English</option>
                                        <option value="Hindi">Hindi (हिन्दी)</option>
                                        <option value="Spanish">Spanish (Español)</option>
                                        <option value="French">French (Français)</option>
                                        <option value="German">German (Deutsch)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">🎯 Travel Style</label>
                                    <select value={itStyle} onChange={(e) => setItStyle(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none">
                                        <option value="Mixed">Mixed</option>
                                        <option value="Adventure">Adventure</option>
                                        <option value="Relaxation">Relaxation</option>
                                        <option value="Cultural">Cultural</option>
                                        <option value="Nature">Nature & Wildlife</option>
                                        <option value="Romantic">Romantic</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">🎭 Interests (optional)</label>
                                    <input type="text" value={itInterests} onChange={(e) => setItInterests(e.target.value)}
                                        placeholder="e.g., photography, temples, street food, water sports..."
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-2 focus:ring-orange-200 outline-none" />
                                </div>
                            </div>
                            <button onClick={handleGenerateItinerary} disabled={itineraryLoading || !itDestination.trim()}
                                className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 rounded-xl font-bold text-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                                {itineraryLoading ? (<><Loader2 className="w-6 h-6 animate-spin" />Generating your perfect itinerary...</>) : (<><Sparkles className="w-6 h-6" />Generate AI Itinerary</>)}
                            </button>
                        </div>

                        {/* Itinerary Results */}
                        {itinerary && itinerary.days && (
                            <div className="space-y-6">
                                {/* Summary Card */}
                                <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                                    <div className="relative z-10">
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                            <div>
                                                <h3 className="text-3xl font-bold mb-2">{itinerary.title}</h3>
                                                <p className="text-white/80 text-lg">{itinerary.summary}</p>
                                            </div>
                                            <button
                                                onClick={handleSavePlan}
                                                disabled={isSaving}
                                                className="bg-white text-orange-600 px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-orange-50 transition-all flex items-center gap-2 self-start"
                                            >
                                                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                                Save to My Plans
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="bg-white/20 backdrop-blur rounded-xl p-4">
                                                <DollarSign className="w-6 h-6 mb-2" /><p className="text-sm text-white/70">Budget</p>
                                                <p className="font-bold">₹{itinerary.totalBudget?.min?.toLocaleString()} - ₹{itinerary.totalBudget?.max?.toLocaleString()}</p>
                                            </div>
                                            <div className="bg-white/20 backdrop-blur rounded-xl p-4">
                                                <Calendar className="w-6 h-6 mb-2" /><p className="text-sm text-white/70">Duration</p>
                                                <p className="font-bold">{itinerary.days.length} Days</p>
                                            </div>
                                            <div className="bg-white/20 backdrop-blur rounded-xl p-4">
                                                <Sun className="w-6 h-6 mb-2" /><p className="text-sm text-white/70">Best Time</p>
                                                <p className="font-bold">{itinerary.bestTimeToVisit}</p>
                                            </div>
                                            <div className="bg-white/20 backdrop-blur rounded-xl p-4">
                                                <Shield className="w-6 h-6 mb-2" /><p className="text-sm text-white/70">Safety Tips</p>
                                                <p className="font-bold">{itinerary.safetyTips?.length || 0} tips</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Day-by-Day Accordion */}
                                {itinerary.days.map((day, idx) => (
                                    <div key={idx} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                                        <button onClick={() => setExpandedDay(expandedDay === idx ? null : idx)}
                                            className="w-full p-6 flex items-center justify-between hover:bg-orange-50/50 transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                                                    {day.day}
                                                </div>
                                                <div className="text-left">
                                                    <h4 className="font-bold text-lg text-gray-800">Day {day.day}</h4>
                                                    <p className="text-gray-500 text-sm">{day.theme}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="text-sm text-orange-600 font-semibold bg-orange-50 px-3 py-1 rounded-full">
                                                    ₹{day.dailyBudget?.min?.toLocaleString()} - ₹{day.dailyBudget?.max?.toLocaleString()}
                                                </span>
                                                {expandedDay === idx ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                                            </div>
                                        </button>
                                        {expandedDay === idx && (
                                            <div className="px-6 pb-6 border-t border-gray-100">
                                                <div className="space-y-4 mt-4">
                                                    {day.activities?.map((act, aIdx) => (
                                                        <div key={aIdx} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-orange-50/50 transition-colors">
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${act.time?.includes('Morning') ? 'bg-yellow-100 text-yellow-600' : act.time?.includes('Afternoon') ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                                                                {act.time?.includes('Morning') ? <Sun className="w-5 h-5" /> : act.time?.includes('Afternoon') ? <Compass className="w-5 h-5" /> : <Star className="w-5 h-5" />}
                                                            </div>
                                                            <div className="flex-1">
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-xs font-bold text-orange-500 uppercase">{act.time}</span>
                                                                        <a href={`https://www.google.com/maps/search/${encodeURIComponent(act.place + ' ' + itDestination)}`} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700">
                                                                            <ExternalLink className="w-3 h-3" />
                                                                        </a>
                                                                    </div>
                                                                    <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-1 rounded">{act.cost}</span>
                                                                </div>
                                                                <h5 className="font-semibold text-gray-800">{act.activity}</h5>
                                                                <p className="text-sm text-gray-500 flex items-center mt-1"><MapPin className="w-3 h-3 mr-1" />{act.place}</p>
                                                                {act.tip && <p className="text-sm text-orange-600 mt-2 flex items-center"><Lightbulb className="w-3 h-3 mr-1" />{act.tip}</p>}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                                {/* Meals, Transport, Stay */}
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                                                    <div className="bg-amber-50 rounded-xl p-4">
                                                        <h5 className="font-bold text-amber-700 mb-2 flex items-center gap-1"><Coffee className="w-4 h-4" />Meals</h5>
                                                        <p className="text-sm text-gray-600"><strong>Breakfast:</strong> {day.meals?.breakfast}</p>
                                                        <p className="text-sm text-gray-600"><strong>Lunch:</strong> {day.meals?.lunch}</p>
                                                        <p className="text-sm text-gray-600"><strong>Dinner:</strong> {day.meals?.dinner}</p>
                                                    </div>
                                                    <div className="bg-blue-50 rounded-xl p-4">
                                                        <h5 className="font-bold text-blue-700 mb-2 flex items-center gap-1"><Plane className="w-4 h-4" />Transport</h5>
                                                        <p className="text-sm text-gray-600">{day.transport}</p>
                                                    </div>
                                                    <div className="bg-purple-50 rounded-xl p-4">
                                                        <h5 className="font-bold text-purple-700 mb-2 flex items-center gap-1"><Hotel className="w-4 h-4" />Stay</h5>
                                                        <p className="text-sm text-gray-600">{day.accommodation}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Packing & Cultural Tips */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {itinerary.packingTips && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2"><ShoppingBag className="w-5 h-5 text-orange-500" />Packing Tips</h4>
                                        <ul className="space-y-2">{itinerary.packingTips.map((t, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2"><span className="text-orange-500">✓</span>{t}</li>)}</ul>
                                    </div>}
                                    {itinerary.culturalTips && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2"><Compass className="w-5 h-5 text-blue-500" />Cultural Tips</h4>
                                        <ul className="space-y-2">{itinerary.culturalTips.map((t, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2"><span className="text-blue-500">🏛️</span>{t}</li>)}</ul>
                                    </div>}
                                    {itinerary.safetyTips && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-green-500" />Safety Tips</h4>
                                        <ul className="space-y-2">{itinerary.safetyTips.map((t, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2"><span className="text-green-500">🛡️</span>{t}</li>)}</ul>
                                    </div>}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ==================== TAB 3: BUDGET CALCULATOR ==================== */}
                {activeTab === 'budget' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border border-orange-100">
                            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <DollarSign className="w-7 h-7 text-green-500" /> Smart Budget Calculator
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">📍 Destination</label>
                                    <input type="text" value={budgetDest} onChange={(e) => setBudgetDest(e.target.value)}
                                        placeholder="e.g., Goa" className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Days</label>
                                    <input type="number" value={budgetDays} onChange={(e) => setBudgetDays(Number(e.target.value))} min={1} max={30}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2"><Users className="w-4 h-4 inline mr-1" />Travelers</label>
                                    <input type="number" value={budgetTravelers} onChange={(e) => setBudgetTravelers(Number(e.target.value))} min={1} max={20}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">💰 Level</label>
                                    <select value={budgetLevel} onChange={(e) => setBudgetLevel(e.target.value)}
                                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 outline-none">
                                        <option value="Low">Budget</option>
                                        <option value="Medium">Mid-Range</option>
                                        <option value="High">Luxury</option>
                                    </select>
                                </div>
                            </div>
                            <button onClick={handleBudgetEstimate} disabled={budgetLoading || !budgetDest.trim()}
                                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-bold hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                                {budgetLoading ? (<><Loader2 className="w-5 h-5 animate-spin" />Calculating...</>) : (<><DollarSign className="w-5 h-5" />Calculate Budget</>)}
                            </button>
                        </div>

                        {budgetEstimate && budgetEstimate.breakdown && (
                            <div className="space-y-6">
                                {/* Grand Total Card */}
                                <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl p-8 text-white shadow-2xl text-center">
                                    <p className="text-white/70 text-lg mb-2">Estimated Total Budget</p>
                                    <p className="text-5xl font-bold mb-4">₹{budgetEstimate.grandTotal?.min?.toLocaleString()} - ₹{budgetEstimate.grandTotal?.max?.toLocaleString()}</p>
                                    <p className="text-white/70">{budgetDays} days • {budgetTravelers} travelers • {budgetLevel} budget</p>
                                </div>
                                {/* Breakdown */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {Object.entries(budgetEstimate.breakdown).map(([key, val]: [string, any]) => (
                                        <div key={key} className="bg-white rounded-2xl shadow-lg p-5 border border-gray-100 hover:-translate-y-1 transition-all">
                                            <p className="text-sm text-gray-500 capitalize mb-1">{key.replace(/([A-Z])/g, ' $1')}</p>
                                            <p className="text-2xl font-bold text-gray-800">₹{(val.total || val.estimated || 0).toLocaleString()}</p>
                                            {val.perNight && <p className="text-xs text-gray-400 mt-1">₹{val.perNight.toLocaleString()}/night</p>}
                                            {val.perDay && <p className="text-xs text-gray-400 mt-1">₹{val.perDay.toLocaleString()}/day</p>}
                                        </div>
                                    ))}
                                </div>
                                {/* Saving Tips */}
                                {budgetEstimate.savingTips && (
                                    <div className="bg-yellow-50 rounded-2xl p-6 border border-yellow-200">
                                        <h4 className="font-bold text-lg text-yellow-800 mb-3 flex items-center gap-2"><Lightbulb className="w-5 h-5" />Money-Saving Tips</h4>
                                        <ul className="space-y-2">{budgetEstimate.savingTips.map((t, i) => <li key={i} className="text-sm text-yellow-800 flex items-start gap-2"><span>💡</span>{t}</li>)}</ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* ==================== TAB 4: TRAVEL TIPS ==================== */}
                {activeTab === 'tips' && (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border border-orange-100">
                            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                                <Lightbulb className="w-7 h-7 text-yellow-500" /> AI Travel Tips & Guide
                            </h3>
                            <div className="flex gap-4">
                                <input type="text" value={tipsDest} onChange={(e) => setTipsDest(e.target.value)}
                                    placeholder="Enter destination... (e.g., Goa, Manali)"
                                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-yellow-500 outline-none" />
                                <button onClick={handleGetTips} disabled={tipsLoading || !tipsDest.trim()}
                                    className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-8 py-3 rounded-xl font-bold hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-2">
                                    {tipsLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
                                    Get Tips
                                </button>
                            </div>
                        </div>

                        {travelTips && (
                            <div className="space-y-6">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-3xl p-8 text-white shadow-2xl">
                                    <h3 className="text-3xl font-bold mb-2">📍 {travelTips.destination} Travel Guide</h3>
                                    <div className="flex flex-wrap gap-4 mt-4">
                                        <span className="bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold"><Clock className="w-4 h-4 inline mr-1" />Best: {travelTips.bestTimeToVisit}</span>
                                        <span className="bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold"><Shield className="w-4 h-4 inline mr-1" />Safety: {travelTips.safetyRating}</span>
                                    </div>
                                    {travelTips.funFact && <p className="mt-4 bg-white/10 rounded-xl p-4 text-sm italic">💡 {travelTips.funFact}</p>}
                                </div>

                                {/* Daily Budget Comparison */}
                                {travelTips.avgDailyBudget && (
                                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4">💰 Daily Budget Comparison</h4>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="text-center p-4 bg-green-50 rounded-xl"><p className="text-sm text-gray-500">Budget</p><p className="text-2xl font-bold text-green-600">{travelTips.avgDailyBudget.budget}</p></div>
                                            <div className="text-center p-4 bg-blue-50 rounded-xl"><p className="text-sm text-gray-500">Mid-Range</p><p className="text-2xl font-bold text-blue-600">{travelTips.avgDailyBudget.mid}</p></div>
                                            <div className="text-center p-4 bg-purple-50 rounded-xl"><p className="text-sm text-gray-500">Luxury</p><p className="text-2xl font-bold text-purple-600">{travelTips.avgDailyBudget.luxury}</p></div>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Top Attractions */}
                                    {travelTips.topAttractions && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4">🏛️ Top Attractions</h4>
                                        <ul className="space-y-2">{travelTips.topAttractions.map((a, i) => <li key={i} className="text-sm text-gray-600 flex items-center gap-2"><span className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>{a}</li>)}</ul>
                                    </div>}

                                    {/* Must-Try Food */}
                                    {travelTips.localFood && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4">🍽️ Must-Try Food</h4>
                                        <div className="flex flex-wrap gap-2">{travelTips.localFood.map((f, i) => <span key={i} className="px-3 py-2 bg-amber-50 text-amber-700 rounded-full text-sm font-medium border border-amber-200">{f}</span>)}</div>
                                    </div>}

                                    {/* Cultural Do's & Don'ts */}
                                    {travelTips.culturalDosAndDonts && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                        <h4 className="font-bold text-lg text-gray-800 mb-4">🤝 Cultural Etiquette</h4>
                                        <div className="space-y-3">
                                            <div>
                                                <p className="text-sm font-bold text-green-600 mb-2">✅ Do's</p>
                                                <ul className="space-y-1">{travelTips.culturalDosAndDonts.do?.map((d, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2"><span className="text-green-500">•</span>{d}</li>)}</ul>
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-red-600 mb-2">❌ Don'ts</p>
                                                <ul className="space-y-1">{travelTips.culturalDosAndDonts.dont?.map((d, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2"><span className="text-red-500">•</span>{d}</li>)}</ul>
                                            </div>
                                        </div>
                                    </div>}

                                    {/* Safety + Packing + Transport */}
                                    <div className="space-y-6">
                                        {travelTips.safetyTips && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                            <h4 className="font-bold text-lg text-gray-800 mb-3"><Shield className="w-5 h-5 inline mr-1 text-red-500" />Safety Tips</h4>
                                            <ul className="space-y-2">{travelTips.safetyTips.map((t, i) => <li key={i} className="text-sm text-gray-600 flex items-start gap-2">🛡️ {t}</li>)}</ul>
                                        </div>}
                                        {travelTips.localTransport && <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                                            <h4 className="font-bold text-lg text-gray-800 mb-3"><Plane className="w-5 h-5 inline mr-1 text-blue-500" />Getting Around</h4>
                                            <div className="flex flex-wrap gap-2">{travelTips.localTransport.map((t, i) => <span key={i} className="px-3 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">🚗 {t}</span>)}</div>
                                        </div>}
                                    </div>
                                </div>

                                {/* Nearby Places */}
                                {travelTips.nearbyPlaces && <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200">
                                    <h4 className="font-bold text-lg text-gray-800 mb-3">🗺️ Nearby Day-Trip Destinations</h4>
                                    <div className="flex flex-wrap gap-3">{travelTips.nearbyPlaces.map((p, i) => (
                                        <button key={i} onClick={() => { setTipsDest(p); handleGetTips(); }}
                                            className="px-4 py-2 bg-white rounded-full text-sm font-medium text-orange-700 shadow hover:shadow-md hover:bg-orange-50 transition-all border border-orange-100 cursor-pointer">
                                            📍 {p}
                                        </button>
                                    ))}</div>
                                </div>}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AITravelAssistant;
