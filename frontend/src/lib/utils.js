import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function formatDateTime(date) {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count > 0) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
}

export const severityColors = {
  low: { bg: 'bg-blue-500/10', text: 'text-blue-400', dot: 'bg-blue-400' },
  medium: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  high: { bg: 'bg-orange-500/10', text: 'text-orange-400', dot: 'bg-orange-400' },
  critical: { bg: 'bg-red-500/10', text: 'text-red-400', dot: 'bg-red-400' },
};

export const statusColors = {
  open: { bg: 'bg-red-500/10', text: 'text-red-400' },
  in_progress: { bg: 'bg-yellow-500/10', text: 'text-yellow-400' },
  resolved: { bg: 'bg-green-500/10', text: 'text-green-400' },
  closed: { bg: 'bg-gray-500/10', text: 'text-gray-400' },
};

export const congestionColor = (level) => {
  if (level < 30) return '#10b981';
  if (level < 60) return '#f59e0b';
  if (level < 80) return '#f97316';
  return '#ef4444';
};
