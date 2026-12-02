export interface NavItem {
  label: string;
  path: string;
  icon: string;
}

/** The sidebar's fixed nav list, in front-desk workflow order. All entries
 * resolve to real feature areas: Reservations/Availability (A2),
 * Guests/Bookings (A3), Rooms (A4), Housekeeping (A5),
 * Dashboard/Notifications (A6). Allocation has no route of its own — it is
 * a command on the booking detail page. Icons are Material Symbols names. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'space_dashboard' },
  { label: 'Availability', path: '/availability', icon: 'calendar_month' },
  { label: 'Reservations', path: '/reservations', icon: 'event_available' },
  { label: 'Bookings', path: '/bookings', icon: 'book_online' },
  { label: 'Rooms', path: '/rooms', icon: 'meeting_room' },
  { label: 'Housekeeping', path: '/housekeeping', icon: 'cleaning_services' },
  { label: 'Guests', path: '/guests', icon: 'groups' },
  { label: 'Notifications', path: '/notifications', icon: 'notifications' },
];
