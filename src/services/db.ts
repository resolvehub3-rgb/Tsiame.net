import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  increment,
  serverTimestamp,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import {
  Post,
  PostReaction,
  Comment,
  Group,
  CommunityEvent,
  Announcement,
  Conversation,
  Message,
  AppNotification,
  Report,
  ReactionType,
  EventRsvpStatus,
  UserProfile,
  CulturalLandmark,
  LandmarkReview,
  LandmarkCheckIn
} from '../types';

// ================= POSTS =================

export function subscribeToPosts(callback: (posts: Post[]) => void, groupId?: string) {
  let q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
  if (groupId) {
    q = query(collection(db, 'posts'), where('groupId', '==', groupId), orderBy('createdAt', 'desc'), limit(50));
  }

  return onSnapshot(q, (snapshot) => {
    const posts: Post[] = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data()
    })) as Post[];
    callback(posts);
  }, (error) => {
    console.error('Error in subscribeToPosts:', error);
  });
}

export async function createPost(postData: Omit<Post, 'id' | 'likesCount' | 'reactions' | 'commentsCount' | 'sharesCount' | 'createdAt'>): Promise<string> {
  const postsRef = collection(db, 'posts');
  const newDoc = await addDoc(postsRef, {
    ...postData,
    likesCount: 0,
    reactions: {
      clap: 0,
      heart: 0,
      ayekoo: 0,
      blessing: 0,
      celebrate: 0,
      wisdom: 0,
      support: 0,
      like: 0,
      love: 0,
      haha: 0,
      sad: 0,
      angry: 0
    },
    commentsCount: 0,
    sharesCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  return newDoc.id;
}

export async function deletePost(postId: string): Promise<void> {
  await deleteDoc(doc(db, 'posts', postId));
}

// Multi-reactions (cultural reactions and real-time counters)
export async function togglePostReaction(
  postId: string,
  user: { uid: string; fullName: string; avatarUrl?: string },
  reactionType: ReactionType,
  postAuthorId?: string
): Promise<{ added: boolean; type: ReactionType | null }> {
  const reactionRef = doc(db, 'posts', postId, 'reactions', user.uid);
  const postRef = doc(db, 'posts', postId);

  const existingReactionSnap = await getDoc(reactionRef);

  if (existingReactionSnap.exists()) {
    const existingType = existingReactionSnap.data()?.type as ReactionType;
    if (existingType === reactionType) {
      // Remove reaction
      await deleteDoc(reactionRef);
      await updateDoc(postRef, {
        likesCount: increment(-1),
        [`reactions.${existingType}`]: increment(-1)
      });
      return { added: false, type: null };
    } else {
      // Change reaction
      await setDoc(reactionRef, {
        userId: user.uid,
        userName: user.fullName,
        userAvatar: user.avatarUrl || '',
        type: reactionType,
        createdAt: new Date().toISOString()
      });
      await updateDoc(postRef, {
        [`reactions.${existingType}`]: increment(-1),
        [`reactions.${reactionType}`]: increment(1)
      });
      return { added: true, type: reactionType };
    }
  } else {
    // Add new reaction
    await setDoc(reactionRef, {
      userId: user.uid,
      userName: user.fullName,
      userAvatar: user.avatarUrl || '',
      type: reactionType,
      createdAt: new Date().toISOString()
    });
    await updateDoc(postRef, {
      likesCount: increment(1),
      [`reactions.${reactionType}`]: increment(1)
    });

    // Trigger notification to author if author is not the reactor
    if (postAuthorId && postAuthorId !== user.uid) {
      await createNotification({
        recipientId: postAuthorId,
        senderId: user.uid,
        senderName: user.fullName,
        senderAvatar: user.avatarUrl,
        type: 'like',
        entityId: postId,
        message: `reacted with ${reactionType} to your post in the community.`
      });
    }

    return { added: true, type: reactionType };
  }
}

export function subscribeToPostReaction(
  postId: string,
  userId: string,
  callback: (reactionType: ReactionType | null) => void
) {
  const reactionRef = doc(db, 'posts', postId, 'reactions', userId);
  return onSnapshot(
    reactionRef,
    (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data().type as ReactionType);
      } else {
        callback(null);
      }
    },
    (err) => {
      console.warn('subscribeToPostReaction notice:', err.message);
    }
  );
}

