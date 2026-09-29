const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** 1800000 -> "₹18 LPA" (yearly) or "₹1.5 L/month" (monthly). */
export function formatSalary(
  salaryMin: number,
  salaryMax: number,
  period: 'month' | 'year' = 'year',
): string {
  const suffix = period === 'month' ? 'L/month' : 'LPA';
  const toLakh = (value: number) => {
    const lakhs = value / 100_000;
    return Number.isInteger(lakhs) ? String(lakhs) : lakhs.toFixed(1);
  };
  if (salaryMin === salaryMax) return `₹${toLakh(salaryMin)} ${suffix}`;
  return `₹${toLakh(salaryMin)}–${toLakh(salaryMax)} ${suffix}`;
}

export function formatExperience(min: number, max: number): string {
  if (min === max) return `${min} yrs`;
  return `${min}–${max} yrs`;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function timeAgo(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (Number.isNaN(seconds)) return '';
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

export const titleCase = (value: string): string =>
  value
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

/** "4.8.2026" style relative label used for "posted" chips. */
export function postedLabel(value: string): string {
  const date = new Date(value);
  const days = Math.floor((Date.now() - date.getTime()) / (24 * 60 * 60 * 1000));
  if (days <= 0) return 'Posted today';
  if (days === 1) return 'Posted yesterday';
  if (days < 7) return `Posted ${days} days ago`;
  if (days < 30) return `Posted ${Math.floor(days / 7)}w ago`;
  return `Posted ${formatDate(date)}`;
}

export const whatsappLink = (numberOrUrl: string, message: string): string => {
  const base = numberOrUrl.includes('wa.me')
    ? numberOrUrl.split('?')[0]
    : `https://wa.me/${numberOrUrl.replace(/\D/g, '')}`;
  return `${base}?text=${encodeURIComponent(message)}`;
};

export const telLink = (phone: string): string => `tel:${phone.replace(/[^\d+]/g, '')}`;
