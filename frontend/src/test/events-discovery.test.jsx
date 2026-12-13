import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../context/authContextInstance';
import EventsPage from '../pages/EventsPage';
import * as eventService from '../services/eventService';

vi.mock('../services/eventService', () => ({
  fetchEvents: vi.fn(),
}));

const sampleEvents = [
  {
    _id: 'evt-1',
    eventCode: 'VF-SUM-01',
    name: 'Midnight Jazz Festival',
    description: 'Open-air jazz night.',
    venue: 'Grand Pavilion',
    category: 'Concert',
    date: '2027-06-15T19:00:00.000Z',
    ticketPrice: 75,
    totalSeats: 100,
    availableSeats: 40,
  },
  {
    _id: 'evt-2',
    eventCode: 'VF-CONF-02',
    name: 'Design Systems Summit',
    description: 'Conference for product engineers.',
    venue: 'Civic Hall',
    category: 'Conference',
    date: '2027-07-20T09:00:00.000Z',
    ticketPrice: 180,
    totalSeats: 200,
    availableSeats: 120,
  },
];

const renderEvents = (user = null) =>
  render(
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading: false,
      }}
    >
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>
    </AuthContext.Provider>
  );

describe('Event Discovery Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading state then lists mocked events', async () => {
    eventService.fetchEvents.mockResolvedValue({
      events: sampleEvents,
      pagination: { page: 1, limit: 9, total: 2, totalPages: 1 },
    });

    renderEvents();

    expect(screen.getAllByLabelText(/loading/i).length).toBeGreaterThan(0);
    expect(await screen.findByText('Midnight Jazz Festival')).toBeInTheDocument();
    expect(screen.getByText('Design Systems Summit')).toBeInTheDocument();
  });

  it('filters events by category and search query', async () => {
    const user = userEvent.setup();
    eventService.fetchEvents.mockResolvedValue({
      events: sampleEvents,
      pagination: { page: 1, limit: 9, total: 2, totalPages: 1 },
    });

    renderEvents();
    await screen.findByText('Midnight Jazz Festival');

    await user.click(screen.getByRole('button', { name: 'Concert' }));
    await waitFor(() => {
      expect(eventService.fetchEvents).toHaveBeenLastCalledWith(
        expect.objectContaining({ category: 'Concert', page: 1 })
      );
    });

    await user.type(screen.getByPlaceholderText(/search by event name/i), 'Jazz');
    await waitFor(() => {
      expect(eventService.fetchEvents).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'Jazz', category: 'Concert' })
      );
    });
  });

  it('shows empty state when no events match', async () => {
    eventService.fetchEvents.mockResolvedValue({
      events: [],
      pagination: { page: 1, limit: 9, total: 0, totalPages: 1 },
    });

    renderEvents();
    expect(await screen.findByText(/no events published yet/i)).toBeInTheDocument();
  });

  it('shows error banner and allows retry on API failure', async () => {
    const user = userEvent.setup();
    eventService.fetchEvents
      .mockRejectedValueOnce({
        response: { data: { message: 'Unable to fetch events.' } },
      })
      .mockResolvedValueOnce({
        events: sampleEvents,
        pagination: { page: 1, limit: 9, total: 2, totalPages: 1 },
      });

    renderEvents();

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to fetch events.');
    await user.click(screen.getByRole('button', { name: /retry/i }));
    expect(await screen.findByText('Midnight Jazz Festival')).toBeInTheDocument();
  });
});
