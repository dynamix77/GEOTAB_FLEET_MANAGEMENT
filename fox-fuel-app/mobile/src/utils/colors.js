// Fox Fuel Mobile App Color Scheme

export const colors = {
  // Primary brand colors
  primary: '#2563eb',
  primaryDark: '#1d4ed8',
  primaryLight: '#3b82f6',
  primaryBg: '#eff6ff',

  // Secondary colors
  secondary: '#64748b',
  secondaryDark: '#475569',
  secondaryLight: '#94a3b8',

  // Status colors
  success: '#22c55e',
  successDark: '#16a34a',
  successLight: '#4ade80',
  successBg: '#dcfce7',

  warning: '#eab308',
  warningDark: '#ca8a04',
  warningLight: '#facc15',
  warningBg: '#fef9c3',

  danger: '#ef4444',
  dangerDark: '#dc2626',
  dangerLight: '#f87171',
  dangerBg: '#fee2e2',

  // Neutral colors
  white: '#ffffff',
  black: '#000000',
  gray50: '#f9fafb',
  gray100: '#f3f4f6',
  gray200: '#e5e7eb',
  gray300: '#d1d5db',
  gray400: '#9ca3af',
  gray500: '#6b7280',
  gray600: '#4b5563',
  gray700: '#374151',
  gray800: '#1f2937',
  gray900: '#111827',

  // Specific UI colors
  background: '#f3f4f6',
  cardBackground: '#ffffff',
  textPrimary: '#1f2937',
  textSecondary: '#6b7280',
  textMuted: '#9ca3af',
  border: '#e5e7eb',
  divider: '#e5e7eb',

  // Tab bar colors
  tabActive: '#2563eb',
  tabInactive: '#9ca3af',

  // Severity colors for diagnostics
  severityRed: '#ef4444',
  severityYellow: '#eab308',
  severityGreen: '#22c55e',
};

export const getSeverityColor = (severity) => {
  switch (severity) {
    case 'RED':
      return colors.severityRed;
    case 'YELLOW':
      return colors.severityYellow;
    case 'GREEN':
      return colors.severityGreen;
    default:
      return colors.gray500;
  }
};

export const getHealthColor = (score) => {
  if (score >= 70) return colors.success;
  if (score >= 40) return colors.warning;
  return colors.danger;
};

export default colors;
