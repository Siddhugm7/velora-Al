
import React from 'react';
import { ViewMode } from '../types';

interface MainViewProps {
  viewMode: ViewMode;
  html: string;
  onHtmlChange: (val: string) => void;
}

const MainView: React.FC<MainViewProps> = ({ viewMode, html, onHtmlChange }) => {
  if (viewMode === 'code') {
    return (
      <div className="h-full w-full relative">
        <textarea 
          className="w-full h-full bg-slate-950 text-slate-300 p-6 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/30"
          value={html}
          onChange={(e) => onHtmlChange(e.target.value)}
          spellCheck={false}
        />
        <div className="absolute top-4 right-6 text-xs text-slate-600 bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
          Editable Source
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-white">
      <iframe 
        id="preview-frame"
        srcDoc={html}
        className="w-full h-full border-none"
        title="preview"
        sandbox="allow-scripts"
      />
    </div>
  );
};

export default MainView;
