export const INDIA_LOCALE = 'en-IN';
export const INDIA_TIME_ZONE = 'Asia/Kolkata';

export const formatDate = (date, options = {}) => new Intl.DateTimeFormat(INDIA_LOCALE, {
  dateStyle: 'medium', timeStyle: 'short', timeZone: INDIA_TIME_ZONE, ...options,
}).format(new Date(date));

export const relativeDate = (date) => {
  const indiaDay = (value) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: INDIA_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(value);
    const part = Object.fromEntries(parts.map(({ type, value: partValue }) => [type, partValue]));
    return Date.UTC(Number(part.year), Number(part.month) - 1, Number(part.day)) / 86400000;
  };
  const days = indiaDay(new Date(date)) - indiaDay(new Date());
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days === -1) return 'Yesterday';
  return new Intl.DateTimeFormat(INDIA_LOCALE, { month: 'short', day: 'numeric', timeZone: INDIA_TIME_ZONE }).format(new Date(date));
};

export const initial = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
