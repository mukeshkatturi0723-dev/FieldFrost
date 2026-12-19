/**
 * Clearly labelled DEMO notifications for FieldFrost 2.0.
 */

export const INITIAL_DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    category: 'risk',
    title: 'Chilli flowering watch (Demo alert)',
    message:
      'Sample forecast shows overnight lows nearing 14°C on Tuesday. Consider inspecting blossoms in Chilli plots.',
    timestamp: '2026-12-19T08:15:00Z',
    read: false,
    isDemo: true,
  },
  {
    id: 'notif-2',
    category: 'weather',
    title: 'Elevated morning humidity (Demo)',
    message:
      'Sample Visakhapatnam humidity is 78%–84% over the next 72 hours. Heavy dew may linger on shaded leaves.',
    timestamp: '2026-12-19T06:40:00Z',
    read: false,
    isDemo: true,
  },
  {
    id: 'notif-3',
    category: 'report',
    title: 'Sample report logged: RPT-104',
    message:
      'A sample community observation for North Plot (Chilli) noted heavy morning dew along the western ridge.',
    timestamp: '2026-12-18T16:20:00Z',
    read: false,
    isDemo: true,
  },
  {
    id: 'notif-4',
    category: 'weather',
    title: 'Light coastal shower window (Demo)',
    message:
      'Sunday carries a 30% sample rain probability. Routine drainage outlet checks are recommended.',
    timestamp: '2026-12-18T10:05:00Z',
    read: true,
    isDemo: true,
  },
  {
    id: 'notif-5',
    category: 'general',
    title: 'Welcome to FieldFrost 2.0 (Demo mode)',
    message:
      'You are exploring a local demonstration session. Live weather API and AWS Cognito integration are planned for future releases.',
    timestamp: '2026-12-17T09:00:00Z',
    read: true,
    isDemo: true,
  },
];