export function subscribeToPostReactionsList(
  postId: string,
  callback: (reactions: PostReaction[]) => void
) {
  const reactionsQuery = query(
    collection(db, 'posts', postId, 'reactions'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    reactionsQuery,
    (snapshot) => {
      const reactions = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as PostReaction[];
      callback(reactions);
    },
    (err) => {
      console.warn('subscribeToPostReactionsList notice:', err.message);
    }
  );
}

// ================= COMMENTS & NESTED REPLIES =================

export function subscribeToComments(postId: string, callback: (comments: Comment[]) => void) {
  const q = query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const comments = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Comment[];
      callback(comments);
    },
    (err) => {
      console.warn('subscribeToComments notice:', err.message);
    }
  );
}

export async function createComment(
  postId: string,
  comment: Omit<Comment, 'id' | 'likesCount' | 'createdAt'>,
  postAuthorId?: string
): Promise<string> {
  const commentsRef = collection(db, 'posts', postId, 'comments');
  const postRef = doc(db, 'posts', postId);

  const newDoc = await addDoc(commentsRef, {
    ...comment,
    likesCount: 0,
    createdAt: new Date().toISOString()
  });

  await updateDoc(postRef, {
    commentsCount: increment(1)
  });

  // Notify post author or parent comment author
  if (postAuthorId && postAuthorId !== comment.authorId) {
    await createNotification({
      recipientId: postAuthorId,
      senderId: comment.authorId,
      senderName: comment.authorName,
      senderAvatar: comment.authorAvatar,
      type: comment.parentId ? 'reply' : 'comment',
      entityId: postId,
      message: comment.parentId
        ? `replied to a comment on your post.`
        : `commented on your post.`
    });
  }

  return newDoc.id;
}

export async function deleteComment(postId: string, commentId: string): Promise<void> {
  await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
  await updateDoc(doc(db, 'posts', postId), {
    commentsCount: increment(-1)
  });
}

// ================= SAVED POSTS =================

export async function toggleSavePost(userId: string, postId: string): Promise<boolean> {
  const saveId = `${userId}_${postId}`;
  const saveRef = doc(db, 'savedPosts', saveId);
  const snap = await getDoc(saveRef);

  if (snap.exists()) {
    await deleteDoc(saveRef);
    return false;
  } else {
    await setDoc(saveRef, {
      userId,
      postId,
      savedAt: new Date().toISOString()
    });
    return true;
  }
}

export function subscribeToSavedPostIds(userId: string, callback: (postIds: string[]) => void) {
  const q = query(collection(db, 'savedPosts'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const ids = snapshot.docs.map((docSnap) => docSnap.data().postId as string);
      callback(ids);
    },
    (err) => {
      console.warn('subscribeToSavedPostIds notice:', err.message);
    }
  );
}

// ================= GROUPS =================

export function subscribeToGroups(callback: (groups: Group[]) => void) {
  const q = query(collection(db, 'groups'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const groups = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Group[];
      callback(groups);
    },
    (err) => {
      console.warn('subscribeToGroups notice:', err.message);
    }
  );
}

export async function createGroup(
  groupData: Omit<Group, 'id' | 'membersCount' | 'createdAt'>,
  creatorUser: { uid: string; fullName: string; avatarUrl?: string }
): Promise<string> {
  const groupsRef = collection(db, 'groups');
  const newGroupDoc = await addDoc(groupsRef, {
    ...groupData,
    creatorId: creatorUser.uid,
    creatorName: creatorUser.fullName,
    membersCount: 1,
    createdAt: new Date().toISOString()
  });

  // Add creator as Owner member
  await setDoc(doc(db, 'groups', newGroupDoc.id, 'members', creatorUser.uid), {
    userId: creatorUser.uid,
    userName: creatorUser.fullName,
    userAvatar: creatorUser.avatarUrl || '',
    role: 'owner',
    joinedAt: new Date().toISOString()
  });

  return newGroupDoc.id;
}

