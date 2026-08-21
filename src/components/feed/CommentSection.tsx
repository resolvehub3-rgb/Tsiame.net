import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  Heart,
  Reply,
  Trash2,
  CornerDownRight,
  Mic,
  Square,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  X,
  Radio
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Comment } from '../../types';
import { subscribeToComments, createComment, deleteComment } from '../../services/db';
import { Avatar } from '../common/Avatar';
import { formatDistanceToNow } from 'date-fns';

interface CommentSectionProps {
  postId: string;
  postAuthorId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ postId, postAuthorId }) => {
  const { user, profile, setShowAuthModal } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Audio Voice Recording States
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [recordedAudioDuration, setRecordedAudioDuration] = useState<number>(0);
  const [recordingError, setRecordingError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToComments(postId, (data) => {
      setComments(data);
    });
    return () => unsubscribe();
  }, [postId]);

  // Clean up recording timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startVoiceRecording = async () => {
    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }

    setRecordingError(null);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setRecordingError('Microphone not supported on this browser/device.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm;codecs=opus' });
        // Convert blob to DataURL for reliable storage
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Data = reader.result as string;
          setRecordedAudioUrl(base64Data);
          setRecordedAudioDuration(recordingSeconds || 1);
        };
        reader.readAsDataURL(audioBlob);

        // Stop all tracks to release mic
        stream.getTracks().forEach((track) => track.stop());
      };

      recorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);

      // Start elapsed timer
      timerIntervalRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 120) {
            // Max 2 minutes
            stopVoiceRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err: any) {
      console.error('Failed to access microphone:', err);
      setRecordingError('Microphone permission denied or unavailable.');
      setIsRecording(false);
    }
  };

  const stopVoiceRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const cancelVoiceRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordedAudioUrl(null);
    setRecordedAudioDuration(0);
    setRecordingSeconds(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() && !recordedAudioUrl) return;

    if (!user || !profile) {
      setShowAuthModal(true);
      return;
    }

    setSubmitting(true);
    try {
      await createComment(
        postId,
        {
          postId,
          authorId: user.uid,
          authorName: profile.fullName,
          authorAvatar: profile.avatarUrl || '',
          authorClan: profile.clanOrTown || 'Tsiame',
          content: newCommentText.trim() || (recordedAudioUrl ? '🎙️ [Audio Voice Note]' : ''),
          audioUrl: recordedAudioUrl || undefined,
          audioDuration: recordedAudioUrl ? recordedAudioDuration : undefined,
          parentId: replyingTo?.id || undefined,
          replyToAuthorName: replyingTo?.authorName || undefined
        },
        postAuthorId
      );

      setNewCommentText('');
      setRecordedAudioUrl(null);
      setRecordedAudioDuration(0);
      setRecordingSeconds(0);
      setReplyingTo(null);
    } catch (err) {
      console.error('Comment creation failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const topLevelComments = comments.filter((c) => !c.parentId);
  const getReplies = (parentId: string) => comments.filter((c) => c.parentId === parentId);

  return (
    <div
      id={`comment-section-${postId}`}
      className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3"
    >
      {/* List of comments */}
      <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <p className="text-xs text-center text-slate-400 py-3">
            No comments yet. Share your voice or leave a voice note on this community update!
          </p>
        ) : (
          topLevelComments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              <CommentItem
                comment={comment}
                postId={postId}
                currentUserId={user?.uid}
                onReply={(c) => setReplyingTo(c)}
              />

              {/* Nested Replies */}
              {getReplies(comment.id).map((reply) => (
                <div key={reply.id} className="pl-6 md:pl-8 flex items-start gap-1">
                  <CornerDownRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-2" />
                  <div className="flex-1">
                    <CommentItem
                      comment={reply}
                      postId={postId}
                      currentUserId={user?.uid}
                      isReply
                      onReply={(c) => setReplyingTo(c)}
                    />
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>

      {/* Reply banner if active */}
      {replyingTo && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-amber-500/10 rounded-lg text-xs text-amber-700 dark:text-amber-300">
          <span>Replying to <strong>{replyingTo.authorName}</strong></span>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="hover:underline font-bold"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Recording Error notice if any */}
      {recordingError && (
        <div className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-lg text-[11px] flex items-center justify-between">
          <span>{recordingError}</span>
          <button type="button" onClick={() => setRecordingError(null)} className="font-bold">
            ×
          </button>
        </div>
      )}

      {/* Recorded Audio Preview before Sending */}
      {recordedAudioUrl && !isRecording && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-slate-800 border border-amber-500/30 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <Radio className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-900 dark:text-white block">
                Recorded Voice Reply ({recordedAudioDuration}s)
              </span>
              <audio src={recordedAudioUrl} controls className="h-7 w-full max-w-xs mt-1" />
            </div>
          </div>
          <button
            type="button"
            onClick={cancelVoiceRecording}
            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
            title="Discard voice note"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Voice Recording Live Bar */}
      {isRecording ? (
        <div className="flex items-center justify-between gap-3 p-2.5 rounded-full bg-rose-500/10 border border-rose-500/30">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping" />
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
              Recording voice note...
            </span>
            <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
              {Math.floor(recordingSeconds / 60)}:{(recordingSeconds % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cancelVoiceRecording}
              className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 transition"
              title="Cancel"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={stopVoiceRecording}
              className="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1 transition shadow-xs cursor-pointer"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Done</span>
            </button>
          </div>
        </div>
      ) : (
        /* Standard Add Comment Input with Voice Record button */
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Avatar
            src={profile?.avatarUrl}
            name={profile?.fullName || 'Guest'}
            size="sm"
          />
          <div className="flex-1 relative flex items-center">
            <input
              id={`comment-input-${postId}`}
              type="text"
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder={
                replyingTo
                  ? `Reply to ${replyingTo.authorName}...`
                  : recordedAudioUrl
                    ? 'Add optional caption to voice note...'
                    : 'Write a comment or record voice note...'
              }
              className="w-full pl-3 pr-18 py-2 text-xs bg-slate-100 dark:bg-slate-800/90 rounded-full text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-amber-500"
            />

            {/* Mic recording trigger button */}
            <button
              id={`voice-record-btn-${postId}`}
              type="button"
              onClick={startVoiceRecording}
              className="absolute right-9 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-500 hover:text-amber-600 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title="Record voice audio reply"
            >
              <Mic className="w-3.5 h-3.5" />
            </button>

            {/* Send comment / voice reply button */}
            <button
              id={`comment-submit-btn-${postId}`}
              type="submit"
              disabled={submitting || (!newCommentText.trim() && !recordedAudioUrl)}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white disabled:opacity-40 transition cursor-pointer"
              title="Send reply"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

interface CommentItemProps {
  comment: Comment;
  postId: string;
  currentUserId?: string;
  isReply?: boolean;
  onReply: (comment: Comment) => void;
}

const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  postId,
  currentUserId,
  isReply = false,
  onReply
}) => {
  const isAuthor = currentUserId === comment.authorId;

  const handleDelete = async () => {
    if (confirm('Delete this comment?')) {
      await deleteComment(postId, comment.id);
    }
  };

  const timeAgo = (() => {
    try {
      return formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true });
    } catch {
      return 'just now';
    }
  })();

  return (
    <div className="flex items-start gap-2 group text-xs">
      <Avatar src={comment.authorAvatar} name={comment.authorName} size="xs" />
      <div className="flex-1 min-w-0">
        <div className="inline-block max-w-full bg-slate-100 dark:bg-slate-800/80 rounded-2xl px-3 py-2 text-slate-900 dark:text-white">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="font-bold text-slate-900 dark:text-white">
              {comment.authorName}
            </span>
            {comment.authorClan && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">
                {comment.authorClan}
              </span>
            )}
          </div>

          {/* Text Content */}
          {comment.content && comment.content !== '🎙️ [Audio Voice Note]' && (
            <p className="text-slate-700 dark:text-slate-200 break-words mb-1">
              {comment.replyToAuthorName && (
                <span className="text-amber-600 dark:text-amber-400 font-medium mr-1">
                  @{comment.replyToAuthorName}
                </span>
              )}
              {comment.content}
            </p>
          )}

          {/* Embedded Audio Player for Voice Note Reply */}
          {comment.audioUrl && (
            <div className="mt-1 mb-0.5">
              <AudioVoicePlayer audioUrl={comment.audioUrl} duration={comment.audioDuration} />
            </div>
          )}
        </div>

        {/* Comment Action Links */}
        <div className="flex items-center gap-3 mt-1 ml-2 text-[10px] text-slate-400">
          <span>{timeAgo}</span>
          <button
            type="button"
            onClick={() => onReply(comment)}
            className="font-semibold hover:text-amber-500 transition cursor-pointer"
          >
            Reply
          </button>

          {isAuthor && (
            <button
              type="button"
              onClick={handleDelete}
              className="text-rose-400 hover:text-rose-600 transition cursor-pointer opacity-0 group-hover:opacity-100"
              title="Delete"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface AudioVoicePlayerProps {
  audioUrl: string;
  duration?: number;
}

const AudioVoicePlayer: React.FC<AudioVoicePlayerProps> = ({ audioUrl, duration }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioTotalDuration, setAudioTotalDuration] = useState(duration || 0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    audio.onloadedmetadata = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setAudioTotalDuration(Math.round(audio.duration));
      }
    };

    audio.ontimeupdate = () => {
      setCurrentTime(Math.round(audio.currentTime));
    };

    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [audioUrl]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => console.error('Audio play error:', err));
      setIsPlaying(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  return (
    <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/25 min-w-[200px] max-w-xs">
      <button
        type="button"
        onClick={togglePlay}
        className="w-7 h-7 rounded-full bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center shrink-0 shadow-2xs transition cursor-pointer"
        title={isPlaying ? 'Pause' : 'Play voice reply'}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between text-[10px] text-amber-800 dark:text-amber-300 font-semibold mb-0.5">
          <span className="flex items-center gap-1">
            <Radio className="w-2.5 h-2.5 text-amber-600 animate-pulse" />
            <span>Voice Note</span>
          </span>
          <span className="font-mono text-[9px] text-slate-500 dark:text-slate-400">
            0:{currentTime.toString().padStart(2, '0')} / 0:
            {(audioTotalDuration || 1).toString().padStart(2, '0')}
          </span>
        </div>

        {/* Scrub Bar */}
        <input
          type="range"
          min={0}
          max={audioTotalDuration || 1}
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1 bg-amber-200 dark:bg-amber-900/40 rounded-lg appearance-none cursor-pointer accent-amber-600"
        />
      </div>
    </div>
  );
};

