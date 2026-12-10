import React, { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { useLanguage } from './LanguageContext.tsx';

export interface TerminalMessage {
  role: string;
  content: string;
  time?: string;
  [key: string]: unknown;
}

export interface TerminalHistoryEntry {
  id: number;
  messages: TerminalMessage[];
  timestamp: string;
}

export interface TerminalContextValue {
  isTerminalPopupOpen: boolean;
  setIsTerminalPopupOpen: React.Dispatch<React.SetStateAction<boolean>>;
  messages: TerminalMessage[];
  setMessages: React.Dispatch<React.SetStateAction<TerminalMessage[]>>;
  input: string;
  setInput: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  historyList: TerminalHistoryEntry[];
  setHistoryList: React.Dispatch<React.SetStateAction<TerminalHistoryEntry[]>>;
  effort: string;
  setEffort: React.Dispatch<React.SetStateAction<string>>;
  getCurrentTime: () => string;
  initialMsg: TerminalMessage;
}

const TerminalContext = createContext<TerminalContextValue | null>(null);

export const TerminalProvider = ({ children }: { children: React.ReactNode }) => {
  const { language, t } = useLanguage();
  const [isTerminalPopupOpen, setIsTerminalPopupOpen] = useState(false);

  const getCurrentTime = useCallback(() => {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }, []);

  const initialMsg = useMemo(() => ({
    role: 'system',
    content: t('lab.welcome'),
    time: getCurrentTime()
  }), [t, getCurrentTime]);

  const [messages, setMessages] = useState<TerminalMessage[]>(() => {
    try {
      const active = localStorage.getItem('terminal_active_convo');
      if (active) {
        const parsed = JSON.parse(active);
        const parsedMessages = parsed as TerminalMessage[];
        if (parsedMessages && parsedMessages.length > 1) {
           const savedHist = localStorage.getItem('terminal_history_list');
           let hist = (savedHist ? JSON.parse(savedHist) : []) as TerminalHistoryEntry[];
           hist = [{ id: Date.now(), messages: parsedMessages, timestamp: new Date().toLocaleTimeString('id-ID') }, ...hist].slice(0, 50);
           localStorage.setItem('terminal_history_list', JSON.stringify(hist));
        }
        localStorage.removeItem('terminal_active_convo');
      }
    } catch {}
    return [initialMsg];
  });

  // Update the untouched initial greeting when language toggles
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'system') {
        const welcome = t('lab.welcome');
        if (prev[0].content !== welcome) {
          return [{ ...prev[0], content: welcome }];
        }
      }
      return prev;
    });
  }, [language, t]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [historyList, setHistoryList] = useState<TerminalHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('terminal_history_list');
      if (saved) return JSON.parse(saved) as TerminalHistoryEntry[];
    } catch {}
    return [];
  });
  
  const [effort, setEffort] = useState('auto');

  // Sync to local storage with try-catch safety
  useEffect(() => {
    try {
      if (messages.length > 0) {
        localStorage.setItem('terminal_active_convo', JSON.stringify(messages));
      }
    } catch {}
  }, [messages]);

  useEffect(() => {
    try {
      localStorage.setItem('terminal_history_list', JSON.stringify(historyList));
    } catch {}
  }, [historyList]);

  const contextValue = useMemo(() => ({
    isTerminalPopupOpen, setIsTerminalPopupOpen,
    messages, setMessages,
    input, setInput,
    isLoading, setIsLoading,
    historyList, setHistoryList,
    effort, setEffort,
    getCurrentTime, initialMsg
  }), [isTerminalPopupOpen, messages, input, isLoading, historyList, effort, getCurrentTime, initialMsg]);

  return (
    <TerminalContext.Provider value={contextValue}>
      {children}
    </TerminalContext.Provider>
  );
};

export const useTerminal = (): TerminalContextValue => useContext(TerminalContext) as TerminalContextValue;
