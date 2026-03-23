import { useState, useMemo, useCallback, useEffect } from "react";
import { SADC_COUNTRIES, ORIGIN_CITY, ORIGIN_COUNTRY, getRecentRoutes, addRecentRoute, type SADCCountry, type RecentRoute } from "@/data/sadcData";
import { MapPin, Search, X, ChevronRight, Globe, Clock, Check, Navigation } from "lucide-react";

interface POLPODSelectorProps {
  onRouteSelect: (route: string, country: string, cities: string[]) => void;
  currentRoute?: string;
}

const POLPODSelector = ({ onRouteSelect, currentRoute }: POLPODSelectorProps) => {
  const [step, setStep] = useState<"country" | "city" | "map">("country");
  const [search, setSearch] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<SADCCountry | null>(null);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [recentRoutes] = useState<RecentRoute[]>(() => getRecentRoutes());
  const [confirmed, setConfirmed] = useState(false);

  // Reset internal state when currentRoute is cleared externally
  useEffect(() => {
    if (!currentRoute) {
      setSelectedCountry(null);
      setSelectedCities([]);
      setStep("country");
      setSearch("");
      setConfirmed(false);
    }
  }, [currentRoute]);

  const filteredCountries = useMemo(() => {
    if (!search) return SADC_COUNTRIES;
    const q = search.toLowerCase();
    return SADC_COUNTRIES.filter(c => c.name.toLowerCase().includes(q));
  }, [search]);

  const filteredCities = useMemo(() => {
    if (!selectedCountry) return [];
    if (!search) return selectedCountry.cities;
    const q = search.toLowerCase();
    return selectedCountry.cities.filter(c => c.name.toLowerCase().includes(q));
  }, [selectedCountry, search]);

  const handleCountrySelect = useCallback((country: SADCCountry) => {
    setSelectedCountry(country);
    setSelectedCities([]);
    setSearch("");
    setStep("city");
  }, []);

  const handleCityToggle = useCallback((cityName: string) => {
    setSelectedCities(prev =>
      prev.includes(cityName) ? prev.filter(c => c !== cityName) : [...prev, cityName]
    );
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selectedCountry || selectedCities.length === 0) return;
    const routeStr = `${ORIGIN_CITY.name} → ${selectedCities.join(" → ")}`;
    addRecentRoute(selectedCountry.name, selectedCities);
    onRouteSelect(routeStr, selectedCountry.name, selectedCities);
    setConfirmed(true);
  }, [selectedCountry, selectedCities, onRouteSelect]);

  const handleRecentSelect = useCallback((recent: RecentRoute) => {
    const routeStr = `${ORIGIN_CITY.name} → ${recent.cities.join(" → ")}`;
    onRouteSelect(routeStr, recent.country, recent.cities);
  }, [onRouteSelect]);

  // Simple SVG map of SADC region
  const renderMap = () => {
    const minLat = -35, maxLat = 0, minLng = 10, maxLng = 60;
    const w = 400, h = 280;
    const project = (lat: number, lng: number) => ({
      x: ((lng - minLng) / (maxLng - minLng)) * w,
      y: ((maxLat - lat) / (maxLat - minLat)) * h,
    });

    return (
      <div className="relative rounded-lg border border-border bg-muted/20 overflow-hidden">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" style={{ maxHeight: 220 }}>
          {/* Background */}
          <rect width={w} height={h} fill="hsl(var(--muted))" opacity={0.3} />
          
          {/* Origin */}
          {(() => {
            const p = project(ORIGIN_CITY.lat, ORIGIN_CITY.lng);
            return (
              <g>
                <circle cx={p.x} cy={p.y} r={6} fill="hsl(var(--primary))" stroke="hsl(var(--primary-foreground))" strokeWidth={2} />
                <text x={p.x + 9} y={p.y + 4} fill="hsl(var(--primary))" fontSize={8} fontWeight="bold">{ORIGIN_CITY.name}</text>
              </g>
            );
          })()}

          {/* Country markers */}
          {SADC_COUNTRIES.map(country => {
            const p = project(country.lat, country.lng);
            const isSelected = selectedCountry?.name === country.name;
            return (
              <g key={country.code} className="cursor-pointer" onClick={() => handleCountrySelect(country)}>
                <circle cx={p.x} cy={p.y} r={isSelected ? 7 : 4} fill={isSelected ? "hsl(var(--primary))" : "hsl(var(--muted-foreground))"} opacity={isSelected ? 1 : 0.6} />
                <text x={p.x + 7} y={p.y + 3} fill="hsl(var(--foreground))" fontSize={7} opacity={isSelected ? 1 : 0.5} fontWeight={isSelected ? "bold" : "normal"}>
                  {country.code}
                </text>
                {/* Connection line from origin */}
                {isSelected && (() => {
                  const origin = project(ORIGIN_CITY.lat, ORIGIN_CITY.lng);
                  return <line x1={origin.x} y1={origin.y} x2={p.x} y2={p.y} stroke="hsl(var(--primary))" strokeWidth={1} strokeDasharray="3,3" opacity={0.5} />;
                })()}
              </g>
            );
          })}

          {/* Selected city markers */}
          {selectedCountry && selectedCountry.cities.map(city => {
            const p = project(city.lat, city.lng);
            const isSelected = selectedCities.includes(city.name);
            if (!isSelected) return null;
            const origin = project(ORIGIN_CITY.lat, ORIGIN_CITY.lng);
            return (
              <g key={city.name}>
                <line x1={origin.x} y1={origin.y} x2={p.x} y2={p.y} stroke="hsl(var(--nexuz-green, 152 69% 45%))" strokeWidth={1.5} strokeDasharray="4,2" />
                <circle cx={p.x} cy={p.y} r={5} fill="hsl(var(--nexuz-green, 152 69% 45%))" stroke="hsl(var(--card))" strokeWidth={1.5} />
                <text x={p.x + 7} y={p.y + 3} fill="hsl(var(--nexuz-green, 152 69% 45%))" fontSize={7} fontWeight="bold">{city.name}</text>
              </g>
            );
          })}
        </svg>
        <div className="absolute bottom-1.5 right-1.5 rounded bg-card/80 backdrop-blur px-1.5 py-0.5 text-[8px] text-muted-foreground">
          Click a country to select
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {/* Origin Badge */}
      <div className="flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2">
        <Navigation size={12} className="text-primary" />
        <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Origin</span>
        <span className="text-xs font-semibold text-foreground">{ORIGIN_CITY.name}, {ORIGIN_COUNTRY}</span>
      </div>

      {/* Collapsed state after confirmation */}
      {confirmed && currentRoute ? (
        <div className="rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-3 py-2.5 flex items-center gap-2">
          <Check size={14} className="text-nexuz-green" />
          <span className="text-xs font-semibold text-foreground flex-1">{currentRoute}</span>
          <button
            onClick={() => setConfirmed(false)}
            className="text-[10px] font-bold text-primary hover:underline"
          >
            Change
          </button>
        </div>
      ) : (
        <>
          {/* Step tabs */}
          <div className="flex rounded-lg border border-border bg-muted/30 p-0.5">
            {(["country", "city", "map"] as const).map(s => (
              <button
                key={s}
                onClick={() => { setStep(s); setSearch(""); }}
                disabled={s === "city" && !selectedCountry}
                className={`flex-1 rounded-md px-2 py-1.5 text-[10px] font-semibold transition capitalize ${
                  step === s ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground disabled:opacity-30"
                }`}
              >
                {s === "country" ? "🌍 Country" : s === "city" ? "🏙️ Cities" : "🗺️ Map"}
              </button>
            ))}
          </div>

          {/* Search */}
          {step !== "map" && (
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={step === "country" ? "Search SADC country..." : `Search cities in ${selectedCountry?.name}...`}
                className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X size={10} />
                </button>
              )}
            </div>
          )}

          {/* Recent Routes */}
          {step === "country" && recentRoutes.length > 0 && !search && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 px-1">
                <Clock size={10} className="text-muted-foreground" />
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Recent Routes</span>
              </div>
              {recentRoutes.map((r, i) => (
                <button
                  key={i}
                  onClick={() => handleRecentSelect(r)}
                  className="w-full flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-left hover:bg-muted/50 transition"
                >
                  <MapPin size={10} className="text-nexuz-green shrink-0" />
                  <span className="text-[10px] font-semibold text-foreground truncate">{ORIGIN_CITY.name} → {r.cities.join(" → ")}</span>
                  <span className="ml-auto text-[8px] text-muted-foreground shrink-0">{r.country}</span>
                </button>
              ))}
            </div>
          )}

          {/* Country List */}
          {step === "country" && (
            <div className="max-h-[180px] overflow-y-auto space-y-0.5 rounded-lg border border-border p-1">
              {filteredCountries.map(country => (
                <button
                  key={country.code}
                  onClick={() => handleCountrySelect(country)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                    selectedCountry?.code === country.code ? "bg-primary/10 text-primary" : "hover:bg-muted/50 text-foreground"
                  }`}
                >
                  <Globe size={12} className={selectedCountry?.code === country.code ? "text-primary" : "text-muted-foreground"} />
                  <span className="text-xs font-semibold flex-1">{country.name}</span>
                  <span className="text-[9px] text-muted-foreground">{country.cities.length} cities</span>
                  <ChevronRight size={10} className="text-muted-foreground" />
                </button>
              ))}
              {filteredCountries.length === 0 && (
                <p className="text-center text-xs text-muted-foreground py-4">No countries match "{search}"</p>
              )}
            </div>
          )}

          {/* City List (Multi-select) */}
          {step === "city" && selectedCountry && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 px-1">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                  Select destinations in {selectedCountry.name}
                </span>
                {selectedCities.length > 0 && (
                  <span className="ml-auto rounded-full bg-primary/10 px-1.5 py-0.5 text-[8px] font-bold text-primary">
                    {selectedCities.length} selected
                  </span>
                )}
              </div>
              <div className="max-h-[180px] overflow-y-auto space-y-0.5 rounded-lg border border-border p-1">
                {filteredCities.map(city => {
                  const isSelected = selectedCities.includes(city.name);
                  return (
                    <button
                      key={city.name}
                      onClick={() => handleCityToggle(city.name)}
                      className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                        isSelected ? "bg-nexuz-green/10 text-nexuz-green" : "hover:bg-muted/50 text-foreground"
                      }`}
                    >
                      <div className={`flex h-4 w-4 items-center justify-center rounded border transition ${
                        isSelected ? "border-nexuz-green bg-nexuz-green" : "border-border"
                      }`}>
                        {isSelected && <Check size={10} className="text-white" />}
                      </div>
                      <MapPin size={10} className={isSelected ? "text-nexuz-green" : "text-muted-foreground"} />
                      <span className="text-xs font-semibold">{city.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Map View */}
          {step === "map" && renderMap()}

          {/* Selected Route Preview + Confirm */}
          {selectedCities.length > 0 && (
            <div className="space-y-1.5">
              <div className="rounded-lg border border-nexuz-green/20 bg-nexuz-green/5 px-3 py-2">
                <div className="flex items-center gap-1.5 mb-1">
                  <MapPin size={10} className="text-nexuz-green" />
                  <span className="text-[9px] font-bold text-nexuz-green uppercase tracking-wider">Route Preview</span>
                </div>
                <p className="text-xs font-semibold text-foreground">
                  {ORIGIN_CITY.name} → {selectedCities.join(" → ")}
                </p>
                <p className="text-[9px] text-muted-foreground mt-0.5">
                  {selectedCountry?.name} · {selectedCities.length} stop{selectedCities.length > 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={handleConfirm}
                className="w-full rounded-lg bg-nexuz-green/15 border border-nexuz-green/20 px-3 py-2 text-xs font-bold text-nexuz-green hover:bg-nexuz-green/25 transition flex items-center justify-center gap-1.5"
              >
                <Check size={12} /> Confirm Route
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default POLPODSelector;
