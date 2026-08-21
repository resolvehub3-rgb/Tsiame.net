import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Settings, Shield, Bell, Moon, Sun, Lock, X, Check, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { changeAppLanguage } from '../../i18n';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { t, i18n } = useTranslation();
  const { profile, user, updateUserProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [councilDecreeAlerts, setCouncilDecreeAlerts] = useState(true);
  const [clanPrivacy, setClanPrivacy] = useState<'public' | 'community' | 'only_me'>('community');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const currentLang = (i18n.language && i18n.language.startsWith('ee')) ? 'ee' : 'en';

  if (!isOpen) return null;

  const handleLanguageChange = (lang: 'en' | 'ee') => {
    changeAppLanguage(lang);
  };

  const handleSave = async () => {
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
              {t('settings.title', 'Settings & Preferences')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Selection: English & Ewe (Èʋegbe) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-500" />
              {t('settings.languageTitle', 'Language / Gbegbɔgblɔ')}
            </h3>
            <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded-full">
              {currentLang === 'ee' ? 'Èʋegbe Miatɔ' : 'English'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('settings.languageDesc', 'Choose your preferred dialect interface (English / Èʋegbe)')}
          </p>
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => handleLanguageChange('en')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-semibold text-xs transition cursor-pointer ${
                currentLang === 'en'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600'
              }`}
            >
              <span>🇬🇭</span>
              <span>English</span>
              {currentLang === 'en' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange('ee')}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg font-semibold text-xs transition cursor-pointer ${
                currentLang === 'ee'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-600'
              }`}
            >
              <span>🇬🇭</span>
              <span>Èʋegbe (Ewe)</span>
              {currentLang === 'ee' && <Check className="w-3.5 h-3.5 ml-auto" />}
            </button>
          </div>
        </div>

        {/* Display / Appearance */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {t('settings.appearanceTitle', 'Appearance & Theme')}
          </h3>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
            <div className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-amber-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-600" />
              )}
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {t('common.theme', 'Theme Mode')}
                </div>
                <div className="text-[11px] text-slate-400">
                  {t('settings.appearanceDesc', 'Currently using')} {theme === 'dark' ? t('common.dark', 'Dark') : t('common.light', 'Light')}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-700 text-xs font-semibold shadow-xs border border-slate-200 dark:border-slate-600 cursor-pointer"
            >
              {t('settings.switchTo', 'Switch to')} {theme === 'dark' ? t('common.light', 'Light') : t('common.dark', 'Dark')}
            </button>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {t('settings.notificationsTitle', 'Notifications')}
          </h3>
          <div className="space-y-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-slate-700 dark:text-slate-200 font-medium">
                {t('settings.councilAlerts', 'Traditional Council Urgent Bulletins')}
              </span>
              <input
                type="checkbox"
                checked={councilDecreeAlerts}
                onChange={(e) => setCouncilDecreeAlerts(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-slate-200 dark:border-slate-700/50">
              <span className="text-slate-700 dark:text-slate-200 font-medium">
                {t('settings.messageAlerts', 'Direct Messages & Mentions')}
              </span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Privacy & Visibility */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {t('settings.privacyTitle', 'Default Post Visibility')}
          </h3>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 text-xs">
            <div className="flex gap-2">
              {(['community', 'public', 'only_me'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setClanPrivacy(mode)}
                  className={`flex-1 py-2 px-2.5 rounded-lg font-semibold capitalize transition cursor-pointer text-center ${
                    clanPrivacy === mode
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mode === 'community'
                    ? t('feed.community', 'Tsiame Community')
                    : mode === 'public'
                    ? t('feed.public', 'Public')
                    : t('feed.onlyMe', 'Only Me')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs text-emerald-500 font-semibold">
            {savedSuccess && `✓ ${t('common.saved', 'Preferences saved successfully!')}`}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              {t('common.close', 'Close')}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md cursor-pointer"
            >
              {t('settings.savePreferences', 'Save Preferences')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
