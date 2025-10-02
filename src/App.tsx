import { useState, useEffect } from 'react';
import { Power, Globe, Settings, Shield, MapPin, Clock, XCircle } from 'lucide-react';
import { VPNService } from './services/vpn';
import { LocationSelector } from './components/LocationSelector';
import { SettingsPanel } from './components/SettingsPanel';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string | null>(null);
  const [vpnStatus, setVpnStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [showSettings, setShowSettings] = useState(false);
  const [showLocations, setShowLocations] = useState(false);
  const [connectionTime, setConnectionTime] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkVPNStatus();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConnected) {
      interval = setInterval(() => {
        setConnectionTime(prev => prev + 1);
      }, 1000);
    } else {
      setConnectionTime(0);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  const checkVPNStatus = async () => {
    try {
      const status = await VPNService.getStatus();
      setIsConnected(status.connected);
      setVpnStatus(status.connected ? 'connected' : 'disconnected');
      setCurrentLocation(status.location);
    } catch (err) {
      console.error('Failed to check VPN status:', err);
    }
  };

  const handleConnect = async () => {
    setIsConnecting(true);
    setVpnStatus('connecting');
    setError(null);

    try {
      await VPNService.connect(currentLocation);
      setIsConnected(true);
      setVpnStatus('connected');
    } catch (err: any) {
      setError(err.message || 'Connection failed');
      setVpnStatus('disconnected');
      setIsConnected(false);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      await VPNService.disconnect();
      setIsConnected(false);
      setVpnStatus('disconnected');
      setCurrentLocation(null);
    } catch (err: any) {
      setError(err.message || 'Disconnect failed');
    } finally {
      setIsConnecting(false);
    }
  };


  const handleLocationSelect = async (location: string) => {
    setCurrentLocation(location);
    setShowLocations(false);

    if (isConnected) {
      setIsConnecting(true);
      try {
        await VPNService.disconnect();
        await VPNService.connect(location);
      } catch (err: any) {
        setError(err.message || 'Failed to change location');
      } finally {
        setIsConnecting(false);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Shield className="w-8 h-8" />
                <h1 className="text-2xl font-bold">AdGuard VPN</h1>
              </div>
              <button
                onClick={() => setShowSettings(true)}
                className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              >
                <Settings className="w-6 h-6" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm opacity-90">
              <div className={`w-2 h-2 rounded-full ${
                vpnStatus === 'connected' ? 'bg-white' :
                vpnStatus === 'connecting' ? 'bg-yellow-300 animate-pulse' :
                'bg-white/40'
              }`} />
              <span className="font-medium">
                {vpnStatus === 'connected' ? 'Protected' :
                 vpnStatus === 'connecting' ? 'Connecting...' :
                 'Not Protected'}
              </span>
            </div>
          </div>

          {/* Status Display */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Connection Button */}
            <div className="flex flex-col items-center mb-6">
              <button
                onClick={handleConnect}
                disabled={isConnecting || isConnected}
                className={`w-32 h-32 rounded-full flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 shadow-lg ${
                  isConnected
                    ? 'bg-gradient-to-br from-green-500 to-emerald-600 opacity-75 cursor-not-allowed'
                    : 'bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
                } ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Power className={`w-16 h-16 text-white ${isConnecting ? 'animate-pulse' : ''}`} />
              </button>
              <p className="mt-4 text-lg font-semibold text-slate-700">
                {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Connect'}
              </p>
            </div>

            {/* Disconnect Button */}
            <div className="mb-4">
              <button
                onClick={handleDisconnect}
                disabled={isConnecting || !isConnected}
                className={`w-full p-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
                  isConnected && !isConnecting
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <XCircle className="w-5 h-5" />
                <span className="font-medium">Disconnect</span>
              </button>
            </div>

            {/* Location Selector */}
            <button
              onClick={() => setShowLocations(true)}
              className="w-full p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors mb-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-slate-600" />
                <div className="text-left">
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-800">
                    {currentLocation || 'Fastest Server'}
                  </p>
                </div>
              </div>
              <Globe className="w-5 h-5 text-slate-400" />
            </button>

            {/* Connection Time */}
            {isConnected && (
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-slate-600">Connection Time</span>
                </div>
                <span className="font-mono font-medium text-green-700">
                  {formatTime(connectionTime)}
                </span>
              </div>
            )}

          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-sm text-slate-500">
          <p>AdGuard VPN CLI Interface</p>
        </div>
      </div>

      {/* Modals */}
      {showLocations && (
        <LocationSelector
          currentLocation={currentLocation}
          onSelect={handleLocationSelect}
          onClose={() => setShowLocations(false)}
        />
      )}

      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}

export default App;