export async function toggleJoinGroup(
  groupId: string,
  user: { uid: string; fullName: string; avatarUrl?: string }
): Promise<boolean> {
  const memberRef = doc(db, 'groups', groupId, 'members', user.uid);
  const groupRef = doc(db, 'groups', groupId);
  const memberSnap = await getDoc(memberRef);

  if (memberSnap.exists()) {
    await deleteDoc(memberRef);
    await updateDoc(groupRef, {
      membersCount: increment(-1)
    });
    return false;
  } else {
    await setDoc(memberRef, {
      userId: user.uid,
      userName: user.fullName,
      userAvatar: user.avatarUrl || '',
      role: 'member',
      joinedAt: new Date().toISOString()
    });
    await updateDoc(groupRef, {
      membersCount: increment(1)
    });
    return true;
  }
}

export function subscribeToGroupMembership(
  groupId: string,
  userId: string,
  callback: (isMember: boolean) => void
) {
  const memberRef = doc(db, 'groups', groupId, 'members', userId);
  return onSnapshot(
    memberRef,
    (docSnap) => {
      callback(docSnap.exists());
    },
    (err) => {
      console.warn('subscribeToGroupMembership notice:', err.message);
    }
  );
}

// ================= EVENTS & RSVP =================

export function subscribeToEvents(callback: (events: CommunityEvent[]) => void) {
  const q = query(collection(db, 'events'), orderBy('startDate', 'asc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const events = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as CommunityEvent[];
      callback(events);
    },
    (err) => {
      console.warn('subscribeToEvents notice:', err.message);
    }
  );
}

export async function createEvent(
  eventData: Omit<CommunityEvent, 'id' | 'attendeesCount' | 'interestedCount' | 'createdAt'>
): Promise<string> {
  const eventsRef = collection(db, 'events');
  const newDoc = await addDoc(eventsRef, {
    ...eventData,
    attendeesCount: 1,
    interestedCount: 0,
    createdAt: new Date().toISOString()
  });

  // Add organizer as 'going'
  await setDoc(doc(db, 'events', newDoc.id, 'attendees', eventData.organizerId), {
    userId: eventData.organizerId,
    userName: eventData.organizerName,
    userAvatar: eventData.organizerAvatar || '',
    status: 'going',
    updatedAt: new Date().toISOString()
  });

  return newDoc.id;
}

export async function rsvpEvent(
  eventId: string,
  user: { uid: string; fullName: string; avatarUrl?: string },
  status: EventRsvpStatus
): Promise<void> {
  const attendeeRef = doc(db, 'events', eventId, 'attendees', user.uid);
  const eventRef = doc(db, 'events', eventId);

  const existingSnap = await getDoc(attendeeRef);
  const oldStatus = existingSnap.exists() ? (existingSnap.data()?.status as EventRsvpStatus) : null;

  if (oldStatus === status) {
    // Toggle off
    await deleteDoc(attendeeRef);
    if (oldStatus === 'going') await updateDoc(eventRef, { attendeesCount: increment(-1) });
    if (oldStatus === 'interested') await updateDoc(eventRef, { interestedCount: increment(-1) });
    return;
  }

  // Update attendee doc
  await setDoc(attendeeRef, {
    userId: user.uid,
    userName: user.fullName,
    userAvatar: user.avatarUrl || '',
    status,
    updatedAt: new Date().toISOString()
  });

  // Adjust counters
  const updates: any = {};
  if (oldStatus === 'going') updates.attendeesCount = increment(-1);
  if (oldStatus === 'interested') updates.interestedCount = increment(-1);

  if (status === 'going') updates.attendeesCount = increment(1);
  if (status === 'interested') updates.interestedCount = increment(1);

  if (Object.keys(updates).length > 0) {
    await updateDoc(eventRef, updates);
  }
}

export function subscribeToUserEventRsvp(
  eventId: string,
  userId: string,
  callback: (status: EventRsvpStatus | null) => void
) {
  const attendeeRef = doc(db, 'events', eventId, 'attendees', userId);
  return onSnapshot(
    attendeeRef,
    (docSnap) => {
      if (docSnap.exists()) {
        callback(docSnap.data().status as EventRsvpStatus);
      } else {
        callback(null);
      }
    },
    (err) => {
      console.warn('subscribeToUserEventRsvp notice:', err.message);
    }
  );
}

