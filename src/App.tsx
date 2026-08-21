import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Flame,
  Filter,
  Image as ImageIcon,
  Radio,
  Plus,
  X,
  Compass,
  Users
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from './context/AuthContext';
import { useNotifications } from './context/NotificationContext';
import { Post, PostMedia } from './types';
import { subscribeToPosts } from './services/db';

// Components
import { Navbar } from './components/common/Navbar';
import { SidebarLeft } from './components/common/SidebarLeft';
import { SidebarRight } from './components/common/SidebarRight';
import { BottomNav } from './components/common/BottomNav';
import { MediaViewerModal } from './components/common/MediaViewerModal';
import { AuthModal } from './components/auth/AuthModal';
import { OnboardingFlow } from './components/auth/OnboardingFlow';
import { PostComposer } from './components/feed/PostComposer';
import { PostCard } from './components/feed/PostCard';
import { DailyWisdomCard } from './components/feed/DailyWisdomCard';
import { CulturalMapView } from './components/cultural/CulturalMapView';
import { AnnouncementsFeed } from './components/announcements/AnnouncementsFeed';
import { GroupsDirectory } from './components/groups/GroupsDirectory';
import { EventsDirectory } from './components/events/EventsDirectory';
import { DiscoverSearch } from './components/discover/DiscoverSearch';
import { MessagingCenter } from './components/messages/MessagingCenter';
import { NotificationsView } from './components/notifications/NotificationsView';
import { ProfileView } from './components/profile/ProfileView';
import { AdminModerationModal } from './components/admin/AdminModerationModal';
import { SettingsModal } from './components/settings/SettingsModal';

