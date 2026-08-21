import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin,
  Calendar,
  Edit3,
  Bookmark,
  Image,
  Layers,
  MessageSquare,
  Sparkles,
  X,
  Camera,
  Check,
  Shield
} from 'lucide-react';
import { UserProfile, Post } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  subscribeToPosts,
  subscribeToUserProfiles,
  toggleFollow,
  subscribeToIsFollowing,
  getOrCreateDirectConversation,
  subscribeToSavedPostIds
} from '../../services/db';
import { Avatar } from '../common/Avatar';
import { PostCard } from '../feed/PostCard';
import { TSIAME_CLANS_DIVISIONS } from '../auth/AuthModal';

interface ProfileViewProps {
  userId?: string;
  onOpenDirectChat?: (convoId: string) => void;
  onBack?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userId,
  onOpenDirectChat,
  onBack
}) => {
  const { user, profile: myProfile, updateUserProfile, setShowAuthModal } = useAuth();
  const [targetProfile, setTargetProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'posts' | 'photos' | 'saved' | 'about'>('posts');
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [savedPosts, setSavedPosts] = useState<Post[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Edit form state
  const [editFullName, setEditFullName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editClan, setEditClan] = useState('Tsiame Central');
  const [editLocation, setEditLocation] = useState('');
  const [editAvatarUrl, setEditAvatarUrl] = useState('');
  const [editCoverUrl, setEditCoverUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const isOwnProfile = !userId || (user && user.uid === userId);
  const currentViewedProfile = isOwnProfile ? myProfile : targetProfile;

  // Fetch target profile if viewing someone else
  useEffect(() => {
    if (!isOwnProfile && userId) {
      const unsub = subscribeToUserProfiles((users) => {
        const found = users.find((u) => u.uid === userId);
        if (found) setTargetProfile(found);
      });
      return () => unsub();
    }
  }, [isOwnProfile, userId]);

  // Subscribe to posts authored by this user
  useEffect(() => {
    const targetUid = isOwnProfile ? user?.uid : userId;
    if (!targetUid) return;

    const unsub = subscribeToPosts((allPosts) => {
      setUserPosts(allPosts.filter((p) => p.authorId === targetUid));
    });
    return () => unsub();
  }, [isOwnProfile, user, userId]);

  // Subscribe to saved posts if own profile
  useEffect(() => {
    if (!user || !isOwnProfile) return;

    const unsubSavedIds = subscribeToSavedPostIds(user.uid, (savedIds) => {
      const unsubAll = subscribeToPosts((all) => {
        setSavedPosts(all.filter((p) => savedIds.includes(p.id)));
      });
      return () => unsubAll();
    });

    return () => unsubSavedIds();
  }, [user, isOwnProfile]);

  // Subscribe to follow state
  useEffect(() => {
    if (!user || isOwnProfile || !userId) return;
    const unsub = subscribeToIsFollowing(user.uid, userId, (f) => setIsFollowing(f));
    return () => unsub();
  }, [user, isOwnProfile, userId]);

  const handleOpenEdit = () => {
    if (!myProfile) return;
    setEditFullName(myProfile.fullName);
    setEditBio(myProfile.bio || '');
    setEditClan(myProfile.clanOrTown || 'Tsiame Central');
    setEditLocation(myProfile.location || 'Tsiame, Volta Region');
    setEditAvatarUrl(myProfile.avatarUrl || '');
    setEditCoverUrl(myProfile.coverUrl || '');
    setShowEditModal(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateUserProfile({
        fullName: editFullName.trim(),
        bio: editBio.trim(),
        clanOrTown: editClan,
        location: editLocation.trim(),
        avatarUrl: editAvatarUrl.trim(),
        coverUrl: editCoverUrl.trim()
      });
      setShowEditModal(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFollow = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (userId) {
      await toggleFollow(user.uid, userId);
    }
  };

  const handleStartChat = async () => {
    if (!user || !myProfile) {
      setShowAuthModal(true);
      return;
    }
    if (targetProfile) {
      const convoId = await getOrCreateDirectConversation(
        {
          uid: user.uid,
          fullName: myProfile.fullName,
          avatarUrl: myProfile.avatarUrl,
          username: myProfile.username
        },
        {
          uid: targetProfile.uid,
          fullName: targetProfile.fullName,
          avatarUrl: targetProfile.avatarUrl,
          username: targetProfile.username
        }
      );
      if (onOpenDirectChat) onOpenDirectChat(convoId);
    }
  };

  if (!currentViewedProfile) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
        Loading community profile...
      </div>
    );
  }

  // Extract all photos from user's posts
  const allPhotos = userPosts.flatMap((p) => p.media || []).filter((m) => m.type === 'image');

  return (
    <div id="profile-view-container" className="space-y-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
        >
          ← Back
        </button>
      )}

      {/* Profile Header Banner & Avatar */}
      <div className="rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative">
        {/* Cover Photo */}
        <div className="relative h-40 sm:h-52 bg-slate-800">
          <img
            src={
              currentViewedProfile.coverUrl ||
              'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80'
            }
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Profile Card Body */}
        <div className="p-5 pt-0">
          <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-4">
            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-4 text-center sm:text-left">
              <Avatar
                src={currentViewedProfile.avatarUrl}
                name={currentViewedProfile.fullName}
                size="2xl"
                className="ring-4 ring-white dark:ring-slate-900 shadow-lg"
              />
              <div className="mt-2 sm:mt-0">
                <div className="flex items-center justify-center sm:justify-start gap-1.5 flex-wrap">
                  <h1 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white font-display">
                    {currentViewedProfile.fullName}
                  </h1>
                  {currentViewedProfile.isVerified && (
                    <span className="text-amber-500 text-sm" title="Verified Member">
                      ★
                    </span>
                  )}
                  {currentViewedProfile.role === 'admin' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold border border-rose-500/20">
                      TCN Admin
                    </span>
                  )}
                </div>

                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium mt-0.5">
                  @{currentViewedProfile.username} • {currentViewedProfile.clanOrTown || 'Tsiame'}
                </p>
              </div>
            </div>

            {/* Profile Action Buttons */}
            <div className="flex items-center gap-2">
              {isOwnProfile ? (
                <button
                  id="edit-profile-btn"
                  type="button"
                  onClick={handleOpenEdit}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleStartChat}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition"
                    title="Send Message"
                  >
                    <MessageSquare className="w-4 h-4 text-amber-500" />
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleFollow}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      isFollowing
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        : 'bg-amber-600 hover:bg-amber-700 text-white'
                    }`}
                  >
                    {isFollowing ? 'Following ✓' : 'Follow Member'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Bio & Meta */}
          <p className="text-xs md:text-sm text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed mb-4">
            {currentViewedProfile.bio || 'Proud member of Tsiame Community.'}
          </p>

          <div className="flex items-center flex-wrap gap-4 text-xs text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" />
              <span>{currentViewedProfile.location || 'Tsiame, Volta Region'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                Joined{' '}
                {new Date(currentViewedProfile.createdAt || Date.now()).toLocaleDateString(undefined, {
                  month: 'short',
                  year: 'numeric'
                })}
              </span>
            </div>
            <div className="flex gap-3 text-slate-700 dark:text-slate-200 font-semibold ml-auto">
              <span>{currentViewedProfile.followersCount || 0} Followers</span>
              <span>{currentViewedProfile.followingCount || 0} Following</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { id: 'posts', label: `Posts (${userPosts.length})` },
          { id: 'photos', label: `Photos (${allPhotos.length})` },
          ...(isOwnProfile ? [{ id: 'saved', label: `Saved (${savedPosts.length})` }] : []),
          { id: 'about', label: 'Clan & Background' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {userPosts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              No posts shared yet.
            </div>
          ) : (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {activeTab === 'photos' && (
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
          {allPhotos.length === 0 ? (
            <div className="text-center text-slate-400 text-xs py-6">
              No photos uploaded to feed yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {allPhotos.map((photo, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-slate-800">
                  <img
                    src={photo.url}
                    alt="Gallery"
                    className="w-full h-full object-cover hover:scale-105 transition"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && isOwnProfile && (
        <div className="space-y-4">
          {savedPosts.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400 text-xs">
              You haven't bookmarked any posts yet.
            </div>
          ) : (
            savedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </div>
      )}

      {activeTab === 'about' && (
        <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
              Community Heritage
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Affiliated Division: <strong>{currentViewedProfile.clanOrTown || 'Tsiame Central'}</strong>
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
              Current Residence
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              {currentViewedProfile.location || 'Tsiame, Volta Region, Ghana'}
            </p>
          </div>

          {currentViewedProfile.interests && currentViewedProfile.interests.length > 0 && (
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-2">
                Community Interests
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {currentViewedProfile.interests.map((interest) => (
                  <span
                    key={interest}
                    className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-medium"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                  Edit Member Profile
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Clan / Division / Branch
                  </label>
                  <select
                    value={editClan}
                    onChange={(e) => setEditClan(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  >
                    {TSIAME_CLANS_DIVISIONS.map((c) => (
                      <option key={c} value={c} className="bg-slate-900 text-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Current Location / Residence
                  </label>
                  <input
                    type="text"
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Avatar Image URL
                  </label>
                  <input
                    type="url"
                    value={editAvatarUrl}
                    onChange={(e) => setEditAvatarUrl(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cover Banner URL
                  </label>
                  <input
                    type="url"
                    value={editCoverUrl}
                    onChange={(e) => setEditCoverUrl(e.target.value)}
                    className="w-full p-2 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="px-4 py-2 text-xs text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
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
