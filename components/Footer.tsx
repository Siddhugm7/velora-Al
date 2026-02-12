
import React, { useState, useRef, useEffect } from 'react';

interface FooterProps {
  onSend: (text: string) => void;
  isLoading: boolean;
}

const Footer: React.FC<FooterProps> = ({ onSend, isLoading }) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      // Use navigator.language to support user's local language (e.g., Hindi, English, etc.)
      recognition.lang = navigator.language || 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setInput(prev => {
            const spacing = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
            return prev + spacing + finalTranscript;
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        recognitionRef.current.stop();
        setTimeout(() => recognitionRef.current.start(), 100);
      }
    }
  };

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSend(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [input]);

  return (
    <footer className="shrink-0 p-4 pt-0 bg-slate-900">
      <div className="max-w-4xl mx-auto relative group">
        <div className={`absolute -inset-0.5 bg-gradient-to-r ${isListening ? 'from-red-500 to-orange-500 animate-pulse' : 'from-blue-500 to-indigo-500'} rounded-xl blur opacity-25 group-focus-within:opacity-50 transition duration-1000`}></div>
        <div className={`relative flex items-end gap-2 p-2 rounded-xl border transition-colors duration-300 ${isListening ? 'bg-slate-800 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'bg-slate-800 border-slate-700'}`}>
          
          <button
            onClick={toggleListening}
            type="button"
            title={isListening ? "Stop listening" : "Voice command (Speaks in your language)"}
            className={`p-2.5 rounded-lg transition-all flex items-center justify-center shrink-0 ${
              isListening 
              ? 'text-red-400 bg-red-500/10 hover:bg-red-500/20' 
              : 'text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            {isListening ? (
               <div className="relative">
                  <div className="absolute -inset-1 bg-red-500 rounded-full animate-ping opacity-20"></div>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                    <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
                  </svg>
               </div>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>

          <textarea 
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? "Listening... Speak in any language" : "Describe in any language (Hindi, English...)"}
            className={`flex-1 bg-transparent text-slate-100 p-2 focus:outline-none resize-none max-h-[200px] text-sm md:text-base ${isListening ? 'placeholder-red-400/50' : 'placeholder-slate-500'}`}
            disabled={isLoading}
          />

          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className={`p-2.5 rounded-lg transition-all flex items-center justify-center ${
              isLoading || !input.trim() 
              ? 'text-slate-500 cursor-not-allowed' 
              : 'text-blue-400 hover:bg-slate-700 hover:text-blue-300'
            }`}
          >
            {isLoading ? (
              <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-6 h-6 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path>
              </svg>
            )}
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-600 mt-2 uppercase tracking-widest font-bold">
          {isListening ? "Multilingual Voice Active" : "Supports Hindi, Hinglish & more"}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
