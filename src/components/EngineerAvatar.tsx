import { useState } from 'react';

interface EngineerAvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
}

export function EngineerAvatar({
  src,
  name,
  sizeClass = 'w-11 h-11',
}: EngineerAvatarProps) {
  const [failed, setFailed] = useState(false);

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (failed || !src) {
    return (
      <div
        className={`${sizeClass} rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-display font-semibold text-sm flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-700`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${name} headshot`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-lg object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800`}
    />
  );
}
