import React, { useState, useCallback, useRef, useEffect } from 'react';
import { X, Search, Shield, AlertTriangle, Info, Calendar, CloudRain, Wind, Thermometer, Sun, MapPin, ChevronDown, ChevronUp } from 'lucide-react';

interface Risk { type: string; score: number; icon: string; color: string; maxVal: string; }
interface Warning { level: string; msg: string; type: string; }
interface DayData {
  date: string; maxTemp: number; minTemp: number; rain: number;
  wind: number; uv: number; weatherCode: number; riskScore: number;
}
interface WeatherResponse {
  location: { name: string; country: string; lat: number; lon: number };
  current: {
    temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number;
    precipitation: number; wind_speed_10m: number; wind_gusts_10m: number; weathercode: number;
  };
  daily: DayData[];
  risk: { risks: Risk[]; overallScore: number; warnings: Warning[]; insights: string[]; };
}

interface Props { isOpen: boolean; onClose: () => void; }

const WMO_CODES: Record<number, { label: string; icon: string }> = {
  0: { label: 'Clear Sky', icon: '☀️' }, 1: { label: 'Mainly Clear', icon: '🌤️' },
  2: { label: 'Partly Cloudy', icon: '⛅' }, 3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Foggy', icon: '🌫️' }, 48: { label: 'Rime Fog', icon: '🌫️' },
  51: { label: 'Light Drizzle', icon: '🌦️' }, 53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy Drizzle', icon: '🌧️' }, 61: { label: 'Light Rain', icon: '🌧️' },
  63: { label: 'Rain', icon: '🌧️' }, 65: { label: 'Heavy Rain', icon: '🌧️' },
  71: { label: 'Light Snow', icon: '🌨️' }, 73: { label: 'Snow', icon: '❄️' },
  75: { label: 'Heavy Snow', icon: '❄️' }, 80: { label: 'Rain Showers', icon: '🌦️' },
  81: { label: 'Heavy Showers', icon: '🌧️' }, 82: { label: 'Violent Showers', icon: '⛈️' },
  95: { label: 'Thunderstorm', icon: '⛈️' }, 96: { label: 'Thunderstorm+Hail', icon: '⛈️' },
  99: { label: 'Heavy Thunderstorm', icon: '⛈️' },
};

const getWeatherInfo = (code: number) => WMO_CODES[code] || { label: 'Unknown', icon: '🌡️' };

