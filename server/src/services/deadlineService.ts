export interface DeadlineInfo {
  deadline: string;
  daysRemaining: number;
  hoursRemaining: number;
  urgency: 'CRITICAL' | 'WARNING' | 'NORMAL' | 'EXPIRED';
  isExpired: boolean;
  formatted: string;
}

export function parseDeadline(deadlineDate: Date | string): DeadlineInfo {
  const d = new Date(deadlineDate);
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const hoursRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60)));
  const isExpired = diffMs <= 0;

  let urgency: 'CRITICAL' | 'WARNING' | 'NORMAL' | 'EXPIRED';
  if (isExpired) {
    urgency = 'EXPIRED';
  } else if (daysRemaining <= 7) {
    urgency = 'CRITICAL';
  } else if (daysRemaining <= 14) {
    urgency = 'WARNING';
  } else {
    urgency = 'NORMAL';
  }

  const formatted = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return {
    deadline: d.toISOString(),
    daysRemaining: Math.max(0, daysRemaining),
    hoursRemaining,
    urgency,
    isExpired,
    formatted
  };
}