// ================= ANNOUNCEMENTS =================

export function subscribeToAnnouncements(callback: (announcements: Announcement[]) => void) {
  const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(20));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Announcement[];
      callback(items);
    },
    (err) => {
      console.warn('subscribeToAnnouncements notice:', err.message);
    }
  );
}

export async function createAnnouncement(
  data: Omit<Announcement, 'id' | 'createdAt'>
): Promise<string> {
  const ref = collection(db, 'announcements');
  const newDoc = await addDoc(ref, {
    ...data,
    createdAt: new Date().toISOString()
  });
  return newDoc.id;
}

// ================= NOTIFICATIONS =================

export function subscribeToUserNotifications(
  userId: string,
  callback: (notifications: AppNotification[]) => void
) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const notifications = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as AppNotification[];
      callback(notifications);
    },
    (err) => {
      console.warn('subscribeToUserNotifications notice:', err.message);
    }
  );
}

export async function createNotification(
  notification: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>
): Promise<void> {
  if (notification.recipientId === notification.senderId) return;

  await addDoc(collection(db, 'notifications'), {
    ...notification,
    isRead: false,
    createdAt: new Date().toISOString()
  });
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  await updateDoc(doc(db, 'notifications', notificationId), {
    isRead: true
  });
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', userId),
    where('isRead', '==', false)
  );
  const snap = await getDocs(q);
  const batch = writeBatch(db);
  snap.docs.forEach((d) => {
    batch.update(d.ref, { isRead: true });
  });
  await batch.commit();
}

// ================= CONVERSATIONS & MESSAGING =================

export function subscribeToUserConversations(
  userId: string,
  callback: (conversations: Conversation[]) => void
) {
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', userId),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const convos = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Conversation[];
      callback(convos);
    },
    (err) => {
      console.warn('subscribeToUserConversations notice:', err.message);
    }
  );
}

export function subscribeToConversationMessages(
  conversationId: string,
  callback: (messages: Message[]) => void
) {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Message[];
      callback(messages);
    },
    (err) => {
      console.warn('subscribeToConversationMessages notice:', err.message);
    }
  );
}

export async function sendMessage(
  conversationId: string,
  sender: { uid: string; fullName: string; avatarUrl?: string },
  text: string,
  mediaUrl?: string
): Promise<string> {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const now = new Date().toISOString();

  const newDoc = await addDoc(messagesRef, {
    conversationId,
    senderId: sender.uid,
    senderName: sender.fullName,
    senderAvatar: sender.avatarUrl || '',
    text,
    mediaUrl: mediaUrl || null,
    readBy: [sender.uid],
    createdAt: now
  });

  const convRef = doc(db, 'conversations', conversationId);
  await updateDoc(convRef, {
    lastMessage: text || (mediaUrl ? 'Sent a photo' : ''),
    lastMessageTimestamp: now,
    lastSenderId: sender.uid,
    updatedAt: now
  });

  return newDoc.id;
}

export async function getOrCreateDirectConversation(
  currentUser: { uid: string; fullName: string; avatarUrl?: string; username: string },
  targetUser: { uid: string; fullName: string; avatarUrl?: string; username: string }
): Promise<string> {
  const sortedIds = [currentUser.uid, targetUser.uid].sort();
  const conversationId = `dm_${sortedIds[0]}_${sortedIds[1]}`;

  const convRef = doc(db, 'conversations', conversationId);
  const convSnap = await getDoc(convRef);

  if (!convSnap.exists()) {
    const now = new Date().toISOString();
    await setDoc(convRef, {
      id: conversationId,
      participantIds: [currentUser.uid, targetUser.uid],
      participants: {
        [currentUser.uid]: {
          name: currentUser.fullName,
          avatar: currentUser.avatarUrl || '',
          username: currentUser.username
        },
        [targetUser.uid]: {
          name: targetUser.fullName,
          avatar: targetUser.avatarUrl || '',
          username: targetUser.username
        }
      },
      lastMessage: '',
      lastMessageTimestamp: now,
      lastSenderId: '',
      isGroupChat: false,
      unreadCounts: {
        [currentUser.uid]: 0,
        [targetUser.uid]: 0
      },
      updatedAt: now
    });
  }

  return conversationId;
}