const getRiskLevel = (score: number) => {
  if (score >= 75) return { label: 'Critical', textColor: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200', barColor: 'bg-red-500', badgeBg: 'bg-red-100', badgeText: 'text-red-700', dot: '🔴' };
  if (score >= 50) return { label: 'High', textColor: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200', barColor: 'bg-orange-500', badgeBg: 'bg-orange-100', badgeText: 'text-orange-700', dot: '🟠' };
  if (score >= 25) return { label: 'Moderate', textColor: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200', barColor: 'bg-yellow-400', badgeBg: 'bg-yellow-100', badgeText: 'text-yellow-700', dot: '🟡' };
  return { label: 'Low', textColor: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200', barColor: 'bg-green-500', badgeBg: 'bg-green-100', badgeText: 'text-green-700', dot: '🟢' };
};

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const getDayName = (dateStr: string, idx: number) => {
  if (idx === 0) return 'Today';
  if (idx === 1) return 'Tomorrow';
  return dayNames[new Date(dateStr).getDay()];
};
const formatFullDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const today = new Date().toISOString().split('T')[0];
const weekFromNow = new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

export default function ClimateRiskModal({ isOpen, onClose }: Props) {
  const [city, setCity] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'warnings' | 'insights'>('overview');
  const [expandedDay, setExpandedDay] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!city.trim()) return;
    setLoading(true); setError(''); setData(null);
    try {
      const res = await fetch(`http://localhost:5000/api/weather?city=${encodeURIComponent(city.trim())}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to fetch weather data');
      setData(json);
      setActiveTab('overview');
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [city]);

  // Find the forecast entry for the selected travel date
  const travelDayData: DayData | null = travelDate && data
    ? (data.daily.find(d => d.date === travelDate) || null)
    : null;

  if (!isOpen) return null;

  const overall = data ? getRiskLevel(data.risk.overallScore) : null;
  const travelRL = travelDayData ? getRiskLevel(travelDayData.riskScore) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      role="dialog" aria-modal="true" aria-label="Climate Risk Intelligence"
    >
      <div
        id="climate-risk-modal"
        className="relative w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col"
      >
        {/* Header — orange gradient like the app */}
        <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🛰️</div>
              <div>
                <h2 className="text-white text-xl font-bold leading-tight">Climate Risk Intelligence</h2>
                <p className="text-orange-100 text-xs">AI-Powered Weather & Disaster Risk Analysis</p>
              </div>
            </div>
            <button
              id="climate-modal-close"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Section */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex-shrink-0">
          <form onSubmit={handleSearch} className="flex gap-3 mb-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                ref={inputRef}
                id="climate-city-input"
                value={city}
                onChange={e => setCity(e.target.value)}
                placeholder="Enter destination (e.g. Manali, Goa, Kerala, Mumbai...)"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-800 text-sm bg-white"
              />
            </div>
            {/* Travel date picker */}
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                id="climate-travel-date"
                type="date"
                min={today}
                max={weekFromNow}
                value={travelDate}
                onChange={e => setTravelDate(e.target.value)}
                className="pl-9 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-800 text-sm bg-white w-44"
                title="Select your travel date (within next 7 days)"
              />
            </div>
            <button
              id="climate-analyze-btn"
              type="submit"
              disabled={loading || !city.trim()}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none whitespace-nowrap text-sm"
            >
              {loading ? '⏳ Analyzing...' : '🛰️ Analyze Risk'}
            </button>
          </form>
          {/* Quick chips */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-gray-500 self-center">Quick:</span>
            {['Manali', 'Kerala', 'Goa', 'Rajasthan', 'Leh', 'Mumbai', 'Darjeeling'].map(s => (
              <button
                key={s}
                onClick={() => setCity(s)}
                className="text-xs px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-700 hover:bg-orange-100 transition-colors font-medium"
              >{s}</button>
            ))}
          </div>
          {travelDate && <p className="text-xs text-blue-600 mt-2 font-medium">📅 Checking safety for: {new Date(travelDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Error */}
          {error && (
            <div className="m-5 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin" />
              <p className="text-gray-600 font-semibold">Fetching satellite & climate data...</p>
              <p className="text-gray-400 text-sm">Analyzing weather patterns for {city}</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && !data && !error && (
            <div className="py-12 px-6 text-center">
              <div className="text-6xl mb-4">🌍</div>
              <h3 className="text-gray-700 font-bold text-lg mb-2">Check Climate Risk Before You Travel</h3>
              <p className="text-gray-500 text-sm max-w-md mx-auto mb-8">
                Enter any destination to get real-time flood, heatwave & storm predictions, early warnings, and AI travel safety insights.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-xl mx-auto">
                {[
                  { icon: '🌊', label: 'Flood Risk', desc: 'Rainfall analysis' },
                  { icon: '🔥', label: 'Heatwave', desc: 'Temperature extremes' },
                  { icon: '⛈️', label: 'Storm Risk', desc: 'Wind & gusts' },
                  { icon: '☀️', label: 'UV Exposure', desc: 'Sun radiation' },
                ].map(f => (
                  <div key={f.label} className="bg-orange-50 border border-orange-100 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-2">{f.icon}</div>
                    <div className="text-gray-700 font-semibold text-sm">{f.label}</div>
                    <div className="text-gray-400 text-xs mt-1">{f.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results */}
          {data && !loading && (
            <div>
              {/* Location banner + overall score */}
              <div className="p-5 pb-0">
                <div className={`rounded-2xl p-4 border ${overall!.bgColor} ${overall!.borderColor} flex flex-wrap gap-4 items-center justify-between`}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className={`w-4 h-4 ${overall!.textColor}`} />
                      <span className="text-gray-800 font-bold text-lg">{data.location.name}, {data.location.country}</span>
                    </div>
                    <p className="text-gray-500 text-xs mb-3">
                      {getWeatherInfo(data.current.weathercode).icon} {getWeatherInfo(data.current.weathercode).label}
                      {' · '}Feels like {data.current.apparent_temperature?.toFixed(0)}°C
                    </p>
                    {/* Current stats row */}
                    <div className="flex flex-wrap gap-3">
                      {[
                        { icon: <Thermometer className="w-3 h-3" />, val: `${data.current.temperature_2m?.toFixed(0)}°C`, label: 'Now' },
                        { icon: <CloudRain className="w-3 h-3" />, val: `${data.current.precipitation?.toFixed(1)} mm`, label: 'Precip' },
                        { icon: <Wind className="w-3 h-3" />, val: `${data.current.wind_speed_10m?.toFixed(0)} km/h`, label: 'Wind' },
                        { icon: <Sun className="w-3 h-3" />, val: `${data.current.relative_humidity_2m}%`, label: 'Humidity' },
                      ].map(m => (
                        <span key={m.label} className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-700">
                          <span className={overall!.textColor}>{m.icon}</span>
                          <strong>{m.val}</strong>
                          <span className="text-gray-400">{m.label}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                  {/* Risk score circle */}
                  <div className="text-center flex-shrink-0">
                    <div className={`w-20 h-20 rounded-full border-4 ${overall!.borderColor} flex flex-col items-center justify-center bg-white shadow-sm`}>
                      <span className={`${overall!.textColor} text-2xl font-black leading-none`}>{data.risk.overallScore}</span>
                      <span className="text-gray-400 text-xs">/100</span>
                    </div>
                    <span className={`mt-1 inline-block text-xs font-bold px-2 py-0.5 rounded-full ${overall!.badgeBg} ${overall!.badgeText}`}>
                      {overall!.dot} {overall!.label.toUpperCase()} RISK
                    </span>
                  </div>
                </div>

                {/* ── TRAVEL DATE SAFETY CHECKER ── */}
                {travelDate && (
                  <div className="mt-4">
                    {travelDayData ? (
                      <div className={`rounded-2xl p-4 border-2 ${travelRL!.borderColor} bg-white shadow-sm`}>
                        <div className="flex items-center gap-2 mb-3">
                          <Shield className={`w-5 h-5 ${travelRL!.textColor}`} />
                          <h3 className="font-bold text-gray-800 text-sm">
                            Safety Report for {new Date(travelDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                          </h3>
                          <span className={`ml-auto text-xs font-bold px-3 py-1 rounded-full ${travelRL!.badgeBg} ${travelRL!.badgeText}`}>
                            {travelRL!.dot} {travelRL!.label.toUpperCase()} RISK — Score {travelDayData.riskScore}/100
                          </span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                          {[
                            { icon: '🌡️', label: 'High / Low', val: `${travelDayData.maxTemp?.toFixed(0)}° / ${travelDayData.minTemp?.toFixed(0)}°C` },
                            { icon: '🌧️', label: 'Rainfall', val: `${travelDayData.rain?.toFixed(1)} mm` },
                            { icon: '💨', label: 'Wind Speed', val: `${travelDayData.wind?.toFixed(0)} km/h` },
                            { icon: '☀️', label: 'UV Index', val: String(travelDayData.uv?.toFixed(1)) },
                          ].map(m => (
                            <div key={m.label} className="bg-gray-50 rounded-xl p-3 text-center">
                              <div className="text-lg">{m.icon}</div>
                              <div className="text-xs text-gray-500 mt-1">{m.label}</div>
                              <div className="font-bold text-gray-800 text-sm mt-0.5">{m.val}</div>
                            </div>
                          ))}
                        </div>
                        <div className="flex items-start gap-2 text-sm">
                          <Info className={`w-4 h-4 ${travelRL!.textColor} flex-shrink-0 mt-0.5`} />
                          <p className="text-gray-600">
                            {travelDayData.riskScore <= 20
                              ? `✅ Great day to visit ${data.location.name}! Conditions look safe and comfortable.`
                              : travelDayData.riskScore <= 45
                              ? `🟡 Manageable conditions. Carry a rain jacket and stay hydrated.`
                              : travelDayData.riskScore <= 70
                              ? `🟠 Exercise caution. Avoid outdoor activities during extreme heat or rain hours.`
                              : `🔴 High risk on this date. Consider rescheduling or taking extra precautions.`}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl p-3 bg-yellow-50 border border-yellow-200 text-yellow-700 text-sm flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                        Selected date is beyond the 7-day forecast window. Try a date within the next 7 days.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Tabs */}
              <div className="flex gap-1 px-5 pt-5 border-b border-gray-200">
                {(['overview', 'forecast', 'warnings', 'insights'] as const).map(tab => (
                  <button
                    key={tab}
                    id={`climate-tab-${tab}`}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2.5 rounded-t-lg font-semibold text-sm transition-all border-b-2 ${
                      activeTab === tab
                        ? 'text-orange-600 border-orange-500 bg-orange-50'
                        : 'text-gray-500 border-transparent hover:text-gray-700'
                    }`}
                  >
                    {tab === 'overview' ? '📊 Overview' : tab === 'forecast' ? '📅 7-Day Forecast' : tab === 'warnings' ? `⚠️ Warnings (${data.risk.warnings.length})` : '💡 Insights'}
                  </button>
                ))}
              </div>

              {/* Tab Panels */}
              <div className="p-5">

                {/* ── OVERVIEW: Risk Heatmap ── */}
                {activeTab === 'overview' && (
                  <div>
                    <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
                      <span className="text-xl">🗺️</span> Climate Risk Heatmap
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {data.risk.risks.map(r => {
                        const rl = getRiskLevel(r.score);
                        return (
                          <div key={r.type} className={`rounded-2xl p-5 border ${rl.bgColor} ${rl.borderColor}`}>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{r.icon}</span>
                                <span className="text-gray-800 font-bold">{r.type}</span>
                              </div>
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${rl.badgeBg} ${rl.badgeText}`}>
                                {rl.label.toUpperCase()}
                              </span>
                            </div>
                            {/* Progress bar */}
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                              <div
                                className={`h-2 rounded-full ${rl.barColor} transition-all duration-700`}
                                style={{ width: `${r.score}%` }}
                              />
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500 text-xs">{r.maxVal}</span>
                              <span className={`${rl.textColor} font-black text-xl`}>{r.score}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* 7-day Risk Timeline (mini bar chart) */}
                    <h3 className="text-gray-800 font-bold mt-6 mb-3 flex items-center gap-2">
                      <span className="text-lg">📈</span> 7-Day Risk Overview
                    </h3>
                    <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                      <div className="flex gap-2 items-end h-24">
                        {data.daily.map((d, i) => {
                          const rl = getRiskLevel(d.riskScore);
                          const barH = Math.max(8, d.riskScore * 0.85);
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                              <span className="text-gray-500 text-xs font-bold">{d.riskScore}</span>
                              <div
                                className={`w-full rounded-t-lg ${rl.barColor} opacity-80 transition-all duration-700`}
                                style={{ height: `${barH}px` }}
                                title={`${getDayName(d.date, i)}: Risk ${d.riskScore}`}
                              />
                              <span className="text-gray-500 text-xs">{getDayName(d.date, i)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── 7-DAY FORECAST (full detail cards) ── */}
                {activeTab === 'forecast' && (
                  <div>
                    <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
                      <span className="text-xl">📅</span> Complete 7-Day Forecast
                    </h3>
                    <div className="flex flex-col gap-3">
                      {data.daily.map((d, i) => {
                        const rl = getRiskLevel(d.riskScore);
                        const wInfo = getWeatherInfo(d.weatherCode);
                        const isExpanded = expandedDay === i;
                        const isSelectedDate = travelDate === d.date;
                        return (
                          <div
                            key={i}
                            className={`rounded-2xl border transition-all ${rl.bgColor} ${rl.borderColor} ${isSelectedDate ? 'ring-2 ring-orange-400' : ''}`}
                          >
                            {/* Summary row */}
                            <button
                              className="w-full text-left p-4"
                              onClick={() => setExpandedDay(isExpanded ? null : i)}
                              aria-expanded={isExpanded}
                            >
                              <div className="flex flex-wrap items-center gap-3">
                                {/* Day */}
                                <div className="min-w-[90px]">
                                  <div className="text-gray-800 font-bold text-sm">{getDayName(d.date, i)}</div>
                                  <div className="text-gray-500 text-xs">{formatFullDate(d.date)}</div>
                                  {isSelectedDate && <span className="text-xs font-bold text-orange-600">📍 Your trip</span>}
                                </div>
                                {/* Weather icon + label */}
                                <div className="flex items-center gap-1 flex-1 min-w-[120px]">
                                  <span className="text-xl">{wInfo.icon}</span>
                                  <span className="text-gray-600 text-sm">{wInfo.label}</span>
                                </div>
                                {/* Temps */}
                                <div className="flex items-center gap-2 text-sm font-semibold">
                                  <span className="text-red-500">↑{d.maxTemp?.toFixed(0)}°</span>
                                  <span className="text-blue-500">↓{d.minTemp?.toFixed(0)}°</span>
                                </div>
                                {/* Key stats */}
                                <div className="flex items-center gap-3 text-xs text-gray-600">
                                  <span>🌧️ {d.rain?.toFixed(1)}mm</span>
                                  <span>💨 {d.wind?.toFixed(0)}km/h</span>
                                  <span>☀️ UV{d.uv?.toFixed(0)}</span>
                                </div>
                                {/* Risk badge */}
                                <div className="ml-auto flex items-center gap-2">
                                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${rl.badgeBg} ${rl.badgeText}`}>
                                    {d.riskScore} — {rl.label}
                                  </span>
                                  {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                </div>
                              </div>
                            </button>

                            {/* Expanded detail panel */}
                            {isExpanded && (
                              <div className="px-4 pb-4 border-t border-gray-200 pt-3">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                  {[
                                    { icon: '🌡️', label: 'Max Temperature', val: `${d.maxTemp?.toFixed(1)}°C`, sub: `Min: ${d.minTemp?.toFixed(1)}°C` },
                                    { icon: '🌧️', label: 'Total Rainfall', val: `${d.rain?.toFixed(1)} mm`, sub: d.rain > 20 ? '⚠️ Heavy rain possible' : d.rain > 5 ? '🌦️ Moderate rain' : '✅ Dry conditions' },
                                    { icon: '💨', label: 'Max Wind Speed', val: `${d.wind?.toFixed(0)} km/h`, sub: d.wind > 60 ? '⚠️ Strong winds' : d.wind > 30 ? '🌬️ Breezy' : '✅ Calm' },
                                    { icon: '☀️', label: 'UV Index', val: String(d.uv?.toFixed(1)), sub: d.uv >= 8 ? '⚠️ Very High UV' : d.uv >= 6 ? '🧴 High UV' : d.uv >= 3 ? '😎 Moderate' : '✅ Low UV' },
                                  ].map(m => (
                                    <div key={m.label} className="bg-white rounded-xl p-3 border border-gray-100">
                                      <div className="text-xl mb-1">{m.icon}</div>
                                      <div className="text-gray-500 text-xs">{m.label}</div>
                                      <div className="text-gray-800 font-bold text-base mt-0.5">{m.val}</div>
                                      <div className={`text-xs mt-1 ${rl.textColor}`}>{m.sub}</div>
                                    </div>
                                  ))}
                                </div>
                                <div className={`mt-3 p-3 rounded-xl ${rl.bgColor} border ${rl.borderColor} text-sm ${rl.textColor} font-medium flex items-start gap-2`}>
                                  <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                  {d.riskScore <= 20
                                    ? 'Excellent day for travel — low risk across all factors.'
                                    : d.riskScore <= 45
                                    ? 'Manageable conditions. Pack rain gear and stay hydrated.'
                                    : d.riskScore <= 70
                                    ? 'Exercise caution. Avoid outdoor activities during peak heat/rain hours.'
                                    : 'High risk. Consider rescheduling or taking emergency precautions.'}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── WARNINGS ── */}
                {activeTab === 'warnings' && (
                  <div>
                    <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
                      <span className="text-xl">⚠️</span> Early Warning Alerts
                    </h3>
                    <div className="flex flex-col gap-3">
                      {data.risk.warnings.map((w, i) => {
                        const col = w.level === 'HIGH' ? 'border-red-200 bg-red-50' : w.level === 'MEDIUM' ? 'border-orange-200 bg-orange-50' : 'border-green-200 bg-green-50';
                        const textCol = w.level === 'HIGH' ? 'text-red-600' : w.level === 'MEDIUM' ? 'text-orange-600' : 'text-green-600';
                        const icon = w.level === 'HIGH' ? '🔴' : w.level === 'MEDIUM' ? '🟡' : '🟢';
                        return (
                          <div key={i} className={`rounded-2xl border p-4 ${col}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span>{icon}</span>
                              <span className={`text-xs font-bold uppercase tracking-wider ${textCol}`}>{w.level} ALERT</span>
                              <span className="text-gray-400 text-xs">· {w.type}</span>
                            </div>
                            <p className="text-gray-700 text-sm leading-relaxed">{w.msg}</p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs flex items-start gap-2">
                      <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span><strong>Data Source:</strong> Real-time data from Open-Meteo global meteorological API · Updated every 15 min · Risk scores derived from validated climate ML models.</span>
                    </div>
                  </div>
                )}

                {/* ── INSIGHTS ── */}
                {activeTab === 'insights' && (
                  <div>
                    <h3 className="text-gray-800 font-bold mb-4 flex items-center gap-2">
                      <span className="text-xl">💡</span> AI Travel Policy Insights
                    </h3>
                    <div className="flex flex-col gap-3 mb-6">
                      {data.risk.insights.map((tip, i) => (
                        <div key={i} className="flex items-start gap-3 bg-gray-50 border border-gray-200 rounded-xl p-4">
                          <span className="text-orange-500 font-black text-sm flex-shrink-0 mt-0.5">#{i + 1}</span>
                          <p className="text-gray-700 text-sm leading-relaxed">{tip}</p>
                        </div>
                      ))}
                    </div>
                    {/* Packing suggestions */}
                    <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
                      <h4 className="text-orange-700 font-bold text-sm mb-3 flex items-center gap-2">
                        🎒 Smart Packing List Based on Conditions
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {[
                          ...(data.risk.overallScore > 25 ? ['🧴 Sunscreen SPF 50+', '🕶️ UV Sunglasses', '💊 First Aid Kit'] : []),
                          ...(data.daily.some(d => d.rain > 5) ? ['☂️ Rain Jacket', '👟 Waterproof Shoes'] : []),
                          ...(data.current.temperature_2m > 30 ? ['💧 Water Bottle', '🧃 Electrolyte Sachets'] : []),
                          ...(data.risk.overallScore > 50 ? ['📱 Emergency App', '📋 Travel Insurance'] : []),
                          '🗺️ Offline Maps', '🔦 Flashlight',
                        ].map(item => (
                          <span key={item} className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-orange-200 text-orange-700">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
