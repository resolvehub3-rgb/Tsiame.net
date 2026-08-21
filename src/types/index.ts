export type UserRole = 'member' | 'moderator' | 'admin';

export type PostPrivacy = 'public' | 'community' | 'followers' | 'only_me';

export type ReactionType =
  | 'clap'
  | 'heart'
  | 'ayekoo'
  | 'blessing'
  | 'celebrate'
  | 'wisdom'
  | 'support'
  | 'like'
  | 'love'
  | 'haha'
  | 'sad'
  | 'angry';

export interface UserProfile {
  uid: string;
  fullName: string;
  username: string;
  email: string;
  phoneNumber?: string;
  bio?: string;
  clanOrTown?: string;
  location?: string;
  avatarUrl?: string;
  coverUrl?: string;
  interests?: string[];
  role: UserRole;
  isVerified?: boolean;
  isSuspended?: boolean;
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  createdAt: string;
  updatedAt?: string;
  onboardingCompleted?: boolean;
  privacy?: {
    profileVisibility: 'public' | 'community' | 'friends';
    allowMessagesFrom: 'everyone' | 'friends' | 'none';
    allowFollow: boolean;
  };
}

export interface PostMedia {
  url: string;
  type: 'image' | 'video';
  caption?: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorUsername?: string;
  authorClan?: string;
  authorRole?: UserRole;
  authorVerified?: boolean;
  content: string;
  media?: PostMedia[];
  location?: string;
  feeling?: string;
  privacy: PostPrivacy;
  groupId?: string;
  groupName?: string;
  likesCount: number;
  reactions?: {
    clap?: number;
    heart?: number;
    ayekoo?: number;
    blessing?: number;
    celebrate?: number;
    wisdom?: number;
    support?: number;
    like?: number;
    love?: number;
    haha?: number;
    sad?: number;
    angry?: number;
    [key: string]: number | undefined;
  };
  commentsCount: number;
  sharesCount: number;
  isPinned?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface PostReaction {
  id?: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  type: ReactionType;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  authorClan?: string;
  content: string;
  audioUrl?: string; // Voice note Data URL or audio recording URL
  audioDuration?: number; // Duration in seconds
  parentId?: string; // For nested replies
  replyToAuthorName?: string;
  likesCount: number;
  createdAt: string;
  updatedAt?: string;
}

export interface DailyWisdomItem {
  id: string;
  type: 'proverb' | 'history';
  eweText: string;
  englishText: string;
  meaning: string;
  culturalContext: string;
  category: 'Unity' | 'Perseverance' | 'Leadership' | 'Tradition' | 'Ancestry' | 'Community' | 'Wisdom';
  authorOrClan?: string;
}

export type LandmarkCategory =
  | 'clan_house'
  | 'sacred_grove'
  | 'durbar_ground'
  | 'historical_landmark'
  | 'cultural_craft';

export interface CulturalLandmark {
  id: string;
  name: string;
  eweName: string;
  category: LandmarkCategory;
  description: string;
  eweDescription?: string;
  historicalSignificance: string;
  clanCustodians: string;
  latitude: number;
  longitude: number;
  // Canvas / stylized vector map relative percentage coordinates (0-100)
  mapX: number;
  mapY: number;
  images: string[];
  audioNarrative?: {
    narrator: string;
    text: string;
  };
  protocols: string[];
  bestVisitingTime?: string;
  historicalEra?: string;
  tags: string[];
  checkInsCount?: number;
  verifiedByCouncil?: boolean;
  creatorId?: string;
  creatorName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LandmarkReview {
  id: string;
  landmarkId: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  clanOrRole?: string;
  rating: number; // 1-5
  comment: string;
  voiceNoteUrl?: string;
  createdAt: string;
}

export interface LandmarkCheckIn {
  id: string;
  landmarkId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  createdAt: string;
}

export interface EngagementPoint {
  date: string;
  dayLabel: string;
  posts: number;
  reactions: number;
  comments: number;
  total: number;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  category: string;
  avatarUrl?: string;
  coverUrl?: string;
  privacy: 'public' | 'community' | 'private';
  creatorId: string;
  creatorName: string;
  membersCount: number;
  rules?: string[];
  createdAt: string;
}

export interface GroupMember {
  userId: string;
  userName: string;
  userAvatar?: string;
  role: 'owner' | 'admin' | 'moderator' | 'member';
  joinedAt: string;
}

export type EventRsvpStatus = 'going' | 'interested' | 'not_going';

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  coverUrl?: string;
  organizerId: string;
  organizerName: string;
  organizerAvatar?: string;
  attendeesCount: number;
  interestedCount: number;
  createdAt: string;
}

export interface EventAttendee {
  userId: string;
  userName: string;
  userAvatar?: string;
  status: EventRsvpStatus;
  updatedAt: string;
}

export type AnnouncementPriority = 'urgent' | 'important' | 'general';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  authorId: string;
  authorName: string;
  authorRole: string;
  coverUrl?: string;
  isPinned?: boolean;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'file';
  readBy: string[];
  createdAt: string;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participants: {
    [userId: string]: {
      name: string;
      avatar?: string;
      username: string;
    };
  };
  lastMessage?: string;
  lastMessageTimestamp?: string;
  lastSenderId?: string;
  isGroupChat?: boolean;
  title?: string;
  unreadCounts?: {
    [userId: string]: number;
  };
  updatedAt: string;
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'reply'
  | 'friend_request'
  | 'friend_accept'
  | 'follow'
  | 'group_invite'
  | 'event_invite'
  | 'announcement'
  | 'message';

export interface AppNotification {
  id: string;
  recipientId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  type: NotificationType;
  entityId: string; // e.g. postId, conversationId, eventId, groupId
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  requesterId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected' | 'blocked';
  createdAt: string;
  updatedAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'post' | 'comment' | 'user' | 'group' | 'message';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: string;
}
