'use client';

import React from 'react';
import { LANGUAGES, LANGUAGE_LABELS } from '@/constants';
import type { Language } from '@/types';

interface LanguageSelectorProps {
  selectedLanguage: Language;
  onLanguageChange: (language: Language) => void;
  disabled?: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  selectedLanguage,
  onLanguageChange,
  disabled = false,
}) => {
  const languageOptions = Object.entries(LANGUAGES).map(([key, value]) => ({
    value: value as Language,
    label: LANGUAGE_LABELS[key as keyof typeof LANGUAGE_LABELS],
    icon: getLanguageIcon(value as Language),
  }));

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="language" className="text-sm font-medium text-gray-400">
        Language:
      </label>
      <div className="relative">
        <select
          id="language"
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value as Language)}
          disabled={disabled}
          className={`
            appearance-none bg-gray-700 text-white px-4 py-2 pr-10 rounded-lg
            border border-gray-600 focus:border-blue-500 focus:ring-1 focus:ring-blue-500
            outline-none cursor-pointer transition-colors
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600'}
          `}
        >
          {languageOptions.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.icon} {lang.label}
            </option>
          ))}
        </select>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          ▼
        </div>
      </div>
    </div>
  );
};

function getLanguageIcon(language: Language): string {
  const icons: Record<Language, string> = {
    C: '🔵',
    CPP: '🔷',
    JAVA: '☕',
    PYTHON: '🐍',
  };
  return icons[language] || '📝';
}

export default LanguageSelector;