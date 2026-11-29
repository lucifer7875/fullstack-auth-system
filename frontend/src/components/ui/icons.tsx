import type { ReactNode } from 'react';

/** Small outline icon set (24x24, stroke). Decorative: always hidden from assistive tech. */
function Icon({
  children,
  className = 'size-5',
}: Readonly<{ children: ReactNode; className?: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

type IconProps = Readonly<{ className?: string }>;

export const ShieldIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2 2 4-4.5" />
  </Icon>
);
export const UserIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
  </Icon>
);
export const UsersIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="9" cy="8.5" r="3" />
    <path d="M3.5 19c.6-3 2.8-4.7 5.5-4.7S13.900 16 14.500 19" />
    <path d="M16 5.800a3 3 0 0 1 0 5.400M17.500 14.500c1.800.5 3 2 3.300 4.500" />
  </Icon>
);
export const MailIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.500" />
    <path d="m4 7 8 6 8-6" />
  </Icon>
);
export const KeyIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="8" cy="15" r="3.500" />
    <path d="m10.500 12.500 8-8M15 8l2.500 2.500M17.500 5.500 20 8" />
  </Icon>
);
export const RefreshIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 11a8 8 0 0 0-14.500-4M4 5v3.500h3.500" />
    <path d="M4 13a8 8 0 0 0 14.500 4M20 19v-3.500h-3.500" />
  </Icon>
);
export const CalendarIcon = (p: IconProps) => (
  <Icon {...p}>
    <rect x="3.500" y="5" width="17" height="15" rx="2.500" />
    <path d="M8 3v4M16 3v4M3.500 10h17" />
  </Icon>
);
export const BadgeIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3.500 14 5.500l2.800-.2.800 2.700 2.400 1.400-.9 2.700.9 2.700-2.400 1.400-.8 2.700-2.800-.2-2 2-2-2-2.800.2-.8-2.700-2.400-1.400.9-2.700-.9-2.700L5.400 8l.8-2.700 2.800.2 2-2Z" />
    <path d="m9.500 12 1.800 1.800 3.200-3.500" />
  </Icon>
);
export const InfoIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Icon>
);
export const AlertIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4 3 19.500h18L12 4Z" />
    <path d="M12 10v4.500M12 17h.01" />
  </Icon>
);
export const CheckCircleIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.500 12.200 2.500 2.500 4.500-5" />
  </Icon>
);
export const XCircleIcon = (p: IconProps) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </Icon>
);
export const ArrowRightIcon = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);
