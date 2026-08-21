import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Bell,
  MessageSquare,
  Sun,
  Moon,
  Shield,
  LogOut,
  User,
  Plus,
  Settings,
  Flame,
  Menu,
  Globe
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import { Avatar } from './Avatar';
import { changeAppLanguage } from '../../i18n';

interface NavbarProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenCreatePost?: () => void;
  onOpenAdminPanel?: () => void;
  onOpenSettings?: () => void;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onNavigate,
  onOpenCreatePost,
  onOpenAdminPanel,
  onOpenSettings,
  onToggleMobileMenu
}) => {
  const { t, i18n } = useTranslation();
  const { user, profile, logout, setShowAuthModal } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const currentLang = i18n.language && i18n.language.startsWith('ee') ? 'ee' : 'en';

  const toggleLanguage = () => {
    const nextLang = currentLang === 'en' ? 'ee' : 'en';
    changeAppLanguage(nextLang);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => onNavigate('feed')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-amber-600 via-amber-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-amber-500/20 group-hover:scale-105 transition">
              <Flame className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white font-display leading-tight">
                Tsiame<span className="text-amber-500">.</span>net
              </span>
              <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 tracking-wider uppercase">
                {t('common.tagline', 'Community Network')}
              </span>
            </div>
          </div>
        </div>

        {/* Center: Search trigger / input */}
        <div className="hidden sm:flex items-center flex-1 max-w-md mx-4">
          <div
            onClick={() => onNavigate('discover')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-400 text-xs cursor-pointer transition"
          >
            <Search className="w-4 h-4 text-slate-400" />
            <span>{t('common.search', 'Search members, clans, announcements, events...')}</span>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Language Toggle Button */}
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-bold text-amber-700 dark:text-amber-400 transition cursor-pointer shadow-2xs"
            title="Toggle between English and Èʋegbe"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{currentLang === 'ee' ? 'Èʋegbe' : 'EN'}</span>
          </button>

          {/* Quick Create Post (Desktop) */}
          <button
            id="navbar-create-post-btn"
            type="button"
            onClick={() => {
              if (!user) setShowAuthModal(true);
              else if (onOpenCreatePost) onOpenCreatePost();
            }}
            className="hidden lg:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs shadow-amber-600/20 transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('common.post', 'Post Update')}</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Messages shortcut */}
          <button
            id="nav-messages-btn"
            type="button"
            onClick={() => {
              if (!user) setShowAuthModal(true);
              else onNavigate('messages');
            }}
            className={`p-2 rounded-xl transition relative cursor-pointer ${
              currentTab === 'messages'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Messages"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Notifications shortcut */}
          <button
            id="nav-notifications-btn"
            type="button"
            onClick={() => {
              if (!user) setShowAuthModal(true);
              else onNavigate('notifications');
            }}
            className={`p-2 rounded-xl transition relative cursor-pointer ${
              currentTab === 'notifications'
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* User Profile / Auth trigger */}
          {user && profile ? (
            <div className="relative ml-1">
              <button
                id="user-profile-menu-btn"
                type="button"
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-1.5 p-0.5 rounded-full hover:ring-2 hover:ring-amber-500/40 transition cursor-pointer"
              >
                <Avatar src={profile.avatarUrl} name={profile.fullName} size="sm" />
              </button>

              <AnimatePresence>
                {showUserDropdown && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -5 }}
                    className="absolute right-0 top-11 z-50 w-56 p-1.5 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200"
                  >
                    <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {profile.fullName}
                      </div>
                      <div className="text-[11px] text-amber-600 dark:text-amber-400 truncate">
                        @{profile.username} • {profile.clanOrTown || 'Tsiame'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        onNavigate('profile');
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition text-left cursor-pointer"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>{t('nav.profile', 'View My Profile')}</span>
                    </button>

                    {profile.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          if (onOpenAdminPanel) onOpenAdminPanel();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-2 transition text-left cursor-pointer"
                      >
                        <Shield className="w-4 h-4" />
                        <span>{t('common.admin', 'Admin Council Panel')}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setShowUserDropdown(false);
                        if (onOpenSettings) onOpenSettings();
                      }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition text-left cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span>{t('settings.title', 'Settings & Privacy')}</span>
                    </button>

                    <div className="pt-1 mt-1 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          logout();
                        }}
                        className="w-full px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 flex items-center gap-2 transition text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('common.logout', 'Sign Out')}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              id="navbar-signin-btn"
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="px-4 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
            >
              {t('common.login', 'Sign In')}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
