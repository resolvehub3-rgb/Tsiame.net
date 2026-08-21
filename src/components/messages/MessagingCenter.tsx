import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  Send,
  Image,
  Search,
  X,
  Phone,
  Video,
  MoreVertical,
  CheckCheck,
  UserPlus,
  ArrowLeft
} from 'lucide-react';
import { Conversation, Message, UserProfile } from '../../types';
import { useAuth } from '../../context/AuthContext';
import {
  subscribeToUserConversations,
  subscribeToConversationMessages,
  sendMessage,
  getOrCreateDirectConversation,
  subscribeToUserProfiles
} from '../../services/db';
import { Avatar } from '../common/Avatar';
import { formatDistanceToNow } from 'date-fns';

interface MessagingCenterProps {
  initialConversationId?: string;
  onClose?: () => void;
}

export const MessagingCenter: React.FC<MessagingCenterProps> = ({
  initialConversationId,
  onClose
}) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    initialConversationId || null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to user's conversation threads
  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToUserConversations(user.uid, (data) => {
      setConversations(data);
      if (!activeConversationId && data.length > 0 && !initialConversationId) {
        setActiveConversationId(data[0].id);
      }
    });
    return () => unsubscribe();
  }, [user, activeConversationId, initialConversationId]);

  // Subscribe to messages in active conversation
  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      return;
    }
    const unsubscribe = subscribeToConversationMessages(activeConversationId, (msgs) => {
      setMessages(msgs);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    return () => unsubscribe();
  }, [activeConversationId]);

  // Subscribe to user list for starting new chats
  useEffect(() => {
    const unsubscribe = subscribeToUserProfiles((users) => {
      setAllUsers(users);
    });
    return () => unsubscribe();
  }, []);

  if (!user || !profile) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
        <MessageSquare className="w-12 h-12 mx-auto mb-3 text-amber-500 opacity-60" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Community Direct Messaging
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          Sign in to your account to send private messages and participate in clan group chats.
        </p>
        <button
          type="button"
          onClick={() => setShowAuthModal(true)}
          className="mt-4 px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition cursor-pointer"
        >
          Sign In to Message
        </button>
      </div>
    );
  }

  const activeConversation = conversations.find((c) => c.id === activeConversationId);

  // Get recipient profile in active conversation
  const recipientId = activeConversation?.participantIds?.find((id) => id !== user.uid);
  const recipientInfo = recipientId ? activeConversation?.participants?.[recipientId] : null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConversationId) return;

    setSending(true);
    try {
      await sendMessage(
        activeConversationId,
        { uid: user.uid, fullName: profile.fullName, avatarUrl: profile.avatarUrl },
        inputText.trim()
      );
      setInputText('');
    } catch (err) {
      console.error('Send message error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleStartChatWithUser = async (targetUser: UserProfile) => {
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
    setActiveConversationId(convoId);
    setShowNewChatModal(false);
  };

  const filteredConversations = conversations.filter((c) => {
    const otherId = c.participantIds.find((id) => id !== user.uid);
    const otherUser = otherId ? c.participants?.[otherId] : null;
    return (
      otherUser?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div
      id="messaging-center-container"
      className="h-[75vh] md:h-[80vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex overflow-hidden relative"
    >
      {/* Left Sidebar: Conversations List */}
      <div
        className={`w-full md:w-80 border-r border-slate-100 dark:border-slate-800 flex flex-col ${
          activeConversationId ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Header */}
        <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
              Messages
            </h2>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-bold">
              {conversations.length}
            </span>
          </div>
          <button
            id="start-new-chat-btn"
            type="button"
            onClick={() => setShowNewChatModal(true)}
            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 transition"
            title="Start new conversation"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="p-2.5 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 border border-slate-200 dark:border-slate-700 focus:outline-hidden"
            />
          </div>
        </div>

        {/* List of threads */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800/50">
          {filteredConversations.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              <p>No conversations found.</p>
              <button
                type="button"
                onClick={() => setShowNewChatModal(true)}
                className="mt-2 text-amber-500 font-semibold hover:underline"
              >
                Start a message with a member
              </button>
            </div>
          ) : (
            filteredConversations.map((convo) => {
              const otherUserId = convo.participantIds.find((id) => id !== user.uid);
              const otherUserData = otherUserId ? convo.participants?.[otherUserId] : null;
              const isActive = convo.id === activeConversationId;

              const timeStr = (() => {
                try {
                  return formatDistanceToNow(new Date(convo.updatedAt), { addSuffix: false });
                } catch {
                  return '';
                }
              })();

              return (
                <div
                  key={convo.id}
                  onClick={() => setActiveConversationId(convo.id)}
                  className={`p-3 flex items-center gap-3 cursor-pointer transition ${
                    isActive
                      ? 'bg-amber-500/10 dark:bg-amber-500/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Avatar
                    src={otherUserData?.avatar}
                    name={otherUserData?.name || 'Member'}
                    size="md"
                    showOnline
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {otherUserData?.name || 'Community Member'}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0 ml-1">{timeStr}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {convo.lastMessage || 'Started a conversation'}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Area: Active Message Stream */}
      <div
        className={`flex-1 flex flex-col bg-slate-50/50 dark:bg-slate-950/40 ${
          !activeConversationId ? 'hidden md:flex' : 'flex'
        }`}
      >
        {activeConversation && recipientInfo ? (
          <>
            {/* Chat Header */}
            <div className="p-3.5 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveConversationId(null)}
                  className="md:hidden p-1 rounded-lg text-slate-400 hover:text-white"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <Avatar
                  src={recipientInfo.avatar}
                  name={recipientInfo.name}
                  size="sm"
                  showOnline
                />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                    {recipientInfo.name}
                  </h3>
                  <p className="text-[10px] text-emerald-500 font-medium">Active now</p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-slate-400">
                <button type="button" className="p-2 hover:text-amber-500 transition">
                  <Phone className="w-4 h-4" />
                </button>
                <button type="button" className="p-2 hover:text-amber-500 transition">
                  <Video className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Message Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-xs">
                  <p>Send a message to start this chat with {recipientInfo.name}!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === user.uid;
                  return (
                    <div
                      key={msg.id}
                      className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
                    >
                      {!isMe && (
                        <Avatar src={msg.senderAvatar} name={msg.senderName} size="xs" />
                      )}
                      <div
                        className={`max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed ${
                          isMe
                            ? 'bg-amber-600 text-white rounded-br-xs shadow-xs'
                            : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-bl-xs border border-slate-100 dark:border-slate-700'
                        }`}
                      >
                        {msg.text && <p className="whitespace-pre-line">{msg.text}</p>}
                        {msg.mediaUrl && (
                          <img
                            src={msg.mediaUrl}
                            alt="Attachment"
                            className="mt-2 rounded-lg max-h-48 object-cover"
                          />
                        )}
                        <div
                          className={`text-[9px] mt-1 text-right flex items-center justify-end gap-1 ${
                            isMe ? 'text-amber-200' : 'text-slate-400'
                          }`}
                        >
                          <span>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {isMe && <CheckCheck className="w-3 h-3" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={`Message ${recipientInfo.name.split(' ')[0]}...`}
                className="flex-1 px-4 py-2 text-xs bg-slate-100 dark:bg-slate-800 rounded-full text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
              />
              <button
                id="send-message-btn"
                type="submit"
                disabled={sending || !inputText.trim()}
                className="p-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white transition disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
            <MessageSquare className="w-12 h-12 mb-2 opacity-30 text-amber-500" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Select a conversation
            </p>
            <p className="text-xs mt-1">Or search members to start a new chat.</p>
          </div>
        )}
      </div>

      {/* Start New Chat Modal */}
      <AnimatePresence>
        {showNewChatModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[80vh] flex flex-col"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  Start New Conversation
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewChatModal(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 space-y-1">
                {allUsers
                  .filter((u) => u.uid !== user.uid)
                  .map((u) => (
                    <div
                      key={u.uid}
                      onClick={() => handleStartChatWithUser(u)}
                      className="p-2.5 flex items-center justify-between rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatarUrl} name={u.fullName} size="sm" />
                        <div>
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                            {u.fullName}
                          </h4>
                          <span className="text-[10px] text-slate-400">
                            {u.clanOrTown || 'Tsiame'} • @{u.username}
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-amber-500">Chat →</span>
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
