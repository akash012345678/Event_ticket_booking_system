/**
 * Sample placeholder data for the Organizer Dashboard and Events views.
 * Separated from live API data so real database responses can replace
 * these datasets cleanly in subsequent milestones.
 */

export const DASHBOARD_KPIS = [
  {
    id: 'total-events',
    label: 'Total Events',
    value: '24',
    change: '+12.5%',
    trend: 'up',
    caption: '6 active this month',
  },
  {
    id: 'total-bookings',
    label: 'Total Bookings',
    value: '3,842',
    change: '+18.2%',
    trend: 'up',
    caption: '412 in the last 7 days',
  },
  {
    id: 'total-revenue',
    label: 'Total Revenue',
    value: '$184,920',
    change: '+24.1%',
    trend: 'up',
    caption: 'Avg. $48.13 per ticket',
  },
  {
    id: 'total-attendees',
    label: 'Total Attendees',
    value: '3,410',
    change: '+9.4%',
    trend: 'up',
    caption: '88.7% check-in rate',
  },
];

export const BOOKING_TRENDS = [
  { month: 'Jul', bookings: 320, revenue: 15400 },
  { month: 'Aug', bookings: 410, revenue: 19800 },
  { month: 'Sep', bookings: 385, revenue: 18600 },
  { month: 'Oct', bookings: 540, revenue: 26200 },
  { month: 'Nov', bookings: 690, revenue: 33400 },
  { month: 'Dec', bookings: 815, revenue: 39100 },
  { month: 'Jan', bookings: 682, revenue: 32420 },
];

export const CAPACITY_OVERVIEW = [
  {
    id: 'evt-1',
    name: 'CloudScale Summit',
    booked: 460,
    capacity: 500,
  },
  {
    id: 'evt-2',
    name: 'Neon Pulse Live',
    booked: 1120,
    capacity: 1200,
  },
  {
    id: 'evt-3',
    name: 'Design Systems Conf',
    booked: 245,
    capacity: 350,
  },
  {
    id: 'evt-4',
    name: 'AI Builders Forum',
    booked: 390,
    capacity: 450,
  },
];

export const RECENT_BOOKINGS = [
  {
    id: 'BK-9048',
    attendee: 'Elena Rostova',
    email: 'elena.r@example.com',
    event: 'CloudScale Summit 2027',
    tickets: 2,
    amount: 398,
    status: 'confirmed',
    date: '12 mins ago',
  },
  {
    id: 'BK-9047',
    attendee: 'Marcus Vance',
    email: 'm.vance@example.com',
    event: 'Neon Pulse Live',
    tickets: 4,
    amount: 340,
    status: 'confirmed',
    date: '38 mins ago',
  },
  {
    id: 'BK-9046',
    attendee: 'Priya Nair',
    email: 'priya.nair@example.com',
    event: 'Design Systems Conf',
    tickets: 1,
    amount: 149,
    status: 'pending',
    date: '1 hr ago',
  },
  {
    id: 'BK-9045',
    attendee: 'Daniel Kim',
    email: 'dkim@example.com',
    event: 'AI Builders Forum',
    tickets: 3,
    amount: 537,
    status: 'confirmed',
    date: '3 hrs ago',
  },
  {
    id: 'BK-9044',
    attendee: 'Sofia Alvarez',
    email: 'sofia.a@example.com',
    event: 'Neon Pulse Live',
    tickets: 2,
    amount: 170,
    status: 'cancelled',
    date: '5 hrs ago',
  },
];

export const UPCOMING_EVENTS = [
  {
    id: 'evt-1',
    title: 'CloudScale Summit 2027',
    category: 'Conference',
    date: 'Jan 18, 2027 • 09:00 AM',
    venue: 'Moscone West, San Francisco',
    booked: 460,
    capacity: 500,
    price: 199,
    status: 'published',
  },
  {
    id: 'evt-2',
    title: 'Neon Pulse Live',
    category: 'Concert',
    date: 'Jan 24, 2027 • 08:00 PM',
    venue: 'Brooklyn Steel, New York',
    booked: 1120,
    capacity: 1200,
    price: 85,
    status: 'published',
  },
  {
    id: 'evt-3',
    title: 'Design Systems Conf',
    category: 'Workshop',
    date: 'Feb 04, 2027 • 10:00 AM',
    venue: 'The Midway, San Francisco',
    booked: 245,
    capacity: 350,
    price: 149,
    status: 'published',
  },
  {
    id: 'evt-4',
    title: 'AI Builders Forum',
    category: 'Tech',
    date: 'Feb 12, 2027 • 01:00 PM',
    venue: 'Austin Convention Center',
    booked: 390,
    capacity: 450,
    price: 179,
    status: 'published',
  },
  {
    id: 'evt-5',
    title: 'Founders & Operators Gala',
    category: 'Networking',
    date: 'Feb 20, 2027 • 06:30 PM',
    venue: 'Pier 27 Pavilion, SF',
    booked: 90,
    capacity: 200,
    price: 250,
    status: 'draft',
  },
];
