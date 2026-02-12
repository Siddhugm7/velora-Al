
import React, { useState } from 'react';
import { Settings } from '../types';

interface SettingsModalProps {
  settings: Settings;
  onSave: (s: Settings) => void;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onSave, onClose }) => {
  const [localSettings, setLocalSettings] = useState<Settings>({ ...settings });

  const handleSave = () => {
    onSave(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Content */}
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-xl font-bold text-white">API Settings</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">API URL</label>
            <input 
              type="text"
              value={localSettings.apiUrl}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, apiUrl: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="https://openrouter.ai/api/v1/chat/completions"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">API Key</label>
            <input 
              type="password"
              value={localSettings.apiKey}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, apiKey: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="sk-or-..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1.5">Model ID</label>
            <input 
              type="text"
              value={localSettings.modelId}
              onChange={(e) => setLocalSettings(prev => ({ ...prev, modelId: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-slate-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
              placeholder="deepseek/deepseek-r1:free"
            />
          </div>

          <div className="bg-blue-900/20 border border-blue-800/50 p-3 rounded-lg mt-4">
            <p className="text-xs text-blue-300">
              Get your key from <a href="https://openrouter.ai" target="_blank" className="underline font-bold">openrouter.ai</a>. 
              The default free model (DeepSeek R1) is highly recommended for best results.
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-slate-950/50 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="flex-1 px-4 py-2 rounded-lg text-sm font-bold bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg shadow-blue-900/20"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
