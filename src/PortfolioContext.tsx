import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import en from './locale/en.json';
import vi from './locale/vi.json';

const localeMessages = { en, vi } as const;
type Language = keyof typeof localeMessages;
type Messages = (typeof localeMessages)[Language];

type PortfolioContextValue = {
    language: Language;
    changeLanguage: (nextLanguage: Language) => void;
    messages: Messages;
    t: (key: string) => string;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

type PortfolioProviderProps = {
    children: ReactNode;
};

export function PortfolioProvider({ children }: PortfolioProviderProps) {
    const [language, setLanguage] = useState<Language>(() => localStorage.getItem('site-language') === 'vi' ? 'vi' : 'en');

    useEffect(() => {
        document.documentElement.lang = language;
        document.title = localeMessages[language].meta.title;
        const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
        if (description) description.content = localeMessages[language].meta.description;
    }, [language]);

    const changeLanguage = useCallback((nextLanguage: Language) => {
        setLanguage(nextLanguage);
        localStorage.setItem('site-language', nextLanguage);
    }, []);

    const translate = useCallback((key: string) => {
        const value = key.split('.').reduce<unknown>((current, part) => (
            typeof current === 'object' && current !== null && part in current
                ? Reflect.get(current, part)
                : undefined
        ), localeMessages[language]);
        if (typeof value !== 'string') {
            throw new Error(`Missing ${language} translation: ${key}`);
        }
        return value;
    }, [language]);

    const value = useMemo(() => ({
        language,
        changeLanguage,
        messages: localeMessages[language],
        t: translate
    }), [language, changeLanguage, translate]);

    return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
    const context = useContext(PortfolioContext);
    if (!context) {
        throw new Error('usePortfolio must be used within a PortfolioProvider');
    }
    return context;
}