// ================= USER PROFILES, FOLLOWS & FRIENDSHIPS =================

export function subscribeToUserProfiles(callback: (users: UserProfile[]) => void) {
  const q = query(collection(db, 'users'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const users = snapshot.docs.map((docSnap) => ({
        uid: docSnap.id,
        ...docSnap.data()
      })) as UserProfile[];
      callback(users);
    },
    (err) => {
      console.warn('subscribeToUserProfiles notice:', err.message);
    }
  );
}

export async function toggleFollow(followerId: string, followingId: string): Promise<boolean> {
  const followId = `${followerId}_${followingId}`;
  const followRef = doc(db, 'follows', followId);
  const snap = await getDoc(followRef);

  const followerUserRef = doc(db, 'users', followerId);
  const followingUserRef = doc(db, 'users', followingId);

  if (snap.exists()) {
    await deleteDoc(followRef);
    await updateDoc(followerUserRef, { followingCount: increment(-1) });
    await updateDoc(followingUserRef, { followersCount: increment(-1) });
    return false;
  } else {
    await setDoc(followRef, {
      followerId,
      followingId,
      createdAt: new Date().toISOString()
    });
    await updateDoc(followerUserRef, { followingCount: increment(1) });
    await updateDoc(followingUserRef, { followersCount: increment(1) });

    // Send notification
    const followerSnap = await getDoc(followerUserRef);
    const followerData = followerSnap.data();
    await createNotification({
      recipientId: followingId,
      senderId: followerId,
      senderName: followerData?.fullName || 'A community member',
      senderAvatar: followerData?.avatarUrl || '',
      type: 'follow',
      entityId: followerId,
      message: `started following you on TCN.`
    });

    return true;
  }
}

export function subscribeToIsFollowing(
  followerId: string,
  followingId: string,
  callback: (isFollowing: boolean) => void
) {
  const followId = `${followerId}_${followingId}`;
  const followRef = doc(db, 'follows', followId);
  return onSnapshot(
    followRef,
    (snap) => {
      callback(snap.exists());
    },
    (err) => {
      console.warn('subscribeToIsFollowing notice:', err.message);
    }
  );
}

// ================= REPORTS & MODERATION =================

export async function submitReport(reportData: Omit<Report, 'id' | 'status' | 'createdAt'>): Promise<string> {
  const reportsRef = collection(db, 'reports');
  const newDoc = await addDoc(reportsRef, {
    ...reportData,
    status: 'pending',
    createdAt: new Date().toISOString()
  });
  return newDoc.id;
}

export function subscribeToReports(callback: (reports: Report[]) => void) {
  const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const reports = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as Report[];
      callback(reports);
    },
    (err) => {
      console.warn('subscribeToReports notice:', err.message);
    }
  );
}

export async function updateReportStatus(reportId: string, status: 'resolved' | 'dismissed'): Promise<void> {
  await updateDoc(doc(db, 'reports', reportId), {
    status
  });
}

// Block user
export async function toggleBlockUser(userId: string, targetUserId: string): Promise<boolean> {
  const blockId = `${userId}_${targetUserId}`;
  const blockRef = doc(db, 'blockedUsers', blockId);
  const snap = await getDoc(blockRef);

  if (snap.exists()) {
    await deleteDoc(blockRef);
    return false;
  } else {
    await setDoc(blockRef, {
      userId,
      blockedUserId: targetUserId,
      createdAt: new Date().toISOString()
    });
    return true;
  }
}

// ================= CULTURAL LANDMARKS & HERITAGE MAP (REALTIME) =================

export function subscribeToCulturalLandmarks(callback: (landmarks: CulturalLandmark[]) => void) {
  const q = query(collection(db, 'culturalLandmarks'));
  return onSnapshot(
    q,
    (snapshot) => {
      const landmarks: CulturalLandmark[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          ...data
        } as CulturalLandmark;
      });
      callback(landmarks);
    },
    (err) => {
      console.warn('subscribeToCulturalLandmarks error:', err.message);
    }
  );
}

