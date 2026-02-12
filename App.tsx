
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Project, Settings, ViewMode, Message } from './types';
import { DEFAULT_SETTINGS, SYSTEM_PROMPT, INITIAL_HTML } from './constants';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MainView from './components/MainView';
import Footer from './components/Footer';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('ab_projects');
    const parsed = saved ? JSON.parse(saved) : [];
    
    if (parsed.length === 0) {
      const firstProject: Project = {
        id: 'initial-project',
        name: 'Project 1',
        html: INITIAL_HTML,
        chatHistory: [],
        createdAt: Date.now()
      };
      return [firstProject];
    }
    return parsed;
  });
  
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(() => {
    const savedId = localStorage.getItem('ab_current_project_id');
    const savedProjects = localStorage.getItem('ab_projects');
    const parsedProjects = savedProjects ? JSON.parse(savedProjects) : [];
    
    if (savedId && parsedProjects.some((p: Project) => p.id === savedId)) {
      return savedId;
    }
    
    if (parsedProjects.length > 0) {
      return parsedProjects[0].id;
    }
    
    return parsedProjects.length > 0 ? parsedProjects[0].id : 'initial-project';
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('ab_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  useEffect(() => {
    localStorage.setItem('ab_current_project_id', currentProjectId || '');
  }, [currentProjectId]);

  useEffect(() => {
    localStorage.setItem('ab_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    setSaveStatus('unsaved');
    const timer = setTimeout(() => {
      setSaveStatus('saving');
      try {
        localStorage.setItem('ab_projects', JSON.stringify(projects));
        setTimeout(() => setSaveStatus('saved'), 600);
      } catch (e) {
        console.error("Auto-save failed:", e);
        setSaveStatus('unsaved');
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [projects]);

  const currentProject = projects.find(p => p.id === currentProjectId) || null;

  const handleSelectProject = (id: string) => {
    setCurrentProjectId(id);
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  };

  const handleNewProject = useCallback(() => {
    const id = Date.now().toString();
    const newProject: Project = {
      id,
      name: `Project ${projects.length + 1}`,
      html: INITIAL_HTML,
      chatHistory: [],
      createdAt: Date.now()
    };
    setProjects(prev => [newProject, ...prev]);
    setCurrentProjectId(id);
    setViewMode('preview');
    if (window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
  }, [projects.length]);

  const handleUpdateProject = useCallback((id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  }, []);

  const handleDeleteProject = useCallback((id: string) => {
    const projectToDelete = projects.find(p => p.id === id);
    if (!projectToDelete) return;

    if (!window.confirm(`Are you sure you want to delete "${projectToDelete.name}"?`)) {
      return;
    }

    const remaining = projects.filter(p => p.id !== id);
    
    // If no projects are left, we must create a fresh one
    if (remaining.length === 0) {
      const resetProject: Project = {
        id: 'initial-' + Date.now(),
        name: 'Project 1',
        html: INITIAL_HTML,
        chatHistory: [],
        createdAt: Date.now()
      };
      setProjects([resetProject]);
      setCurrentProjectId(resetProject.id);
      return;
    }

    // Set projects first
    setProjects(remaining);

    // If we are deleting the currently active project, switch to the first available one
    if (currentProjectId === id) {
      setCurrentProjectId(remaining[0].id);
    }
  }, [projects, currentProjectId]);

  const sendMessage = async (input: string) => {
    if (!settings.apiKey) {
      alert("Please enter your API Key in Settings first.");
      setIsSettingsOpen(true);
      return;
    }

    let targetProjectId = currentProjectId;
    
    if (!targetProjectId) {
      const id = Date.now().toString();
      const newProject: Project = {
        id,
        name: `Project ${projects.length + 1}`,
        html: INITIAL_HTML,
        chatHistory: [],
        createdAt: Date.now()
      };
      setProjects(prev => [newProject, ...prev]);
      setCurrentProjectId(id);
      targetProjectId = id;
    }

    const activeProject = projects.find(p => p.id === targetProjectId);
    
    setIsLoading(true);
    const userMsg: Message = { role: 'user', content: input };
    const updatedHistory = activeProject ? [...activeProject.chatHistory, userMsg] : [userMsg];

    try {
      const response = await fetch(settings.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${settings.apiKey}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Velora AI'
        },
        body: JSON.stringify({
          model: settings.modelId,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...updatedHistory.slice(-10)
          ]
        })
      });

      const text = await response.text();
      
      if (!response.ok) {
        alert("API Error: " + text);
        setIsLoading(false);
        return;
      }

      const data = JSON.parse(text);
      const aiContent = data.choices[0]?.message?.content || "";
      const cleanedHtml = aiContent.replace(/```html|```/g, '').trim();
      const aiMsg: Message = { role: 'assistant', content: aiContent };
      
      handleUpdateProject(targetProjectId!, {
        html: cleanedHtml,
        chatHistory: [...updatedHistory, aiMsg]
      });

    } catch (err: any) {
      alert("Network or Parsing Error: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!currentProject) return;
    const blob = new Blob([currentProject.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentProject.name.replace(/\s+/g, '_').toLowerCase()}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full w-full overflow-hidden relative">
      <Sidebar 
        projects={projects}
        currentProjectId={currentProjectId}
        onSelect={handleSelectProject}
        onNew={handleNewProject}
        onDelete={handleDeleteProject}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="flex flex-col flex-1 min-w-0 bg-slate-900 z-10">
        <Header 
          viewMode={viewMode}
          setViewMode={setViewMode}
          onDownload={handleDownload}
          hasProject={!!currentProject}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          saveStatus={saveStatus}
        />
        
        <main className="flex-1 relative overflow-hidden bg-slate-800 m-2 rounded-lg border border-slate-700 shadow-2xl">
          {currentProject ? (
            <MainView 
              viewMode={viewMode}
              html={currentProject.html}
              onHtmlChange={(newHtml) => handleUpdateProject(currentProject.id, { html: newHtml })}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4 p-6 text-center">
               <div className="w-24 h-24 mb-4 relative">
                  <div className="absolute inset-0 bg-blue-500 rounded-full blur-2xl opacity-20 animate-pulse"></div>
                  <svg className="relative w-full h-full text-blue-500/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
               </div>
               <h2 className="text-2xl font-bold text-slate-300">Welcome to Velora AI</h2>
               <p className="text-slate-500 max-w-xs">Start a new project to generate stunning, responsive websites with AI.</p>
               <button 
                 onClick={handleNewProject}
                 className="mt-4 px-10 py-4 bg-blue-600 hover:bg-blue-500 rounded-full text-white font-bold transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] active:scale-95"
               >
                 + New Project
               </button>
            </div>
          )}
        </main>

        <Footer 
          onSend={sendMessage}
          isLoading={isLoading}
        />
      </div>

      {isSettingsOpen && (
        <SettingsModal 
          settings={settings}
          onSave={setSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
