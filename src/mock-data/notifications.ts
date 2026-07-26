import type { NotificationItem } from '../types';

export const generatePreloadedNotifications = (): NotificationItem[] => [
  {
    id: 'notif-1',
    title: 'Geofence Breach',
    message: 'Vikram Malhotra left assigned route at Sharma Ji Kirana Store.',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    status: 'Unread',
    category: 'GPS',
    priority: 'High',
    employeeId: 'emp-9'
  },
  {
    id: 'notif-2',
    title: 'Large Order Received',
    message: 'Priya Patel secured an order of ₹12,340.00 from Reliance Smart Supermarket.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'Unread',
    category: 'Order',
    priority: 'Medium',
    employeeId: 'emp-1'
  },
  {
    id: 'notif-3',
    title: 'Late Check-in',
    message: 'Amit Sharma checked in at 09:42 AM (Standard is 09:00 AM).',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    status: 'Read',
    category: 'Attendance',
    priority: 'Low',
    employeeId: 'emp-12'
  },
  {
    id: 'notif-4',
    title: 'Low Battery Alert',
    message: 'Divya Rao battery level dropped to 14% with GPS active.',
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    status: 'Read',
    category: 'GPS',
    priority: 'Medium',
    employeeId: 'emp-14'
  }
];
