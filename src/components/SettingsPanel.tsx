import { useState } from 'react';
import { X, Info, Shield, Zap, Globe } from 'lucide-react';

interface SettingsPanelProps {
  onClose: () => void;
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const [autoConnect, setAutoConnect] = useState(false);
  const [killSwitch, setKillSwitch] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Settings</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        {/* Settings List */}
        <div className="p-6 space-y-4">
          {/* Auto Connect */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Zap className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Auto Connect</p>
                <p className="text-sm text-slate-500">Connect on startup</p>
              </div>
            </div>
            <button
              onClick={() => setAutoConnect(!autoConnect)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                autoConnect ? 'bg-green-500' : 'bg-slate-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  autoConnect ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* Kill Switch */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Shield className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">Kill Switch</p>
                <p className="text-sm text-slate-500">Block internet if VPN drops</p>
              </div>
            </div>
            <button
              onClick={() => setKillSwitch(!killSwitch)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                killSwitch ? 'bg-green-500' : 'bg-slate-300'
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  killSwitch ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>

          {/* About */}
          <button className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Info className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-slate-800">About</p>
                <p className="text-sm text-slate-500">Version & Info</p>
              </div>
            </div>
          </button>

          {/* AdGuard Website */}
          <a
            href="https://adguard-vpn.com"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Globe className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-slate-800">AdGuard Website</p>
                <p className="text-sm text-slate-500">Visit official site</p>
              </div>
            </div>
          </a>

        </div>
      </div>
    </div>
  );
}
