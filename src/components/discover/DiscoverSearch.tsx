import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Search, Users, MapPin, Sparkles, UserPlus, Check, MessageSquare } from 'lucide-react';
import { UserProfile, Post, Group, CommunityEvent } from '../../types';
import {
  subscribeToUserProfiles,
  subscribeToPosts,
  subscribeToGroups,
  subscribeToEvents,
  toggleFollow,
  subscribeToIsFollowing,
  getOrCreateDirectConversation
} from '../../services/db';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../common/Avatar';
import { TSIAME_CLANS_DIVISIONS } from '../auth/AuthModal';

interface DiscoverSearchProps {
  onOpenDirectChat?: (convoId: string) => void;
  onViewProfile?: (userId: string) => void;
}

export const DiscoverSearch: React.FC<DiscoverSearchProps> = ({
  onOpenDirectChat,
  onViewProfile
}) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClan, setSelectedClan] = useState('All Clans');
  const [activeTab, setActiveTab] = useState<'members' | 'groups' | 'events'>('members');

  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [allEvents, setAllEvents] = useState<CommunityEvent[]>([]);

  useEffect(() => {
    const unsubUsers = subscribeToUserProfiles((u) => setAllUsers(u));
    const unsubGroups = subscribeToGroups((g) => setAllGroups(g));
    const unsubEvents = subscribeToEvents((e) => setAllEvents(e));

    return () => {
      unsubUsers();
      unsubGroups();
      unsubEvents();
    };
  }, []);

  const filteredUsers = allUsers.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.bio?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClan =
      selectedClan === 'All Clans' || u.clanOrTown === selectedClan;

    return matchesSearch && matchesClan;
  });

  const filteredGroups = allGroups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      g.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredEvents = allEvents.filter(
    (e) =>
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStartChat = async (targetUser: UserProfile) => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    const convoId = await getOrCreateDirectConversation(
      {
        uid: user.uid,
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl,
        username: profile.username
      },
      {
        uid: targetUser.uid,
        fullName: targetUser.fullName,
        avatarUrl: targetUser.avatarUrl,
        username: targetUser.username
      }
    );
    if (onOpenDirectChat) onOpenDirectChat(convoId);
  };

  return (
    <div id="discover-search-view" className="space-y-4">
      {/* Search and Filters Card */}
      <div className="p-4 md:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="discover-search-main-input"
            type="text"
            placeholder="Search Tsiame members, clan leaders, groups, or events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs md:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
          <div className="flex gap-2">
            {[
              { id: 'members', label: `Members (${filteredUsers.length})` },
              { id: 'groups', label: `Groups (${filteredGroups.length})` },
              { id: 'events', label: `Events (${filteredEvents.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'members' && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <select
                value={selectedClan}
                onChange={(e) => setSelectedClan(e.target.value)}
                className="p-1 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg border-0 text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-amber-500"
              >
                <option value="All Clans">All Clans & Divisions</option>
                {TSIAME_CLANS_DIVISIONS.map((c) => (
                  <option key={c} value={c} className="bg-slate-900 text-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Tab: Members List */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              No community members found matching your search.
            </div>
          ) : (
            filteredUsers.map((u) => (
              <MemberCard
                key={u.uid}
                targetUser={u}
                currentUserId={user?.uid}
                onChat={() => handleStartChat(u)}
                onViewProfile={() => onViewProfile && onViewProfile(u.uid)}
              />
            ))
          )}
        </div>
      )}

      {/* Tab: Groups List */}
      {activeTab === 'groups' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredGroups.length === 0 ? (
            <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              No groups found matching your search.
            </div>
          ) : (
            filteredGroups.map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 font-bold uppercase">
                  {g.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {g.name}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {g.description}
                </p>
                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs text-slate-400">
                  <span>{g.membersCount || 1} members</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab: Events List */}
      {activeTab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredEvents.length === 0 ? (
            <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              No events found matching your search.
            </div>
          ) : (
            filteredEvents.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 font-bold uppercase">
                  {ev.category}
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {ev.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {ev.startDate} • {ev.location}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

interface MemberCardProps {
  targetUser: UserProfile;
  currentUserId?: string;
  onChat: () => void;
  onViewProfile: () => void;
}

const MemberCard: React.FC<MemberCardProps> = ({
  targetUser,
  currentUserId,
  onChat,
  onViewProfile
}) => {
  const { user, setShowAuthModal } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!currentUserId) return;
    const unsub = subscribeToIsFollowing(currentUserId, targetUser.uid, (f) => setIsFollowing(f));
    return () => unsub();
  }, [currentUserId, targetUser.uid]);

  const handleFollowToggle = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setLoading(true);
    try {
      await toggleFollow(user.uid, targetUser.uid);
    } finally {
      setLoading(false);
    }
  };

  const isSelf = currentUserId === targetUser.uid;

  return (
    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-3">
      <div
        className="flex items-center gap-3 min-w-0 cursor-pointer"
        onClick={onViewProfile}
      >
        <Avatar src={targetUser.avatarUrl} name={targetUser.fullName} size="md" />
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {targetUser.fullName}
            </h4>
            {targetUser.isVerified && <span className="text-amber-500 text-xs">★</span>}
          </div>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 truncate">
            {targetUser.clanOrTown || 'Tsiame'}
          </p>
          {targetUser.bio && (
            <p className="text-[10px] text-slate-400 truncate max-w-[180px]">{targetUser.bio}</p>
          )}
        </div>
      </div>

      {!isSelf && (
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onChat}
            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-300 transition"
            title="Message"
          >
            <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
          </button>
          <button
            type="button"
            onClick={handleFollowToggle}
            disabled={loading}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              isFollowing
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            }`}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        </div>
      )}
    </div>
  );
};
