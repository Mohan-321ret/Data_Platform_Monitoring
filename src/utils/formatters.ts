export function formatRelativeTime(isoTimestamp: string): string {
  const target = new Date(isoTimestamp).getTime();
  if (Number.isNaN(target)) {
    return isoTimestamp;
  }

  const diffSeconds = Math.floor((Date.now() - target) / 1000);
  if (diffSeconds < 60) {
    return 'Just now';
  }
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }
  return new Date(target).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}
