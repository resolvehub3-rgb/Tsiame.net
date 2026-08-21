import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Plus, Shield, ArrowRight, X, Check, Search, Lock, Globe } from 'lucide-react';
import { Group, Post } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  subscribeToGroups,
  createGroup,
  toggleJoinGroup,
  subscribeToGroupMembership,
  subscribeToPosts
} from '../../services/db';
import { Avatar } from '../common/Avatar';
import { PostComposer } from '../feed/PostComposer';
import { PostCard } from '../feed/PostCard';

const GROUP_CATEGORIES = [
  'All Groups',
  'Culture & Chieftaincy',
  'Youth & Tech',
  'Agribusiness',
  'Diaspora',
  'Education',
  'Sports & Recreation',
  'Women in Business'
];

interface GroupsDirectoryProps {
  onSelectGroup?: (group: Group) => void;
}

export const GroupsDirectory: React.FC<GroupsDirectoryProps> = ({ onSelectGroup }) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All Groups');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);

  // Form states for new group
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Youth & Tech');
  const [privacy, setPrivacy] = useState<'public' | 'community' | 'private'>('public');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToGroups((data) => {
      setGroups(data);
    });
    return () => unsubscribe();
  }, []);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    if (!name.trim() || !description.trim()) return;

    setCreating(true);
    try {
      await createGroup(
        {
          name: name.trim(),
          description: description.trim(),
          category,
          privacy,
          avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80',
          coverUrl: coverUrl || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
          creatorId: user.uid,
          creatorName: profile.fullName
        },
        { uid: user.uid, fullName: profile.fullName, avatarUrl: profile.avatarUrl }
      );

      setName('');
      setDescription('');
      setShowCreateModal(false);
    } catch (err) {
      console.error('Failed to create group:', err);
    } finally {
      setCreating(false);
    }
  };

  const filteredGroups = groups.filter((g) => {
    const matchesCat = selectedCategory === 'All Groups' || g.category === selectedCategory;
    const matchesSearch =
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (selectedGroup) {
    return (
      <GroupDetailView
        group={selectedGroup}
        onBack={() => setSelectedGroup(null)}
      />
    );
  }

  return (
    <div id="groups-directory-view" className="space-y-5">
      {/* Header Banner */}
      <div className="p-5 md:p-6 rounded-2xl bg-linear-to-r from-amber-600 to-indigo-700 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-xs mb-3">
            <Users className="w-3.5 h-3.5" />
            <span>Community Associations & Hubs</span>
          </div>
          <h2 className="text-2xl font-bold font-display">
            Tsiame Community Groups
          </h2>
          <p className="text-xs md:text-sm text-amber-100 mt-1">
            Join interest unions, clan councils, diaspora chapters, and youth innovation hubs to collaborate and build together.
          </p>
        </div>
        <button
          id="open-create-group-btn"
          type="button"
          onClick={() => {
            if (!user) setShowAuthModal(true);
            else setShowCreateModal(true);
          }}
          className="absolute right-5 bottom-5 px-4 py-2.5 rounded-xl bg-white text-slate-900 font-bold text-xs shadow-lg hover:bg-amber-50 transition flex items-center gap-1.5 cursor-pointer z-10"
        >
          <Plus className="w-4 h-4 text-amber-600" />
          <span>Create Group</span>
        </button>
      </div>

      {/* Category Filter Pills & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            id="groups-search-input"
            type="text"
            placeholder="Search community groups..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {GROUP_CATEGORIES.slice(0, 4).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredGroups.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40 text-amber-500" />
            <p className="text-sm font-semibold">No groups found in this category.</p>
            <p className="text-xs mt-1">Be the first to launch a community group!</p>
          </div>
        ) : (
          filteredGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onOpen={() => setSelectedGroup(group)}
            />
          ))
        )}
      </div>

      {/* Create Group Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-display">
                  Create a Community Group
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateGroup} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Group Name
                  </label>
                  <input
                    id="new-group-name"
                    type="text"
                    required
                    placeholder="e.g. Tsiame Cassava Processors & Traders"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    {GROUP_CATEGORIES.filter((c) => c !== 'All Groups').map((c) => (
                      <option key={c} value={c} className="bg-slate-900 text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Description & Purpose
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe how this group serves members of the Tsiame community..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cover Photo URL (optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-create-group-btn"
                    type="submit"
                    disabled={creating}
                    className="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {creating ? 'Creating...' : 'Create Group'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface GroupCardProps {
  group: Group;
  onOpen: () => void;
}

const GroupCard: React.FC<GroupCardProps> = ({ group, onOpen }) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsMember(false);
      return;
    }
    const unsubscribe = subscribeToGroupMembership(group.id, user.uid, (member) => {
      setIsMember(member);
    });
    return () => unsubscribe();
  }, [group.id, user]);

  const handleToggleJoin = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }
    setLoading(true);
    try {
      await toggleJoinGroup(group.id, {
        uid: user.uid,
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onOpen}
      className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
    >
      <div>
        <div className="relative h-28 -mx-4 -mt-4 mb-3 rounded-t-2xl overflow-hidden bg-slate-800">
          <img
            src={group.coverUrl || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80'}
            alt={group.name}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[10px] text-white font-medium flex items-center gap-1">
            {group.privacy === 'public' ? <Globe className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            <span className="capitalize">{group.privacy}</span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
              {group.category}
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1 group-hover:text-amber-500 transition">
              {group.name}
            </h3>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
          {group.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <span className="text-xs text-slate-400 font-medium">
          {group.membersCount || 1} members
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleJoin}
            disabled={loading}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              isMember
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600'
                : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
            }`}
          >
            {loading ? '...' : isMember ? 'Joined ✓' : 'Join Group'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const GroupDetailView: React.FC<{ group: Group; onBack: () => void }> = ({
  group,
  onBack
}) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToPosts((data) => {
      setPosts(data);
    }, group.id);
    return () => unsubscribe();
  }, [group.id]);

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToGroupMembership(group.id, user.uid, (m) => setIsMember(m));
    return () => unsubscribe();
  }, [group.id, user]);

  return (
    <div className="space-y-4">
      {/* Back button */}
      <button
        onClick={onBack}
        className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
      >
        ← Back to All Groups
      </button>

      {/* Group Header Hero */}
      <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="relative h-44 md:h-56 bg-slate-800">
          <img
            src={group.coverUrl || 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80'}
            alt={group.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider">
                {group.category}
              </span>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display mt-1">
                {group.name}
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Created by {group.creatorName} • {group.membersCount || 1} members
              </p>
            </div>
            <button
              onClick={() => {
                if (!user) setShowAuthModal(true);
                else toggleJoinGroup(group.id, { uid: user.uid, fullName: profile!.fullName, avatarUrl: profile!.avatarUrl });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                isMember
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  : 'bg-amber-600 text-white'
              }`}
            >
              {isMember ? 'Member ✓' : 'Join Group'}
            </button>
          </div>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
            {group.description}
          </p>
        </div>
      </div>

      {/* Post in group */}
      <PostComposer groupId={group.id} groupName={group.name} />

      {/* Group feed list */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
            No posts inside this group yet. Start the conversation!
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </div>
    </div>
  );
};
