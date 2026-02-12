
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Project } from '../types';

interface SidebarProps {
  projects: Project[];
  currentProjectId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  toggleSidebar: () => void;
}

type SortOption = 'newest' | 'oldest' | 'name';

const Sidebar: React.FC<SidebarProps> = ({ 
  projects, 
  currentProjectId, 
  onSelect, 
  onNew, 
  onDelete, 
  onOpenSettings,
  isOpen,
  toggleSidebar
}) => {
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  const sortedProjects = useMemo(() => {
    const sorted = [...projects];
    switch (sortBy) {
      case 'newest':
        return sorted.sort((a, b) => b.createdAt - a.createdAt);
      case 'oldest':
        return sorted.sort((a, b) => a.createdAt - b.createdAt);
      case 'name':
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default:
        return sorted;
    }
  }, [projects, sortBy]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) {
        setIsSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getSortLabel = (val: SortOption) => {
    switch(val) {
      case 'newest': return 'Newest';
      case 'oldest': return 'Oldest';
      case 'name': return 'A-Z';
    }
  };

  return (
    <aside className={`
      fixed lg:relative inset-y-0 left-0 z-40
      ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-0'} 
      transition-all duration-300 ease-in-out
      flex flex-col bg-slate-950 border-r border-slate-800 overflow-hidden shrink-0
    `}>
      <div className="p-4 flex flex-col h-full w-64">
        {/* Mobile Close Button */}
        <div className="flex justify-end lg:hidden mb-2">
          <button onClick={toggleSidebar} className="p-2 text-slate-500 hover:text-white" type="button">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button 
          onClick={onNew}
          type="button"
          className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 mb-6 whitespace-nowrap"
        >
          <span className="text-2xl leading-none">+</span> New Project
        </button>

        <div className="flex-1 overflow-y-auto space-y-1 pr-2 relative">
          <div className="flex items-center justify-between px-2 mb-3 sticky top-0 bg-slate-950 z-10 py-1">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Projects</h3>
            
            <div className="relative" ref={sortMenuRef}>
               <button 
                 onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
                 type="button"
                 className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-300 font-bold uppercase transition-colors"
               >
                 {getSortLabel(sortBy)}
                 <svg className={`w-3 h-3 transition-transform ${isSortMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                 </svg>
               </button>

               {isSortMenuOpen && (
                 <div className="absolute right-0 mt-1 w-32 bg-slate-900 border border-slate-800 rounded-lg shadow-2xl z-20 py-1 overflow-hidden">
                   {(['newest', 'oldest', 'name'] as SortOption[]).map((option) => (
                     <button
                       key={option}
                       type="button"
                       onClick={() => {
                         setSortBy(option);
                         setIsSortMenuOpen(false);
                       }}
                       className={`w-full text-left px-3 py-2 text-[11px] font-bold uppercase transition-colors ${
                         sortBy === option ? 'text-blue-400 bg-blue-400/10' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                       }`}
                     >
                       {getSortLabel(option)}
                     </button>
                   ))}
                 </div>
               )}
            </div>
          </div>

          {sortedProjects.length === 0 ? (
            <p className="text-slate-600 text-sm italic px-2">No projects yet...</p>
          ) : (
            sortedProjects.map(p => (
              <div 
                key={p.id}
                className={`group flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition-all ${
                  currentProjectId === p.id ? 'bg-blue-600/10 text-blue-400 ring-1 ring-blue-500/30' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
                onClick={() => onSelect(p.id)}
              >
                <span className="truncate flex-1 text-sm font-semibold pr-2">{p.name}</span>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation(); // Very important to prevent selecting the project while deleting
                    onDelete(p.id);
                  }}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors flex-shrink-0"
                  title="Delete Project"
                >
                  <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="pt-4 mt-4 border-t border-slate-800">
          <button 
            onClick={onOpenSettings}
            type="button"
            className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-400 hover:bg-slate-900 hover:text-white transition-colors group"
          >
            <svg className="w-5 h-5 group-hover:rotate-45 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="font-bold">Settings</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
