import { useState, useEffect } from 'react';
import { X, Search, MapPin, Zap } from 'lucide-react';
import { VPNService } from '../services/vpn';

interface Location {
  name: string;
  country: string;
  ping?: number;
}

interface LocationSelectorProps {
  currentLocation: string | null;
  onSelect: (location: string) => void;
  onClose: () => void;
}

export function LocationSelector({ currentLocation, onSelect, onClose }: LocationSelectorProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
    try {
      const locs = await VPNService.getLocations();
      setLocations(locs);
    } catch (err) {
      console.error('Failed to load locations:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLocations = locations.filter(loc =>
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Select Location</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-slate-200">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Locations List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {/* Fastest Server Option */}
          <button
            onClick={() => onSelect('')}
            className={`w-full p-4 rounded-xl transition-all hover:shadow-md ${
              !currentLocation
                ? 'bg-green-50 border-2 border-green-500'
                : 'bg-slate-50 hover:bg-slate-100 border-2 border-transparent'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${
                  !currentLocation ? 'bg-green-500' : 'bg-slate-300'
                }`}>
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-slate-800">Fastest Server</p>
                  <p className="text-sm text-slate-500">Auto-select optimal location</p>
                </div>
              </div>
              {!currentLocation && (
                <div className="w-3 h-3 bg-green-500 rounded-full" />
              )}
            </div>
          </button>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500" />
            </div>
          ) : filteredLocations.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No locations found</p>
            </div>
          ) : (
            filteredLocations.map((location) => (
              <button
                key={location.name}
                onClick={() => onSelect(location.name)}
                className={`w-full p-4 rounded-xl transition-all hover:shadow-md ${
                  currentLocation === location.name
                    ? 'bg-green-50 border-2 border-green-500'
                    : 'bg-slate-50 hover:bg-slate-100 border-2 border-transparent'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      currentLocation === location.name ? 'bg-green-500' : 'bg-slate-300'
                    }`}>
                      <MapPin className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-slate-800">{location.name}</p>
                      <p className="text-sm text-slate-500">{location.country}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {location.ping && (
                      <span className="text-sm text-slate-600">{location.ping}ms</span>
                    )}
                    {currentLocation === location.name && (
                      <div className="w-3 h-3 bg-green-500 rounded-full" />
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

