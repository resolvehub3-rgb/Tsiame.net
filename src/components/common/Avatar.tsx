import React from 'react';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showOnline?: boolean;
  isOnline?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
  '2xl': 'w-24 h-24 text-2xl'
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  showOnline = false,
  isOnline = true,
  className = '',
  onClick
}) => {
  const [hasError, setHasError] = React.useState(false);

  const getInitials = (n: string) => {
    if (!n) return 'T';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const defaultAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'Tsiame')}&backgroundColor=1e293b,0f172a,334155`;

  return (
    <div
      id={`avatar-${name.replace(/\s+/g, '-').toLowerCase()}`}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${sizeClasses[size]} ${
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
      } ${className}`}
    >
      {src && !hasError ? (
        <img
          src={src}
          alt={name}
          onError={() => setHasError(true)}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-full border border-slate-200 dark:border-slate-800 shadow-xs"
        />
      ) : (
        <div className="w-full h-full rounded-full bg-linear-to-tr from-amber-600 to-indigo-600 flex items-center justify-center text-white font-bold tracking-wider shadow-xs border border-white/20">
          {getInitials(name)}
        </div>
      )}

      {showOnline && (
        <span
          className={`absolute bottom-0 right-0 rounded-full ring-2 ring-white dark:ring-slate-900 ${
            isOnline ? 'bg-emerald-500' : 'bg-slate-400'
          } ${size === 'xs' || size === 'sm' ? 'w-2 h-2' : 'w-3 h-3'}`}
        />
      )}
    </div>
  );
};
