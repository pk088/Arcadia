export const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

export const formatDate = (timestamp) =>
  new Date(timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
