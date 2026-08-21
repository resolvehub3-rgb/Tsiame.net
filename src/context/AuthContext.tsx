import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, collection, getDocs, limit, query } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { UserProfile } from '../types';
import { createAnnouncement, createGroup, createEvent, createPost } from '../services/db';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, fullName: string, username: string, clanOrTown?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: (data: {
    avatarUrl?: string;
    coverUrl?: string;
    bio?: string;
    clanOrTown?: string;
    location?: string;
    interests?: string[];
  }) => Promise<void>;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  showOnboarding: boolean;
  setShowOnboarding: (show: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial bootstrap helper if database is completely empty
async function bootstrapInitialCommunityDataIfEmpty(creatorUser: UserProfile) {
  try {
    const postsSnap = await getDocs(query(collection(db, 'posts'), limit(1)));
    if (postsSnap.empty) {
      // Create initial official Tsiame Announcement
      await createAnnouncement({
        title: 'Welcome to the Official Tsiame Community Network (TCN)',
        content: 'Miawoezɔ! Welcome home to all sons, daughters, and friends of Tsiame across the Volta Region, Ghana, and the global diaspora. TCN is our unified digital town square for sharing cultural heritage, community development updates, family connections, and youth initiatives.',
        priority: 'urgent',
        authorId: creatorUser.uid,
        authorName: 'Tsiame Traditional & Development Council',
        authorRole: 'TCN Central Council',
        coverUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
        isPinned: true
      });

      // Create initial groups
      await createGroup({
        name: 'Tsiame Youth & Innovation Hub',
        description: 'Empowering the next generation of Tsiame through technology, skill development, educational bursaries, and career mentorship.',
        category: 'Youth & Tech',
        avatarUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80',
        coverUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
        privacy: 'public',
        creatorId: creatorUser.uid,
        creatorName: creatorUser.fullName
      }, { uid: creatorUser.uid, fullName: creatorUser.fullName, avatarUrl: creatorUser.avatarUrl });

      await createGroup({
        name: 'Tsiame Global Diaspora Network',
        description: 'Connecting Tsiame citizens residing across North America, Europe, United Kingdom, and African capitals to coordinate hometown development initiatives.',
        category: 'Diaspora',
        avatarUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=300&q=80',
        coverUrl: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
        privacy: 'public',
        creatorId: creatorUser.uid,
        creatorName: creatorUser.fullName
      }, { uid: creatorUser.uid, fullName: creatorUser.fullName, avatarUrl: creatorUser.avatarUrl });

      await createGroup({
        name: 'Tsiame Farmers & Agribusiness Collective',
        description: 'Supporting local crop cultivation, modern irrigation, cassava processing, poultry, and market trade linkages in the Anlo / Keta / Volta basin.',
        category: 'Agribusiness',
        avatarUrl: 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?auto=format&fit=crop&w=300&q=80',
        coverUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=80',
        privacy: 'public',
        creatorId: creatorUser.uid,
        creatorName: creatorUser.fullName
      }, { uid: creatorUser.uid, fullName: creatorUser.fullName, avatarUrl: creatorUser.avatarUrl });

      // Create initial upcoming community events
      await createEvent({
        title: 'Tsiame Annual Homecoming & Cultural Gala',
        description: 'Join the grand gathering of all Tsiame clans, chiefs, elders, youth, and visitors featuring traditional drumming (Agbadza & Borborbor), chieftaincy durbar, and fundraising for the local health centre renovation.',
        category: 'Cultural Festival',
        location: 'Tsiame Community Centre & Durbar Grounds, Volta Region',
        startDate: '2026-11-20',
        endDate: '2026-11-23',
        startTime: '09:00 AM',
        coverUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80',
        organizerId: creatorUser.uid,
        organizerName: 'Tsiame Festival Planning Committee',
        organizerAvatar: creatorUser.avatarUrl
      });

      await createEvent({
        title: 'Tsiame Town Hall on Clean Water & Solar Infrastructure',
        description: 'Open community briefing and Q&A on the new borehole expansion and solar street lighting installations across all electoral zones.',
        category: 'Town Hall',
        location: 'Tsiame Assembly Hall & Virtual Stream',
        startDate: '2026-09-15',
        startTime: '04:00 PM',
        coverUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
        organizerId: creatorUser.uid,
        organizerName: 'Community Development Union',
        organizerAvatar: creatorUser.avatarUrl
      });

      // Create an initial welcoming post
      await createPost({
        authorId: creatorUser.uid,
        authorName: creatorUser.fullName,
        authorUsername: creatorUser.username,
        authorAvatar: creatorUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        authorClan: creatorUser.clanOrTown || 'Tsiame Central',
        authorRole: 'admin',
        authorVerified: true,
        content: 'Akpe na mi katã! Happy to launch the official Tsiame Community Network. Feel free to share your thoughts, photos, family announcements, and projects right here in the feed.',
        privacy: 'public',
        media: [
          {
            url: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
            type: 'image',
            caption: 'The beautiful landscape and warm hospitality of our beloved Tsiame'
          }
        ],
        location: 'Tsiame, Volta Region, Ghana',
        feeling: 'celebrating'
      });
    }
  } catch (err) {
    console.warn('Bootstrap note:', err);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        // Listen to live profile updates
        unsubscribeProfile = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as UserProfile;
            setProfile(data);
            if (!data.onboardingCompleted) {
              setShowOnboarding(true);
            }
          } else {
            // Create initial profile if missing
            const cleanUsername = (currentUser.displayName || currentUser.email?.split('@')[0] || 'member')
              .toLowerCase()
              .replace(/[^a-z0-9_]/g, '_');
              
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              fullName: currentUser.displayName || 'Tsiame Member',
              username: cleanUsername,
              email: currentUser.email || '',
              role: 'member',
              clanOrTown: 'Tsiame Central',
              location: 'Tsiame, Volta Region',
              avatarUrl: currentUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser.displayName || 'Tsiame')}&backgroundColor=1e293b,0f172a,334155`,
              coverUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
              bio: 'Proud citizen of Tsiame Community.',
              followersCount: 0,
              followingCount: 0,
              friendsCount: 0,
              onboardingCompleted: false,
              createdAt: new Date().toISOString(),
              privacy: {
                profileVisibility: 'public',
                allowMessagesFrom: 'everyone',
                allowFollow: true
              }
            };

            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);
            setShowOnboarding(true);

            // Attempt bootstrap
            bootstrapInitialCommunityDataIfEmpty(newProfile);
          }
          setLoading(false);
        });
      } else {
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = null;
        }
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
    setShowAuthModal(false);
  };

  const register = async (
    email: string,
    pass: string,
    fullName: string,
    username: string,
    clanOrTown: string = 'Tsiame Central'
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(cred.user, {
      displayName: fullName
    });

    const userDocRef = doc(db, 'users', cred.user.uid);
    const newProfile: UserProfile = {
      uid: cred.user.uid,
      fullName,
      username: username.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
      email,
      role: 'member',
      clanOrTown,
      location: 'Tsiame, Volta Region',
      avatarUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}&backgroundColor=1e293b,0f172a,334155`,
      coverUrl: 'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1200&q=80',
      bio: `Proud citizen of ${clanOrTown}.`,
      followersCount: 0,
      followingCount: 0,
      friendsCount: 0,
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
      privacy: {
        profileVisibility: 'public',
        allowMessagesFrom: 'everyone',
        allowFollow: true
      }
    };

    await setDoc(userDocRef, newProfile);
    setProfile(newProfile);
    setShowAuthModal(false);
    setShowOnboarding(true);

    // Bootstrap if first user
    bootstrapInitialCommunityDataIfEmpty(newProfile);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    });
  };

  const completeOnboarding = async (data: {
    avatarUrl?: string;
    coverUrl?: string;
    bio?: string;
    clanOrTown?: string;
    location?: string;
    interests?: string[];
  }) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    await updateDoc(userDocRef, {
      ...data,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString()
    });
    setShowOnboarding(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        updateUserProfile,
        completeOnboarding,
        showAuthModal,
        setShowAuthModal,
        showOnboarding,
        setShowOnboarding
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