export const App: React.FC = () => {
  const { t } = useTranslation();
  const { user, profile, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('feed');
  const [feedFilter, setFeedFilter] = useState<'all' | 'announcements' | 'media'>('all');
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedMediaViewer, setSelectedMediaViewer] = useState<{
    media: PostMedia[];
    index: number;
  } | null>(null);

  // Modals & Panels
  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Navigation targets
  const [viewProfileId, setViewProfileId] = useState<string | undefined>(undefined);
  const [activeChatConvoId, setActiveChatConvoId] = useState<string | undefined>(undefined);

  // Handle URL query parameters for deep linking and search indexing
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      const searchParam = params.get('search');
      const profileParam = params.get('profile');

      if (tabParam && ['feed', 'announcements', 'groups', 'events', 'discover', 'messages', 'notifications', 'profile', 'saved'].includes(tabParam)) {
        setCurrentTab(tabParam);
      } else if (searchParam) {
        setCurrentTab('discover');
      }

      if (profileParam) {
        setViewProfileId(profileParam);
        setCurrentTab('profile');
      }
    } catch {
      // Ignored for environments where window.location is restricted
    }
  }, []);

  // Update dynamic page title based on current active section
  useEffect(() => {
    const titles: Record<string, string> = {
      feed: 'Tsiame Community Feed | Tsiame.net',
      announcements: 'Traditional Council Bulletins | Tsiame.net',
      groups: 'Clans, Unions & Associations | Tsiame.net',
      events: 'Durbars, Funerals & Events | Tsiame.net',
      discover: 'Find Members & Clans Directory | Tsiame.net',
      messages: 'Direct Messages | Tsiame.net',
      notifications: 'Notifications | Tsiame.net',
      profile: 'Clan Profile | Tsiame.net',
      saved: 'Saved Posts | Tsiame.net'
    };
    if (titles[currentTab]) {
      document.title = `${titles[currentTab]} — Official Community Network`;
    }
  }, [currentTab]);

  // Subscribe to real-time posts
  useEffect(() => {
    const unsubscribe = subscribeToPosts((data) => {
      setPosts(data);
    });
    return () => unsubscribe();
  }, []);

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDirectChat = (convoId: string) => {
    setActiveChatConvoId(convoId);
    setCurrentTab('messages');
  };

  const handleViewProfile = (userId: string) => {
    setViewProfileId(userId);
    setCurrentTab('profile');
  };

  // Filter posts for main feed
  const filteredPosts = posts.filter((p) => {
    if (feedFilter === 'announcements') return p.isPinned;
    if (feedFilter === 'media') return p.media && p.media.length > 0;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 selection:bg-amber-500 selection:text-white">
      {/* Top Navigation Bar */}
      <Navbar
        currentTab={currentTab}
        onNavigate={handleNavigate}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
        onOpenAdminPanel={() => setShowAdminModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      {/* Main Content Layout Container */}
      <div className="max-w-7xl mx-auto w-full px-2 sm:px-4 lg:px-6 py-4 flex-1 flex gap-6 justify-center">
        {/* Left Navigation Sidebar (Desktop) */}
        <SidebarLeft
          currentTab={currentTab}
          onNavigate={(tab) => {
            if (tab === 'profile') setViewProfileId(undefined);
            handleNavigate(tab);
          }}
          onOpenAdminPanel={() => setShowAdminModal(true)}
        />

        {/* Center Main Stage */}
        <main className="flex-1 max-w-2xl w-full pb-20 md:pb-12 min-w-0">
          <AnimatePresence mode="wait">
            {/* TAB: MAIN COMMUNITY FEED */}
            {currentTab === 'feed' && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="space-y-4"
              >
                {/* Traditional Welcoming Banner */}
                <div className="p-4 md:p-5 rounded-2xl bg-linear-to-r from-amber-600 via-amber-500 to-indigo-700 text-white shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                      {t('common.akpeGreeting', 'Akpe Na Mi • Welcome')}
                    </span>
                    <h1 className="text-lg md:text-xl font-bold font-display mt-1">
                      {t('common.tagline', 'Tsiame Community Network')}
                    </h1>
                    <p className="text-xs text-amber-100 mt-0.5">
                      {t('common.welcomeSubtitle', 'The official live digital square for the sons, daughters, and friends of Tsiame.')}
                    </p>
                  </div>
                </div>

                {/* Daily Wisdom Component (Traditional Proverb / Tsiame Historical Fact) */}
                <DailyWisdomCard />

                {/* Feed Post Composer */}
                <PostComposer />

                {/* Feed Category Filter Pills */}
                <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex gap-1.5 overflow-x-auto">
                    {[
                      { id: 'all', label: t('feed.allPosts', 'All Community Posts') },
                      { id: 'announcements', label: t('feed.councilNotices', 'Council Notices') },
                      { id: 'media', label: t('feed.photosVideos', 'Photos & Videos') }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setFeedFilter(tab.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                          feedFilter === tab.id
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <span className="text-[11px] text-slate-400 px-2 hidden sm:inline">
                    {filteredPosts.length} {t('profile.postsTab', 'posts')}
                  </span>
                </div>

                {/* Posts List */}
                <div className="space-y-4">
                  {filteredPosts.length === 0 ? (
                    <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
                      <Flame className="w-10 h-10 mx-auto mb-2 text-amber-500 opacity-40" />
                      <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {t('feed.noPosts', 'No posts in this stream yet')}
                      </h3>
                      <p className="text-xs mt-1 text-slate-400">
                        {t('feed.noPostsSub', 'Share an update, cultural remembrance, or community photo above!')}
                      </p>
                    </div>
                  ) : (
                    filteredPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onOpenMedia={(media, idx) => setSelectedMediaViewer({ media, index: idx })}
                      />
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB: CULTURAL MAP & HERITAGE PINS */}
            {currentTab === 'map' && (
              <motion.div
                key="map"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <CulturalMapView
                  onNavigateToPostComposer={(text) => {
                    handleNavigate('feed');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </motion.div>
            )}

            {/* TAB: ANNOUNCEMENTS */}
            {currentTab === 'announcements' && (
              <motion.div
                key="announcements"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <AnnouncementsFeed />
              </motion.div>
            )}

            {/* TAB: GROUPS */}
            {currentTab === 'groups' && (
              <motion.div
                key="groups"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <GroupsDirectory />
              </motion.div>
            )}

            {/* TAB: EVENTS */}
            {currentTab === 'events' && (
              <motion.div
                key="events"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <EventsDirectory />
              </motion.div>
            )}

            {/* TAB: DISCOVER / SEARCH */}
            {currentTab === 'discover' && (
              <motion.div
                key="discover"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <DiscoverSearch
                  onOpenDirectChat={handleOpenDirectChat}
                  onViewProfile={handleViewProfile}
                />
              </motion.div>
            )}

            {/* TAB: MESSAGES */}
            {currentTab === 'messages' && (
              <motion.div
                key="messages"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <MessagingCenter initialConversationId={activeChatConvoId} />
              </motion.div>
            )}

            {/* TAB: NOTIFICATIONS */}
            {currentTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <NotificationsView
                  onNavigateToEntity={(type, id) => {
                    if (type === 'announcement') handleNavigate('announcements');
                    else if (type === 'event_invite') handleNavigate('events');
                    else handleNavigate('feed');
                  }}
                />
              </motion.div>
            )}

            {/* TAB: PROFILE */}
            {(currentTab === 'profile' || currentTab === 'saved') && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
              >
                <ProfileView
                  userId={viewProfileId}
                  onOpenDirectChat={handleOpenDirectChat}
                  onBack={viewProfileId ? () => setViewProfileId(undefined) : undefined}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Right Sidebar (Desktop) */}
        <SidebarRight onNavigate={handleNavigate} />
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav
        currentTab={currentTab}
        onNavigate={(tab) => {
          if (tab === 'profile') setViewProfileId(undefined);
          handleNavigate(tab);
        }}
        onOpenCreatePost={() => setShowCreatePostModal(true)}
      />

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className="relative z-10 w-72 max-w-[80vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-600 flex items-center justify-center text-white font-bold">
                      <Flame className="w-4 h-4" />
                    </div>
                    <span className="font-bold font-display text-sm">Tsiame.net</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 rounded-lg text-slate-400"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  {[
                    { id: 'feed', label: t('nav.feed', 'Community Feed') },
                    { id: 'announcements', label: t('nav.announcements', 'Council Bulletins') },
                    { id: 'groups', label: t('nav.groups', 'Groups & Unions') },
                    { id: 'events', label: t('nav.events', 'Events & Durbars') },
                    { id: 'discover', label: t('nav.discover', 'Find Members & Clans') },
                    { id: 'messages', label: t('nav.messages', 'Direct Messages') },
                    { id: 'notifications', label: t('nav.notifications', 'Notifications') },
                    { id: 'profile', label: t('nav.profile', 'My Clan Profile') }
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleNavigate(item.id)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-left transition ${
                        currentTab === item.id
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400">
                Tsiame Community Network • Volta Region
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Modals */}
      <AuthModal />
      <OnboardingFlow />

      {/* Full Create Post Modal (when opened from navbar or mobile floating action) */}
      <AnimatePresence>
        {showCreatePostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  Create Community Post
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreatePostModal(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <PostComposer onPostCreated={() => setShowCreatePostModal(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Media Lightbox Modal */}
      {selectedMediaViewer && (
        <MediaViewerModal
          media={selectedMediaViewer.media}
          initialIndex={selectedMediaViewer.index}
          onClose={() => setSelectedMediaViewer(null)}
        />
      )}

      {/* Admin Moderation Modal */}
      <AdminModerationModal
        isOpen={showAdminModal}
        onClose={() => setShowAdminModal(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </div>
  );
};

export default App;
