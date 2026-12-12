export const EVENT_CATEGORIES = [
  'Concert',
  'Conference',
  'Sports',
  'Theatre',
  'Workshop',
  'Other',
];

export const getEventOwnerId = (event) => {
  if (!event?.createdBy) return '';
  if (typeof event.createdBy === 'object') {
    return event.createdBy._id || event.createdBy.id || '';
  }
  return String(event.createdBy);
};

export const canManageEvent = (event, user) => {
  if (!event || !user) return false;
  if (user.role === 'admin') return true;
  if (user.role !== 'organizer') return false;
  const ownerId = getEventOwnerId(event);
  return Boolean(ownerId) && ownerId === (user.id || user._id);
};

export const formatEventDate = (dateValue) => {
  if (!dateValue) return 'TBA';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'TBA';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const toDateTimeLocalValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};
