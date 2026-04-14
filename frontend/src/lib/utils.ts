import { DealStatus } from '@/types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | null): string {
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export function getStatusLabel(status: DealStatus): string {
  const labels: Record<DealStatus, string> = {
    LEAD: 'Lead',
    CONTACTED: 'Contacted',
    NEGOTIATION: 'Negotiation',
    WON: 'Won',
    LOST: 'Lost',
  };
  return labels[status];
}

export function getStatusBadgeClass(status: DealStatus): string {
  const classes: Record<DealStatus, string> = {
    LEAD: 'badge-lead',
    CONTACTED: 'badge-contacted',
    NEGOTIATION: 'badge-negotiation',
    WON: 'badge-won',
    LOST: 'badge-lost',
  };
  return classes[status];
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatNumberWithDots(val: string): string {
  const num = val.replace(/\D/g, '');
  if (!num) return '';
  return new Intl.NumberFormat('id-ID').format(parseInt(num));
}

export function parseDotsToNumber(val: string): string {
  return val.replace(/\D/g, '');
}
