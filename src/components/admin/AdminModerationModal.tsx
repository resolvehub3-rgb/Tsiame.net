import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Flag, Trash2, CheckCircle, X, AlertCircle } from 'lucide-react';
import { Report } from '../../types';
import { subscribeToReports, updateReportStatus, deletePost } from '../../services/db';

interface AdminModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminModerationModal: React.FC<AdminModerationModalProps> = ({
  isOpen,
  onClose
}) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [filter, setFilter] = useState<'pending' | 'resolved' | 'dismissed'>('pending');

  useEffect(() => {
    if (!isOpen) return;
    const unsub = subscribeToReports((data) => {
      setReports(data);
    });
    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredReports = reports.filter((r) => r.status === filter);

  const handleResolve = async (reportId: string, action: 'resolved' | 'dismissed', targetId?: string) => {
    if (action === 'resolved' && targetId) {
      if (confirm('Delete target content and resolve report?')) {
        await deletePost(targetId);
        await updateReportStatus(reportId, 'resolved');
      }
    } else {
      await updateReportStatus(reportId, action);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white font-display">
                Tsiame Community Moderation Council
              </h2>
              <p className="text-xs text-slate-400">
                Review flagged posts, comments, and member reports to keep the network safe and respectful.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex gap-2 py-3 border-b border-slate-100 dark:border-slate-800">
          {(['pending', 'resolved', 'dismissed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition cursor-pointer ${
                filter === status
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {status} ({reports.filter((r) => r.status === status).length})
            </button>
          ))}
        </div>

        {/* Reports List */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3">
          {filteredReports.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              <CheckCircle className="w-10 h-10 mx-auto mb-2 text-emerald-500 opacity-60" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                No {filter} reports.
              </p>
              <p className="mt-0.5">The Tsiame Community Network is running smoothly!</p>
            </div>
          ) : (
            filteredReports.map((report) => (
              <div
                key={report.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flag className="w-4 h-4 text-rose-500" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {report.reason}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 uppercase">
                      Target: {report.targetType}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(report.createdAt).toLocaleString()}
                  </span>
                </div>

                {report.details && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    "{report.details}"
                  </p>
                )}

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Reported by: {report.reporterName}</span>

                  {report.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleResolve(report.id, 'dismissed')}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleResolve(report.id, 'resolved', report.targetId)
                        }
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete Content</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};
