import React from 'react';
import { ViewMode } from '../types';

interface HeaderProps {
  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;
  onDownload: () => void;
  hasProject: boolean;
  toggleSidebar: () => void;
  saveStatus: 'saved' | 'saving' | 'unsaved';
}

const Header: React.FC<HeaderProps> = ({ 
  viewMode, 
  setViewMode, 
  onDownload, 
  hasProject,
  toggleSidebar,
  saveStatus
}) => {
  return (
    <header className="h-14 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button onClick={toggleSidebar} className="lg:hidden text-slate-400 p-1 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
        
        {/* Mac style traffic dots */}
        <div className="flex gap-1.5 mr-2 md:mr-4">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500/80 shadow-[0_0_5px_rgba(239,68,68,0.3)]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 shadow-[0_0_5px_rgba(234,179,8,0.3)]"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-green-500/80 shadow-[0_0_5px_rgba(34,197,94,0.3)]"></div>
        </div>

        <div className="flex items-center gap-3">
          <h1 className="text-white font-extrabold tracking-tight text-lg md:text-xl">
            Velora <span className="text-blue-500">AI</span>
          </h1>
          
          {/* Save Status Indicator */}
          <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-800/50 border border-slate-700/50">
            <div className={`w-1.5 h-1.5 rounded-full ${
              saveStatus === 'saved' ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 
              saveStatus === 'saving' ? 'bg-blue-500 animate-pulse' : 
              'bg-amber-500'
            }`} />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="bg-slate-800/80 rounded-lg p-1 flex items-center border border-slate-700/50">
          <button 
            onClick={() => setViewMode('preview')}
            className={`px-3 md:px-4 py-1.5 rounded-md text-xs md:text-sm font-bold transition-all ${
              viewMode === 'preview' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Preview
          </button>
          <button 
            onClick={() => setViewMode('code')}
            className={`px-3 md:px-4 py-1.5 rounded-md text-xs md:text-sm font-bold transition-all ${
              viewMode === 'code' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Code
          </button>
        </div>

        <button 
          onClick={onDownload}
          disabled={!hasProject}
          className="ml-1 md:ml-2 p-2 md:px-4 md:py-2 bg-slate-100 hover:bg-white text-slate-900 rounded-lg text-sm font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed shadow-xl active:scale-95 flex items-center justify-center"
          title="Download Code"
        >
          <svg className="w-5 h-5 md:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span className="hidden md:inline">Download</span>
        </button>
      </div>
    </header>
  );
};

export default Header;