export async function createCulturalLandmark(
  landmarkData: Omit<CulturalLandmark, 'id' | 'createdAt' | 'updatedAt' | 'checkInsCount'>
): Promise<string> {
  const landmarksRef = collection(db, 'culturalLandmarks');
  const now = new Date().toISOString();
  const newDoc = await addDoc(landmarksRef, {
    ...landmarkData,
    checkInsCount: 0,
    createdAt: now,
    updatedAt: now
  });
  return newDoc.id;
}

export async function updateCulturalLandmark(
  id: string,
  updates: Partial<CulturalLandmark>
): Promise<void> {
  const landmarkRef = doc(db, 'culturalLandmarks', id);
  await updateDoc(landmarkRef, {
    ...updates,
    updatedAt: new Date().toISOString()
  });
}

export async function deleteCulturalLandmark(id: string): Promise<void> {
  await deleteDoc(doc(db, 'culturalLandmarks', id));
}

// Real-time Check-in toggle with transactional counter sync
export async function toggleLandmarkCheckIn(
  landmarkId: string,
  user: { uid: string; fullName: string; avatarUrl?: string }
): Promise<boolean> {
  const checkInRef = doc(db, 'culturalLandmarks', landmarkId, 'checkIns', user.uid);
  const landmarkRef = doc(db, 'culturalLandmarks', landmarkId);

  const snap = await getDoc(checkInRef);

  if (snap.exists()) {
    await deleteDoc(checkInRef);
    try {
      await updateDoc(landmarkRef, {
        checkInsCount: increment(-1)
      });
    } catch {
      // Landmark doc might not exist yet if local fallback
    }
    return false;
  } else {
    await setDoc(checkInRef, {
      id: user.uid,
      landmarkId,
      userId: user.uid,
      userName: user.fullName,
      userAvatar: user.avatarUrl || '',
      createdAt: new Date().toISOString()
    });
    try {
      await updateDoc(landmarkRef, {
        checkInsCount: increment(1)
      });
    } catch {
      // ignore
    }
    return true;
  }
}

// Real-time listener for user check-in status across landmarks
export function subscribeToLandmarkCheckIns(
  landmarkId: string,
  callback: (checkIns: LandmarkCheckIn[]) => void
) {
  const q = query(
    collection(db, 'culturalLandmarks', landmarkId, 'checkIns'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const checkIns = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      })) as LandmarkCheckIn[];
      callback(checkIns);
    },
    (err) => {
      console.warn('subscribeToLandmarkCheckIns error:', err.message);
    }
  );
}

// Real-time listener for reviews and oral testimonies for a landmark
export function subscribeToLandmarkReviews(
  landmarkId: string,
  callback: (reviews: LandmarkReview[]) => void
) {
  const q = query(
    collection(db, 'culturalLandmarks', landmarkId, 'reviews'),
    orderBy('createdAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const reviews = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      })) as LandmarkReview[];
      callback(reviews);
    },
    (err) => {
      console.warn('subscribeToLandmarkReviews error:', err.message);
    }
  );
}

export async function addLandmarkReview(
  reviewData: Omit<LandmarkReview, 'id' | 'createdAt'>
): Promise<string> {
  const reviewsRef = collection(db, 'culturalLandmarks', reviewData.landmarkId, 'reviews');
  const newDoc = await addDoc(reviewsRef, {
    ...reviewData,
    createdAt: new Date().toISOString()
  });
  return newDoc.id;
}

// Seed the authentic historical records to Firestore if the collection is empty
export async function seedInitialLandmarksIfEmpty(defaultLandmarks: CulturalLandmark[]): Promise<number> {
  const landmarksRef = collection(db, 'culturalLandmarks');
  const snap = await getDocs(query(landmarksRef, limit(1)));

  if (!snap.empty) {
    return 0; // Already seeded
  }

  const batch = writeBatch(db);
  let count = 0;

  for (const landmark of defaultLandmarks) {
    const docRef = doc(db, 'culturalLandmarks', landmark.id);
    batch.set(docRef, {
      ...landmark,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    count++;
  }

  await batch.commit();
  return count;
}
